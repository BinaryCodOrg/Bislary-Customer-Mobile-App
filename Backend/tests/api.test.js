process.env.NODE_ENV = "test";
process.env.AUTO_SEED = "true";
process.env.DEV_OTP_CODE = "1234";
process.env.AUTO_DELIVER_ON_CREATE = "true";

const request = require("supertest");

const { app } = require("../src/app");
const {
  connectDatabase,
  disconnectDatabase,
} = require("../src/config/database");
const { reseedData } = require("../src/services/seedService");

async function loginAndGetToken() {
  await request(app).post("/api/auth/otp/request").send({
    phone: "+91 98765 43210",
  });

  const response = await request(app).post("/api/auth/otp/verify").send({
    phone: "+91 98765 43210",
    otp: "1234",
  });

  return response.body.token;
}

beforeAll(async () => {
  await connectDatabase();
});

beforeEach(async () => {
  await reseedData();
});

afterAll(async () => {
  await disconnectDatabase();
});

describe("Backend API", () => {
  it("requests and verifies OTP for login", async () => {
    const otpRequest = await request(app).post("/api/auth/otp/request").send({
      phone: "+91 98765 43210",
    });

    expect(otpRequest.statusCode).toBe(200);
    expect(otpRequest.body.success).toBe(true);

    const verify = await request(app).post("/api/auth/otp/verify").send({
      phone: "+91 98765 43210",
      otp: "1234",
    });

    expect(verify.statusCode).toBe(200);
    expect(verify.body.success).toBe(true);
    expect(verify.body.token).toBeTruthy();
    expect(verify.body.profile.name).toBe("Amit Kumar");
  });

  it("redeems a reward for an authenticated user", async () => {
    const token = await loginAndGetToken();
    const rewards = await request(app)
      .get("/api/rewards")
      .set("Authorization", `Bearer ${token}`);

    const rewardId = rewards.body[0].id;

    const redeem = await request(app)
      .post(`/api/rewards/${rewardId}/redeem`)
      .set("Authorization", `Bearer ${token}`);

    expect(redeem.statusCode).toBe(200);
    expect(redeem.body.success).toBe(true);
    expect(redeem.body.loyalty.pointsBalance).toBeLessThan(320);
  });

  it("creates a new bottle order and returns updated loyalty", async () => {
    const token = await loginAndGetToken();

    const order = await request(app)
      .post("/api/orders/bottles")
      .set("Authorization", `Bearer ${token}`)
      .send({
        quantity: 2,
        address: "Home, Sector 14",
      });

    expect(order.statusCode).toBe(201);
    expect(order.body.success).toBe(true);
    expect(order.body.order.quantity).toBe(2);
    expect(order.body.loyalty.pointsBalance).toBeGreaterThan(320);
  });
});
