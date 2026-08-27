import { StatusMessage } from "./StatusMessage.js";

export function Field({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  name,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: "text" | "search" | "email";
  name?: string;
}) {
  const errorId = `${id}-error`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={name ?? id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        autoComplete="off"
      />
      {error ? (
        <StatusMessage id={errorId} tone="error">
          {error}
        </StatusMessage>
      ) : null}
    </div>
  );
}
