# @comity/logger — Overview

`@comity/logger` is the minimal, technology-independent logging contract
package for Comity.

It exists so Application code and Core Modules can emit structured diagnostic
records through a Comity contract, without pulling in a logging library and
without binding the framework to one logging technology.

The package is **contract-only**. It exposes TypeScript types and interfaces
and nothing else: no runtime implementation, no global logger, no singleton,
no dependency-injection mechanism, and no dependency on any other Comity
package.

The contract is governed by **ADR-038 — Logging Capability Contract and
Technology Adapters**. This package implements the decisions D1–D10 of that
ADR. The Pino implementation is a separate Technology Adapter and is out of
scope here.

---

## The four public symbols

| Symbol      | Purpose                                              |
| ----------- | ---------------------------------------------------- |
| `LogLevel`  | The closed five-level severity vocabulary.           |
| `LogFields` | A generic, application-defined structured field bag. |
| `LogRecord` | A single structured log record.                      |
| `Logger`    | The technology-independent logging contract.         |

---

## Who implements it

An Application resolves a `Logger` and supplies it to whatever consumes it.
A Technology Adapter binds the contract to a concrete logging technology and
implements the child binding semantics, the best-effort posture and the
`child()` failure fallback described in `docs/conventions.md`.
