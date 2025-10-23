import { h, Fragment } from "../mini-react/core";

export default function TextInput({ value, onInput, placeholder, ...rest }) {
  return (
    <input
      {...rest}
      value={value}
      onInput={(e) => onInput?.(e.target.value)}
      placeholder={placeholder}
      className="input"
    />
  );
}
