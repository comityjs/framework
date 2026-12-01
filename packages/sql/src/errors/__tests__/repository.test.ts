import type { SqlErrorReason } from "../sql.js";

import { RepositoryError } from "@comity/primitives/errors";
import { describe, expect, it } from "vitest";

import { mapSqlError, mapThrown } from "../repository.js";
import { SqlError } from "../sql.js";

const context = { repository: "order", operation: "save" } as const;

describe("mapSqlError", () => {
  const expected: Record<SqlErrorReason, string> = {
    connection_failed: "service_unavailable",
    timeout: "service_unavailable",
    cancelled: "service_unavailable",
    invalid_query: "protocol_error",
    invalid_configuration: "protocol_error",
    query_failed: "unknown",
    transaction_failed: "unknown",
  };

  for (const [reason, mapped] of Object.entries(expected)) {
    it(`maps ${reason} to ${mapped}`, () => {
      const result = mapSqlError(new SqlError(reason as SqlErrorReason), context);

      expect(result).toBeInstanceOf(RepositoryError);
      expect(result.meta.reason).toBe(mapped);
      expect(result.code).toBe(`repository:${mapped}`);
    });
  }

  it("never produces conflict, invalid_data or access_denied", () => {
    for (const reason of Object.keys(expected)) {
      const mapped = mapSqlError(new SqlError(reason as SqlErrorReason), context).meta.reason;

      expect(["conflict", "invalid_data", "access_denied"]).not.toContain(mapped);
    }
  });

  it("reports exactly the repository and the operation, for any context", () => {
    const result = mapSqlError(new SqlError("timeout"), {
      repository: "customer",
      operation: "remove",
    });

    expect(result.meta.details).toEqual({ repository: "customer", operation: "remove" });
  });

  it("preserves the SQL error as the cause, by identity, with its own reason and details intact", () => {
    const sql = new SqlError("connection_failed", { details: { adapter: "pg", retriable: true } });
    const result = mapSqlError(sql, context);

    expect(result.cause).toBe(sql);
    expect(sql.meta.reason).toBe("connection_failed");
    expect(sql.meta.details).toEqual({ adapter: "pg", retriable: true });
  });

  it("does not retain or mutate the caller's context object", () => {
    const own = { repository: "inventory", operation: "search" };
    const result = mapSqlError(new SqlError("query_failed"), own);

    expect(own).toEqual({ repository: "inventory", operation: "search" });
    expect(result.meta.details).not.toBe(own);
  });
});

describe("mapThrown", () => {
  class CodecError extends Error {}

  const isCodec = (cause: unknown): boolean => cause instanceof CodecError;

  it("is invalid_data when the predicate matches", () => {
    const cause = new CodecError("bad row");
    const result = mapThrown(cause, context, isCodec);

    expect(result).toBeInstanceOf(RepositoryError);
    expect(result.meta.reason).toBe("invalid_data");
    expect(result.code).toBe("repository:invalid_data");
    expect(result.cause).toBe(cause);
  });

  it("is unknown when the predicate does not match", () => {
    const cause = new Error("boom");
    const result = mapThrown(cause, context, isCodec);

    expect(result.meta.reason).toBe("unknown");
    expect(result.cause).toBe(cause);
  });

  it("passes the thrown value to the predicate unchanged, exactly once", () => {
    const seen: unknown[] = [];
    const cause = { custom: true };

    mapThrown(cause, context, (value) => {
      seen.push(value);

      return false;
    });

    expect(seen).toEqual([cause]);
    expect(seen[0]).toBe(cause);
  });

  it("handles thrown values that are not errors: strings, numbers, null, undefined, plain objects", () => {
    for (const value of ["text", 42, null, undefined, { a: 1 }, Symbol.for("s")]) {
      const result = mapThrown(value, context, isCodec);

      expect(result.meta.reason).toBe("unknown");
      expect(result.meta.details).toEqual(context);

      // `BaseError` only attaches a cause that is present; every other value is preserved by identity
      if (value === null || value === undefined) expect(result.cause).toBeUndefined();
      else expect(result.cause).toBe(value);
    }
  });

  it("lets a predicate treat a non-Error value as invalid data", () => {
    const result = mapThrown("not-json", context, (value) => value === "not-json");

    expect(result.meta.reason).toBe("invalid_data");
  });

  it("reports exactly the repository and the operation", () => {
    const result = mapThrown(
      new Error("x"),
      { repository: "entitlement", operation: "getById" },
      isCodec
    );

    expect(result.meta.details).toEqual({ repository: "entitlement", operation: "getById" });
  });

  it("a predicate that throws is not swallowed", () => {
    expect(() =>
      mapThrown(new Error("x"), context, () => {
        throw new TypeError("predicate defect");
      })
    ).toThrow("predicate defect");
  });
});
