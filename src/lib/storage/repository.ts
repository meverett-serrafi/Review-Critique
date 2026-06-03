/**
 * A minimal document-store abstraction.
 *
 * It is intentionally modeled to map cleanly onto DynamoDB:
 *   - `collection` -> partition key
 *   - `id`         -> sort key
 *   - the stored value -> the item's attributes
 *
 * Today it is backed by JSON files (see `json-store.ts`). Swapping in a
 * DynamoDB-backed implementation only requires writing a new class that
 * implements this interface and wiring it up in `index.ts` - nothing outside
 * the `storage` folder needs to change.
 */
export interface DocStore {
  /** Fetch a single item by collection + id, or null if absent. */
  get<T>(collection: string, id: string): Promise<T | null>;

  /** Return every item in a collection. */
  list<T>(collection: string): Promise<T[]>;

  /** Insert or replace a single item. */
  put<T>(collection: string, id: string, item: T): Promise<void>;

  /** Insert or replace many items in one operation. */
  bulkPut<T>(
    collection: string,
    entries: Array<{ id: string; item: T }>
  ): Promise<void>;

  /** Remove an item; a no-op if it does not exist. */
  delete(collection: string, id: string): Promise<void>;

  /** Remove every item in a collection. */
  clear(collection: string): Promise<void>;
}
