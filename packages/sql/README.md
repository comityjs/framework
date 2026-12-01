# @comity/sql

SQL boundary module for Comity.

---

## Purpose

Defines the contracts used to talk to SQL databases without binding Comity to a concrete driver or ORM. Provides client, transaction, and query contracts in addition to error types for SQL operations.

---

## Scope

This package:

- ✅ defines SQL client, transaction, and query contracts
- ✅ defines atomic batch execution contract
- ✅ defines typed SQL result and operation result contracts
- ✅ exposes module-level error types via the `error` subpath
- ✅ maps `SqlError` and thrown values to `RepositoryError` for repository adapters (`error` subpath)
- ✅ offers `observers` subpath for lifecycle observability

This package does NOT:

- ❌ implement a concrete SQL driver or ORM
- ❌ manage connection pooling or credentials
- ❌ render database schema

---

## Public API

- `SqlClient`, `SqlClientOptions` — client contract and configuration
- `SqlTransaction` — transaction contract
- `SqlQuery` — query contract
- `SqlResult`, `SqlOperationResult` — typed result contracts
- `SqlBatchResult` — atomic batch result, positionally aligned with input statements
- Error types (`@comity/sql/errors`)
- `mapSqlError`, `mapThrown`, `RepositoryErrorContext` (`@comity/sql/errors`) — map SQL failures and thrown values to the shared `RepositoryError`; the adapter supplies the repository and operation names and decides what counts as invalid data
- Observers — SQL lifecycle observability (`@comity/sql/observers`)

No exhaustive reference; see docs for constraints.

---

## Documentation

- docs/overview.md
- docs/conventions.md
- docs/architecture.md
- docs/faq.md
- docs/observability.md

---

## Related Packages

- @comity/sql-kysely — Kysely SQL adapter

---

## Status

Stable
