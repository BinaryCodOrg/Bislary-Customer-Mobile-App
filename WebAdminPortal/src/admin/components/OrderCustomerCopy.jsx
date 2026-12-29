import {
  customerPhoneLine,
  customerPrimaryLabel,
  orderAddressLine,
} from "../utils/orderDisplay";

export default function OrderCustomerCopy({ order, meta }) {
  const phone = customerPhoneLine(order);

  return (
    <span className="sale-copy">
      <strong>{customerPrimaryLabel(order)}</strong>
      {phone ? <small className="sale-phone">{phone}</small> : null}
      <small className="sale-address">{orderAddressLine(order)}</small>
      {meta ? <small>{meta}</small> : null}
    </span>
  );
}