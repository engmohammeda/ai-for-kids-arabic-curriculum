import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL;

export const isDatabaseConfigured = Boolean(databaseUrl);

const globalForDb = globalThis as typeof globalThis & {
  __arenaNextJsPostgresqlPool?: Pool;
};

type QueryMock = {
  then: Promise<unknown[]>["then"];
  catch: Promise<unknown[]>["catch"];
  finally: Promise<unknown[]>["finally"];
  [key: string]: unknown;
};

function createChainableMock(): QueryMock {
  const empty = Promise.resolve<unknown[]>([]);
  const proxy: QueryMock = new Proxy(
    {} as QueryMock,
    {
      get(_target, prop) {
        if (prop === "then") return empty.then.bind(empty);
        if (prop === "catch") return empty.catch.bind(empty);
        if (prop === "finally") return empty.finally.bind(empty);
        if (prop === Symbol.toStringTag) return "MockDrizzleQuery";
        return () => proxy;
      },
    },
  );
  return proxy;
}

function createMockDb(): ReturnType<typeof drizzle> {
  console.warn("[AI Studio] DATABASE_URL not set — running with in-memory no-op database mock");
  return new Proxy(
    {} as ReturnType<typeof drizzle>,
    {
      get(_target, prop) {
        if (prop === "execute") {
          return async () => ({ rows: [] });
        }
        if (prop === "transaction") {
          return async (cb: (tx: ReturnType<typeof drizzle>) => Promise<unknown>) => cb(mockDb);
        }
        if (prop === "query") {
          return new Proxy(
            {},
            {
              get() {
                return {
                  findMany: async () => [],
                  findFirst: async () => null,
                };
              },
            },
          );
        }
        return () => createChainableMock();
      },
    },
  );
}

const mockPool = {
  query: async () => ({ rows: [] }),
  connect: async () => ({
    query: async () => ({ rows: [] }),
    release: () => {},
  }),
  end: async () => {},
} as unknown as Pool;

let poolInstance: Pool;
let dbInstance: ReturnType<typeof drizzle>;
let mockDb: ReturnType<typeof drizzle>;

if (databaseUrl) {
  poolInstance =
    globalForDb.__arenaNextJsPostgresqlPool ??
    new Pool({
      connectionString: databaseUrl,
    });
  if (process.env.NODE_ENV !== "production") {
    globalForDb.__arenaNextJsPostgresqlPool = poolInstance;
  }
  dbInstance = drizzle(poolInstance);
} else {
  poolInstance = mockPool;
  mockDb = createMockDb();
  dbInstance = mockDb;
}

export const pool = poolInstance;
export const db = dbInstance;
