import { Modal } from "antd";

import ShopPricingPanel from "./components/ShopPricingPanel";

export default function ShopPricingModal({ open, onClose, onUpdated }) {
  return (
    <Modal
      open={open}
      title="Shop pricing"
      onCancel={onClose}
      footer={null}
      destroyOnClose
      width={480}
    >
      <ShopPricingPanel inModal onUpdated={onUpdated} />
    </Modal>
  );
}