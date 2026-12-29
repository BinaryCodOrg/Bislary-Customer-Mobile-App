import { Button, Form, Input, InputNumber, Modal, Radio } from "antd";

export default function DeliveryOrderModal({ open, mode, onClose, onSubmit, saving }) {
  const [form] = Form.useForm();
  const isDelivery = mode === "delivery";

  return (
    <Modal
      open={open}
      title={isDelivery ? "Delivery order" : "New order"}
      onCancel={onClose}
      footer={null}
      destroyOnClose
      afterOpenChange={(visible) => {
        if (visible) form.resetFields();
      }}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{ quantity: 1, orderType: "refill" }}
        onFinish={onSubmit}
      >
        <Form.Item
          name="address"
          label="House no. or address"
          rules={[{ required: true, message: "Required for delivery tracking" }]}
        >
          <Input placeholder="e.g. F1-1527" />
        </Form.Item>
        <Form.Item name="orderType" label="Product">
          <Radio.Group>
            <Radio value="refill">Refill (19L)</Radio>
            <Radio value="new">New bottle (19L + bottle)</Radio>
          </Radio.Group>
        </Form.Item>
        <Form.Item name="quantity" label="Bottles">
          <InputNumber min={1} max={50} style={{ width: "100%" }} />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={saving} size="large">
          Save order
        </Button>
      </Form>
    </Modal>
  );
}