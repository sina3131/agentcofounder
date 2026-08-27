import { useState, type FormEvent } from "react";
import { addItem, createItem } from "./domain/operations.js";
import type { Item } from "./domain/types.js";
import { createLocalStorageRepository } from "./storage/local-storage.js";
import { AppShell } from "./ui/AppShell.js";
import { EmptyState } from "./ui/EmptyState.js";
import { Field } from "./ui/Field.js";

const itemsRepository = createLocalStorageRepository<Item[]>({
  key: "app-items",
  version: 1,
  fallback: [],
});

export function App() {
  const [items, setItems] = useState(() => itemsRepository.load());
  const [label, setLabel] = useState("");
  const [error, setError] = useState("");

  function persist(next: Item[]): void {
    itemsRepository.save(next);
    setItems(next);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const result = createItem(label);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    persist(addItem(items, result.item));
    setLabel("");
    setError("");
  }

  return (
    <AppShell
      title="Records"
      description="Add a record and see it in the list."
      form={
        <form className="form" onSubmit={onSubmit}>
          <Field id="label" label="Label" value={label} onChange={setLabel} error={error} />
          <button type="submit">Add</button>
        </form>
      }
    >
      {items.length === 0 ? (
        <EmptyState title="No records yet">Add a label to create the first record.</EmptyState>
      ) : (
        <ul className="list">
          {items.map((item) => (
            <li key={item.id}>{item.label}</li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
