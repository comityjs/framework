# @comity/logger

Technology-independent logging contracts for Comity.

---

## Purpose

Defines the contracts used to emit structured log records without binding
Comity to a logging technology. Technology Adapters implement these contracts;
the core package carries no logging implementation, no transport, and no
configuration.

---

## Scope

This package:

- ✅ defines a closed five-level severity vocabulary
- ✅ defines a generic, application-defined structured field bag
- ✅ defines a structured log record with a distinct `unknown` error channel
- ✅ defines child logger binding semantics and their collision precedence

This package does NOT:

- ❌ implements a logging technology, transport, or sink
- ❌ generates timestamps
- ❌ provides a no-op logger, a fallback logger, or any runtime helper
- ❌ defines enrichment, metrics, tracing, or OpenTelemetry integration
- ❌ supplies a dependency-injection token or a setup entry point
- ❌ guarantees delivery, durability, ordering, or persistence

---

## Public API

- `LogLevel` — the closed five-level severity union
- `LogFields` — the generic structured field bag
- `LogRecord` — a single structured log record
- `Logger` — the technology-independent logging contract

No exhaustive reference; see docs for constraints.

---

## Documentation

- docs/overview.md
- docs/conventions.md

---

## Dependencies

None.

The package declares no runtime dependency, no peer dependency, and no
dependency on any other Comity package. Its two development dependencies are
`typescript` and `@types/node`.

---

## Status

Stable
