# @comity/sql

## 0.10.0

### Minor Changes

- f8e5327: Add shared repository error mapping to `@comity/sql/errors`: `mapSqlError(error, context)`, `mapThrown(cause, context, isInvalidData)` and the `RepositoryErrorContext` type.

  Repository adapters can replace their private copies. `mapSqlError` maps `connection_failed`, `timeout` and `cancelled` to `service_unavailable`, `invalid_query` and `invalid_configuration` to `protocol_error`, and every other SQL reason to `unknown`; it keeps the SQL error as the `cause` and reports the repository and operation in the details. `mapThrown` returns `invalid_data` when the adapter-supplied predicate matches (typically its own codec error) and `unknown` otherwise. Purely additive: no existing export or behaviour changes, and no dependency is added.

## 0.9.3

### Patch Changes

- Publish caret sibling ranges instead of exact pins (WP-A1, released by WP-A2).

  Every internal `@comity/*` reference in `dependencies` and `peerDependencies` now uses
  `workspace:^`, so published manifests carry `^<sibling version>` instead of the exact pin
  that `pnpm` produced from `workspace:*`. Under 0.x this means a patch bump of a sibling is
  compatible and a sibling minor is a range break. Sibling `devDependencies` are unchanged.

  This coordinated patch release publishes every package that carries a sibling edge; it
  contains no behaviour change.

## 0.9.2

### Patch Changes

- 5df89a5: ADR-034 (Amendment 1): ESM-only distribution with one flat `dist/` directory. Runtime JavaScript and TypeScript declarations are emitted side by side (`dist/index.js`, `dist/index.d.ts`); there is no `dist/esm`, `dist/types` or `dist/cjs`. Package metadata is `type: module`, `main`/`types` at `./dist/…`, and exports use `types` + `default` (no separate `import`/`require` branches, no `module` field). Node 24+ `require(ESM)` resolves to the same ESM file as `import` (compatibility, not CommonJS support; a graph with top-level `await` fails with `ERR_REQUIRE_ASYNC_MODULE`). No public subpath is added or removed. `@comity/queue-pg-boss` now follows the same shape and gains a working `main`. Type-only relative imports in `auth-tokens`, `cache-kv`, `http` and `router` gained `.js` extensions so emitted declarations resolve under `NodeNext`.

  Packaging: the `files` field of every package changed from `["./dist", "!./dist/**/*.map"]` to `["dist", "!dist/**/*.map"]`. pnpm 12 and npm ignore the `./`-prefixed negation, which would have put source maps into the published tarballs; the unprefixed form preserves the intended exclusion of `.map` files (published packages contain none).

  Patch (ADR-034 proposal, roadmap WP-B): it makes `require()` work and removes no working behaviour; a non-patch release of a peered Core Module would trigger the ADR-033 peer-dependent major cascade.

- Updated dependencies [5df89a5]
  - @comity/primitives@0.9.2

## 0.9.1

### Patch Changes

- 313ef0a: Add the required `SqlClient.atomicBatch` contract for atomic, all-or-nothing multi-statement execution, plus the non-generic `SqlBatchResult` type.

  BREAKING: `atomicBatch` is a required member of `SqlClient`, so every external `SqlClient` implementation must now provide it. `@comity/sql-kysely` does not implement it yet and must be updated in a follow-up.

  The `batch` value was added to `SqlErrorMeta.details.operation`. `SqlErrorReason` is unchanged.

- Updated dependencies [713871e]
  - @comity/primitives@0.9.1
