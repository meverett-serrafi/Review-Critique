import { promises as fs } from "node:fs";
import path from "node:path";
import type { DocStore } from "./repository";

/**
 * JSON-file backed {@link DocStore}: one file per collection, each holding a
 * map of `id -> item`. Mutations on a given collection are serialized through
 * an in-memory promise chain so concurrent writes (e.g. a bulk import racing a
 * single put) never clobber each other.
 */
export class JsonStore implements DocStore {
  private readonly locks = new Map<string, Promise<unknown>>();

  constructor(private readonly dir: string) {}

  private file(collection: string): string {
    return path.join(this.dir, `${collection}.json`);
  }

  private async readAll<T>(collection: string): Promise<Record<string, T>> {
    try {
      const raw = await fs.readFile(this.file(collection), "utf8");
      return JSON.parse(raw) as Record<string, T>;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return {};
      throw err;
    }
  }

  private async writeAll<T>(
    collection: string,
    data: Record<string, T>
  ): Promise<void> {
    await fs.mkdir(this.dir, { recursive: true });
    await fs.writeFile(
      this.file(collection),
      JSON.stringify(data, null, 2),
      "utf8"
    );
  }

  /** Read-modify-write a collection under its serialized lock. */
  private async mutate<T>(
    collection: string,
    fn: (data: Record<string, T>) => void
  ): Promise<void> {
    const prev = this.locks.get(collection) ?? Promise.resolve();
    const next = prev
      .catch(() => {})
      .then(async () => {
        const data = await this.readAll<T>(collection);
        fn(data);
        await this.writeAll(collection, data);
      });
    this.locks.set(collection, next);
    await next;
  }

  async get<T>(collection: string, id: string): Promise<T | null> {
    const data = await this.readAll<T>(collection);
    return data[id] ?? null;
  }

  async list<T>(collection: string): Promise<T[]> {
    const data = await this.readAll<T>(collection);
    return Object.values(data);
  }

  async put<T>(collection: string, id: string, item: T): Promise<void> {
    await this.mutate<T>(collection, (data) => {
      data[id] = item;
    });
  }

  async bulkPut<T>(
    collection: string,
    entries: Array<{ id: string; item: T }>
  ): Promise<void> {
    await this.mutate<T>(collection, (data) => {
      for (const { id, item } of entries) data[id] = item;
    });
  }

  async delete(collection: string, id: string): Promise<void> {
    await this.mutate(collection, (data) => {
      delete data[id];
    });
  }

  async clear(collection: string): Promise<void> {
    await this.mutate(collection, (data) => {
      for (const key of Object.keys(data)) delete data[key];
    });
  }
}
