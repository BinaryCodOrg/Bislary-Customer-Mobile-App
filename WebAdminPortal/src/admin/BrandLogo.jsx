import logoFull from "../assets/image/Logo.png";
import logoMark from "../assets/image/Logo_only.png";

export function LogoFull({ className = "", ...props }) {
  return (
    <img
      src={logoFull}
      alt="HydroLink — Water Delivery & Services"
      className={`brand-logo brand-logo-full ${className}`.trim()}
      {...props}
    />
  );
}

export function LogoMark({ className = "", ...props }) {
  return (
    <img
      src={logoMark}
      alt="HydroLink"
      className={`brand-logo brand-logo-mark ${className}`.trim()}
      {...props}
    />
  );
}