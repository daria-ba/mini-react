import { h, Fragment } from "../mini-react/core";
export default function Button({
  children,
  onClick,
  kind = "primary",
  disabled,
}) {
  const cls = "btn " + (kind === "ghost" ? "btn-ghost" : "btn-primary");
  return (
    <button className={cls} onClick={onClick} disabled={disabled === true}>
      {children}
    </button>
  );
}
