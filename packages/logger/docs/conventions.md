# @comity/logger — Conventions

This document defines the conventions of the `@comity/logger` contract.

The contract is governed by **ADR-038 — Logging Capability Contract and
Technology Adapters**. This document restates the decisions of that ADR for
implementers; where the two disagree, the ADR is authoritative.

---

## 1. Scope

The package is contract-only.

It MUST contain no runtime implementation, no global logger, no singleton, no
dependency-injection mechanism, and no dependency on any other Comity package.

An implementation of the contract lives in a Technology Adapter, not here.

---

## 2. Public API

The root entrypoint is the public surface.

It exposes exactly four symbols — `LogLevel`, `LogFields`, `LogRecord` and
`Logger` — and no internal sub-entrypoint is exposed.

Adding a symbol is a contract change.

---

## 3. Log levels

The contract defines exactly five levels: `trace`, `debug`, `info`, `warn` and
`error`.

- The set is closed. There is no `fatal`, no custom level, and no configurable
  level registry.
- The contract defines no numeric severity, no ordering, and no threshold. A
  level is an opaque tag. An implementation MAY define an ordering for its own
  filtering, but that ordering is not part of the contract.
- An implementation MUST NOT synthesize a level outside this set.

---

## 4. Fields

`LogFields` is a generic, closed-key-free bag of `unknown` values.

- The contract prescribes no field names — not `tenantId`, `requestId`,
  `correlationId`, `traceId` or `spanId`, and not any other.
- The contract requires no nesting depth, value type, or serializability.
- Field values are opaque. An implementation MUST NOT interpret them.

Trace and span identifiers are ordinary application-supplied fields.

---

## 5. The error channel

`LogRecord.error` is a distinct property, separate from `fields`, typed
`unknown`.

- The contract requires no particular error type. It does not require
  `Error`, does not require `BaseError`, and does not require any Comity
  subtype.
- The error value is not merged into `fields`. A field named `error` and the
  error channel remain distinguishable.
- The contract imposes no serialization rule on the error value or on any
  field value.

---

## 6. Child bindings

`child(bindings)` creates a logger carrying the supplied bindings.

1. **Bindings apply to subsequent records.** Every record emitted through the
   child carries them.
2. **Child creation does not mutate its parent.** The parent and the child are
   independent; the parent's own bindings and output are unchanged.
3. **Nested children inherit their ancestors' bindings.**
4. **Collision precedence is `parent bindings < child bindings < record
fields`.** Between two binding sets, the nearest (most recently created)
   child wins. A record field always wins over any binding.
5. **Bindings do not apply retroactively.** Records already emitted are
   unaffected.
6. **There is no ambient context.** `child` returns a value; it does not
   install process- or async-scoped state. The contract defines no context
   manager and no implicit propagation. An implementation MAY use an ambient
   mechanism internally, but the contract neither exposes nor depends on it.
7. **`child({})` is well-defined.** It returns a logger with the parent's
   semantics. An implementation MAY return the parent instance.

---

## 7. Best-effort posture

The contract is best-effort. It makes no guarantee of persistence, delivery,
durability, ordering across processes, or observability of internal failures.

An implementation MUST NOT:

- throw from any logging method or from `child()`;
- reject, or return a failure, from any logging method;
- surface an internal failure — a serialization failure, a transport failure,
  or an internal defect — to the caller;
- alter application control flow, including by mutating caller-owned state.

---

## 8. `child()` after an internal failure

`child()` is subject to the same prohibitions as every other method, so it has
no failure channel of its own. It has exactly one permitted outcome: it
returns a `Logger`.

1. **`child()` MUST return a usable `Logger` in every case.** When an internal
   failure prevents normal child creation, the implementation MUST still
   return a `Logger`, and that logger MUST satisfy the same public `Logger`
   contract — `log`, all five level methods, and `child`. The caller may
   therefore continue to use it without a null check, a type assertion, or a
   try/catch.
2. **The fallback MUST NOT mutate the parent and MUST NOT introduce ambient or
   global state.** It is an ordinary value returned to the caller, with the
   same properties as any other logger: the parent logger is not mutated, and
   no process-, thread-, or async-scoped state is introduced.
3. **The degradation applies only to the failure path.** When normal child
   creation succeeds, the semantics of §6 hold in full, and an implementation
   MUST NOT substitute a degraded logger for a successful one.
4. **After a failure, the contract CANNOT guarantee that the requested bindings
   are carried.** The requested bindings are applied by normal child creation;
   if that step fails, the implementation MAY apply them if it can do so
   safely, and MAY omit them if it cannot. It MUST NOT represent the returned
   logger as carrying bindings it does not carry, and it MUST NOT signal the
   degradation by any other means — in particular, it MUST NOT throw and MUST
   NOT return a failure. The degradation is observable only in the records the
   returned logger emits.
5. **The fallback is implementation-specific and internal.** The contract does
   not prescribe how it is produced; an internal fallback implementation or any
   other implementation-specific mechanism is equally acceptable. It MUST NOT
   introduce a public fallback class, an additional contract symbol, or any
   other public API element.

---

## 9. Exclusions

The base contract defines none of the following:

- timestamps or timestamp generation;
- a dependency-injection token or a setup entry point;
- a no-op logger implementation;
- an enrichment abstraction, or OpenTelemetry integration;
- runtime helpers, factories, base classes, or abstract classes;
- a logging-specific error class;
- metrics, tracing APIs, or distributed observability;
- HTTP request/response abstractions;
- global logger registries, singletons, service locators, or ambient
  application state;
- dependency-injection containers;
- environment-variable configuration;
- transports, sinks, formatting, serialization policy, or file rotation;
- redaction and sampling policies;
- buffering, flushing, and async delivery guarantees;
- retry mechanisms;
- domain-specific logging events.

---

## 10. Optional properties

`LogRecord.fields` and `LogRecord.error` are optional properties.

Absence is expressed by omitting the key. With `exactOptionalPropertyTypes`
enabled, `fields` does not accept an explicit `undefined`; `error` is typed
`unknown` and therefore accepts every value, `undefined` included.
