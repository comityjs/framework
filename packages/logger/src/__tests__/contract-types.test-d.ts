import { describe, expectTypeOf, it } from "vitest";

import type { LogFields, LogLevel, LogRecord, Logger } from "../index.js";

/**
 * Type-level conformance of the contract fixed by ADR-038.
 *
 * The package is contract-only, so the compiler is the only authority on
 * these properties. Every negative assertion uses `@ts-expect-error`, which
 * the type-checker rejects when the expected error is absent.
 */
describe("@comity/logger contract types", () => {
  it("should expose exactly the five closed log levels", () => {
    expectTypeOf<LogLevel>().toEqualTypeOf<"trace" | "debug" | "info" | "warn" | "error">();
  });

  it("should expose a generic field bag", () => {
    expectTypeOf<LogFields>().toEqualTypeOf<Readonly<Record<string, unknown>>>();
  });

  it("should type the error channel as unknown", () => {
    expectTypeOf<LogRecord["error"]>().toEqualTypeOf<unknown>();
  });

  it("should keep the optional properties optional", () => {
    expectTypeOf<LogRecord["fields"]>().toEqualTypeOf<LogFields | undefined>();
  });

  it("should require the level and the message", () => {
    // @ts-expect-error level is required
    const withoutLevel: LogRecord = { message: "m" };
    // @ts-expect-error message is required
    const withoutMessage: LogRecord = { level: "info" };

    expectTypeOf(withoutLevel).toMatchTypeOf<LogRecord>();
    expectTypeOf(withoutMessage).toMatchTypeOf<LogRecord>();
  });

  it("should reject an explicit undefined fields value under exactOptionalPropertyTypes", () => {
    // @ts-expect-error with exactOptionalPropertyTypes, fields cannot be set to undefined
    const withUndefinedFields: LogRecord = {
      level: "info",
      message: "m",
      fields: undefined,
    };

    expectTypeOf(withUndefinedFields).toMatchTypeOf<LogRecord>();
  });

  it("should accept any value in the error channel", () => {
    const values: unknown[] = [
      new Error("boom"),
      "string error",
      null,
      undefined,
      42,
      { code: 500 },
    ];

    for (const value of values) {
      const record: LogRecord = { level: "error", message: "boom", error: value };

      expectTypeOf(record).toMatchTypeOf<LogRecord>();
    }
  });

  it("should declare the Logger method signatures", () => {
    expectTypeOf<Logger["log"]>().toEqualTypeOf<(record: LogRecord) => void>();
    expectTypeOf<Logger["trace"]>().toEqualTypeOf<(message: string, fields?: LogFields) => void>();
    expectTypeOf<Logger["debug"]>().toEqualTypeOf<(message: string, fields?: LogFields) => void>();
    expectTypeOf<Logger["info"]>().toEqualTypeOf<(message: string, fields?: LogFields) => void>();
    expectTypeOf<Logger["warn"]>().toEqualTypeOf<(message: string, fields?: LogFields) => void>();
    expectTypeOf<Logger["error"]>().toEqualTypeOf<(message: string, fields?: LogFields) => void>();
    expectTypeOf<Logger["child"]>().toEqualTypeOf<(bindings: LogFields) => Logger>();
  });

  it("should be satisfiable by a hand-written implementation", () => {
    function createLogger(): Logger {
      return {
        log(record: LogRecord): void {
          void record;
        },
        trace(message: string, fields?: LogFields): void {
          void message;
          void fields;
        },
        debug(message: string, fields?: LogFields): void {
          void message;
          void fields;
        },
        info(message: string, fields?: LogFields): void {
          void message;
          void fields;
        },
        warn(message: string, fields?: LogFields): void {
          void message;
          void fields;
        },
        error(message: string, fields?: LogFields): void {
          void message;
          void fields;
        },
        child(bindings: LogFields): Logger {
          void bindings;
          return createLogger();
        },
      };
    }

    expectTypeOf(createLogger).returns.toEqualTypeOf<Logger>();
  });
});
