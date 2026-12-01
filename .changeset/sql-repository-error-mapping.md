---
"@comity/sql": minor
---

Add shared repository error mapping to `@comity/sql/errors`: `mapSqlError(error, context)`, `mapThrown(cause, context, isInvalidData)` and the `RepositoryErrorContext` type.

Repository adapters can replace their private copies. `mapSqlError` maps `connection_failed`, `timeout` and `cancelled` to `service_unavailable`, `invalid_query` and `invalid_configuration` to `protocol_error`, and every other SQL reason to `unknown`; it keeps the SQL error as the `cause` and reports the repository and operation in the details. `mapThrown` returns `invalid_data` when the adapter-supplied predicate matches (typically its own codec error) and `unknown` otherwise. Purely additive: no existing export or behaviour changes, and no dependency is added.
