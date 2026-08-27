import type { ReactNode } from "react";

type StatusTone = "info" | "error";

export function StatusMessage({
  children,
  tone = "info",
  id,
}: {
  children: ReactNode;
  tone?: StatusTone;
  id?: string;
}) {
  const isError = tone === "error";
  return (
    <p
      id={id}
      className={isError ? "status-message error" : "status-message"}
      role="alert"
      aria-live={isError ? "assertive" : "polite"}
    >
      {children}
    </p>
  );
}
