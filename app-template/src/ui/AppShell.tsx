import type { ReactNode } from "react";

export function AppShell({
  title,
  description,
  form,
  toolbar,
  children,
}: {
  title: string;
  description?: string;
  form?: ReactNode;
  toolbar?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="shell">
      <div className="layout with-sidebar">
        <header className="page-header">
          <h1 id="app-title">{title}</h1>
          {description ? <p className="lede">{description}</p> : null}
        </header>
        {form ? (
          <section className="form-panel" aria-label="Add a record">
            {form}
          </section>
        ) : null}
        <div className="list-column">
          {toolbar}
          <section className="list-panel" aria-labelledby="app-title">
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}
