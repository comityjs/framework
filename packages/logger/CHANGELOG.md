# @comity/logger

## 0.10.0

### Minor Changes

- 49fb47b: Added `@comity/logger` core package, providing a technology-independent logging contract for Comity. The package is contract-only: it exposes the `LogLevel`, `LogFields`, `LogRecord` and `Logger` types and no runtime implementation, carries no dependency on any other Comity package, and establishes the boundary that logging Technology Adapters must implement, including the child binding semantics, the best-effort no-throw posture and the `child()` failure fallback (ADR-038).
