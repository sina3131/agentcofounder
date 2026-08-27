/** Domain-neutral persistence boundary. Swap the adapter without rewriting UI. */
export interface Repository<T> {
  load(): T;
  save(value: T): void;
}
