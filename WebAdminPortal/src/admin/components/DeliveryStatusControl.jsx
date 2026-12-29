import { CheckCircleOutlined, DownOutlined } from "@ant-design/icons";
import { Dropdown } from "antd";

const STATUS_META = {
  pending: { label: "PENDING", tone: "pending" },
  in_transit: { label: "IN TRANSIT", tone: "in_transit" },
  delivered: { label: "COMPLETE", tone: "delivered" },
  cancelled: { label: "CANCELLED", tone: "cancelled" },
};

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "in_transit", label: "In transit" },
  { value: "delivered", label: "Complete" },
  { value: "cancelled", label: "Cancelled" },
];

export default function DeliveryStatusControl({
  status,
  loading,
  onStatusChange,
}) {
  const meta = STATUS_META[status] || STATUS_META.pending;

  const menuItems = STATUS_OPTIONS.map((option) => ({
    key: option.value,
    label: option.label,
    disabled: loading || option.value === status,
  }));

  return (
    <div className="delivery-status-controls">
      <Dropdown
        trigger={["click"]}
        disabled={loading}
        menu={{
          items: menuItems,
          onClick: ({ key }) => onStatusChange(key),
        }}
      >
        <button
          type="button"
          className={`status-tag status-tag--${meta.tone}`}
          disabled={loading}
          aria-label={`Order status: ${meta.label}. Change status`}
        >
          <span className="status-tag__main">
            <span className="status-tag__text">{meta.label}</span>
            {status === "delivered" ? (
              <CheckCircleOutlined className="status-tag__check" aria-hidden />
            ) : null}
          </span>
          <span className="status-tag__divider" aria-hidden />
          <span className="status-tag__caret" aria-hidden>
            <DownOutlined />
          </span>
        </button>
      </Dropdown>
    </div>
  );
}