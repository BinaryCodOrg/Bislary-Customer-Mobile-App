import { Button, Card, Form, Input, Typography, message } from "antd";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { LogoFull } from "./BrandLogo";
import { adminApi, getAdminSession, setAdminSession } from "./adminApi";
import "./AdminLogin.css";

const { Paragraph, Text } = Typography;

export default function AdminLogin() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("credentials");
  const [challengeId, setChallengeId] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [form] = Form.useForm();
  const session = getAdminSession();

  if (session?.token) {
    return <Navigate to="/dashboard" replace />;
  }

  const onCredentialsSubmit = async ({ email, password }) => {
    setLoading(true);
    try {
      const result = await adminApi.login(email, password);
      if (result.step === "otp_required" && result.challengeId) {
        setChallengeId(result.challengeId);
        setAdminEmail(result.admin?.email || email);
        setStep("otp");
        message.success(result.message || "Check your email for the verification code.");
        return;
      }
      message.error("Unexpected login response from server.");
    } catch (error) {
      message.error(
        error.response?.data?.message ||
          "Invalid admin email or password.",
      );
    } finally {
      setLoading(false);
    }
  };

  const onOtpSubmit = async ({ otp }) => {
    if (!challengeId) {
      message.error("Session expired. Please sign in again.");
      setStep("credentials");
      return;
    }

    setLoading(true);
    try {
      const result = await adminApi.verifyOtp(challengeId, otp);
      if (!result?.token) {
        message.error("Sign-in succeeded but no session token was returned. Redeploy the API.");
        return;
      }
      setAdminSession(result.token, result.admin);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      message.error(
        error.response?.data?.message || "Invalid or expired verification code.",
      );
    } finally {
      setLoading(false);
    }
  };

  const backToCredentials = () => {
    setStep("credentials");
    setChallengeId("");
    form.setFieldsValue({ otp: "" });
  };

  return (
    <div className="admin-login-page">
      <Card className="admin-login-card" bordered={false}>
        <div className="admin-login-brand">
          <LogoFull className="admin-login-logo-img" />
          <Paragraph type="secondary" className="admin-login-sub">
            Web Admin only: email & password, then a one-time code sent to your inbox.
          </Paragraph>
        </div>

        {step === "credentials" ? (
          <Form
            form={form}
            layout="vertical"
            onFinish={onCredentialsSubmit}
            requiredMark={false}
          >
            <Form.Item
              label="Admin email"
              name="email"
              rules={[
                { required: true, message: "Email is required" },
                { type: "email", message: "Enter a valid email" },
              ]}
            >
              <Input size="large" autoComplete="username" />
            </Form.Item>
            <Form.Item
              label="Password"
              name="password"
              rules={[{ required: true, message: "Password is required" }]}
            >
              <Input.Password size="large" autoComplete="current-password" />
            </Form.Item>
            <Button type="primary" htmlType="submit" size="large" block loading={loading}>
              Continue
            </Button>
          </Form>
        ) : (
          <Form layout="vertical" onFinish={onOtpSubmit} requiredMark={false}>
            <Paragraph className="admin-otp-hint">
              We sent a verification code to <Text strong>{adminEmail}</Text>.
            </Paragraph>
            <Form.Item
              label="Email verification code"
              name="otp"
              rules={[
                { required: true, message: "Enter the code from your email" },
                { len: 4, message: "Enter the 4-digit code" },
              ]}
            >
              <Input
                size="large"
                inputMode="numeric"
                maxLength={4}
                autoComplete="one-time-code"
                placeholder="4-digit code"
              />
            </Form.Item>
            <Button type="primary" htmlType="submit" size="large" block loading={loading}>
              Verify & sign in
            </Button>
            <Button type="link" block onClick={backToCredentials} disabled={loading}>
              Use a different account
            </Button>
          </Form>
        )}
      </Card>
    </div>
  );
}