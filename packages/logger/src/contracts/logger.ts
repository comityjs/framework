import type { LogFields, LogRecord } from "./log-record.js";

/**
 * Technology-independent logging contract.
 *
 * @remarks
 * The contract is **best-effort**. It makes no guarantee of persistence,
 * delivery, durability, ordering across processes, or observability of
 * internal failures.
 *
 * **No-throw posture.** No logging method and no `child()` call may throw.
 * No method may reject or return a failure. A failure inside an
 * implementation — a serialization failure, a transport failure, or an
 * internal defect — MUST be contained within the implementation and MUST NOT
 * surface to the caller, nor alter application control flow.
 *
 * **Child semantics.** `child(bindings)` creates a logger carrying the
 * supplied bindings. Child creation MUST NOT mutate the parent. Nested
 * children inherit their ancestors' bindings. Collision precedence is
 * `parent bindings < child bindings < record fields`. Bindings do not apply
 * retroactively. There is no ambient context mechanism: `child` returns a
 * value and installs no process-, thread- or async-scoped state.
 *
 * **Child after an internal failure.** `child()` has no failure channel of
 * its own, so it has exactly one permitted outcome: it returns a `Logger`.
 * When an internal failure prevents normal child creation, the
 * implementation MUST still return a `Logger` satisfying this same
 * contract, so that the caller can continue to use it without a null check,
 * a type assertion or a try/catch. The fallback MUST NOT mutate the parent
 * and MUST NOT introduce ambient or global state. The degradation applies
 * only to the failure path: when normal child creation succeeds, the child
 * semantics above hold in full and a degraded logger MUST NOT be
 * substituted for a successful one. After a failure the contract CANNOT
 * guarantee that the requested bindings are carried — an implementation MAY
 * apply them if it can do so safely and MAY omit them if it cannot, but it
 * MUST NOT represent the returned logger as carrying bindings it does not
 * carry, and it MUST NOT signal the degradation by throwing or by returning
 * a failure. The degradation is observable only in the records the returned
 * logger emits. The fallback is implementation-specific and internal: it
 * MUST NOT introduce a public fallback class, an additional contract symbol,
 * or any other public API element.
 */
export interface Logger {
  /** Emit a structured log record. */
  log(record: LogRecord): void;

  /** Emit a trace-level message. */
  trace(message: string, fields?: LogFields): void;

  /** Emit a debug-level message. */
  debug(message: string, fields?: LogFields): void;

  /** Emit an info-level message. */
  info(message: string, fields?: LogFields): void;

  /** Emit a warn-level message. */
  warn(message: string, fields?: LogFields): void;

  /** Emit an error-level message. */
  error(message: string, fields?: LogFields): void;

  /**
   * Create a child logger carrying the supplied bindings.
   *
   * @remarks
   * Never throws, and always returns a usable `Logger`.
   */
  child(bindings: LogFields): Logger;
}
