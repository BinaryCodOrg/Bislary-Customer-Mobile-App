import { Button, InputNumber, message } from "antd";
import { useEffect, useState } from "react";

import { adminApi } from "../adminApi";

function formatRs(value) {
  return `Rs ${Number(value || 0).toLocaleString("en-PK")}`;
}

export default function ShopPricingPanel({ onUpdated, inModal = false }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refillRs, setRefillRs] = useState(100);
  const [newBottleRs, setNewBottleRs] = useState(800);
  const [updatedAt, setUpdatedAt] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const pricing = await adminApi.getShopPricing();
      setRefillRs(pricing.refillRs);
      setNewBottleRs(pricing.newBottleRs);
      setUpdatedAt(pricing.updatedAt);
    } catch (error) {
      message.error(error.response?.data?.message || "Could not load prices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const result = await adminApi.updateShopPricing({
        refillRs: Math.round(refillRs),
        newBottleRs: Math.round(newBottleRs),
      });
      setUpdatedAt(result.pricing?.updatedAt);
      message.success("Prices updated — mobile app will show new amounts.");
      onUpdated?.(result.pricing);
    } catch (error) {
      message.error(error.response?.data?.message || "Could not save prices");
    } finally {
      setSaving(false);
    }
  };

  const Wrapper = inModal ? "div" : "article";
  const className = inModal
    ? "shop-pricing-panel shop-pricing-panel--in-modal"
    : "panel shop-pricing-panel";

  return (
    <Wrapper className={className}>
      {updatedAt ? (
        <p className="shop-pricing-updated">
          Last saved {new Date(updatedAt).toLocaleString()}
        </p>
      ) : null}
      <p className="shop-pricing-hint">
        Shown on the mobile <strong>Refill now</strong> button and{" "}
        <strong>Order a new 19L bottle</strong> sheet. Dashboard 1-click sales use
        these amounts too.
      </p>
      <div className="shop-pricing-grid">
        <label className="shop-pricing-field">
          <span>19L refill (Rs)</span>
          <InputNumber
            min={1}
            max={1000000}
            value={refillRs}
            disabled={loading}
            onChange={(value) => setRefillRs(value ?? 1)}
            style={{ width: "100%" }}
          />
          <small>Preview: {formatRs(refillRs)} per bottle</small>
        </label>
        <label className="shop-pricing-field">
          <span>New bottle + 19L (Rs)</span>
          <InputNumber
            min={1}
            max={1000000}
            value={newBottleRs}
            disabled={loading}
            onChange={(value) => setNewBottleRs(value ?? 1)}
            style={{ width: "100%" }}
          />
          <small>Preview: {formatRs(newBottleRs)} per bottle</small>
        </label>
      </div>
      <Button type="primary" loading={saving} disabled={loading} onClick={save}>
        Save prices
      </Button>
    </Wrapper>
  );
}