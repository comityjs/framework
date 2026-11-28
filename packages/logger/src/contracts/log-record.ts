/**
 * Log severity levels.
 *
 * @remarks
 * A closed set of exactly five levels: `trace`, `debug`, `info`, `warn` and
 * `error`. The contract defines no numeric severity, no ordering and no
 * threshold — a level is an opaque tag. An implementation MAY define an
 * ordering for its own filtering, but that ordering is not part of the
 * contract, and an implementation MUST NOT synthesize a level outside this
 * set.
 */
export type LogLevel = "trace" | "debug" | "info" | "warn" | "error";

/**
 * Structured fields carried by a log record.
 *
 * @remarks
 * A generic, closed-key-free bag of opaque values. The contract prescribes
 * no field names — not `tenantId`, `requestId`, `correlationId`, `traceId` or
 * `spanId`, and not any other — requires no nesting depth, value type or
 * serializability, and an implementation MUST NOT interpret the values.
 * Trace and span identifiers are ordinary application-supplied fields.
 */
export type LogFields = Readonly<Record<string, unknown>>;

/**
 * A single structured log record.
 *
 * @remarks
 * The `error` channel is a distinct property, separate from `fields`, typed
 * `unknown`. The error value is not merged into `fields`: a field named
 * `error` and the error channel remain distinguishable. The contract
 * imposes no serialization rule on the error value or on any field value.
 */
export interface LogRecord {
  /** Severity of the record. */
  readonly level: LogLevel;

  /** Human-readable message. */
  readonly message: string;

  /**
   * Optional structured fields.
   *
   * @remarks
   * Absence is expressed by omitting the key. With
   * `exactOptionalPropertyTypes` enabled, passing `undefined` explicitly is
   * not permitted.
   */
  readonly fields?: LogFields;

  /**
   * Optional error value.
   *
   * @remarks
   * Absence is expressed by omitting the key. The value is typed `unknown`,
   * so every value is accepted, including `undefined`.
   */
  readonly error?: unknown;
}
