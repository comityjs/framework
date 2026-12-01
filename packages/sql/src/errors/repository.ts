import type { SqlError } from "./sql.js";

import { RepositoryError } from "@comity/primitives/errors";

/**
 * Where a repository failure happened, reported in the error details.
 *
 * @remarks
 * `operation` is a plain string on purpose: every adapter owns its own set of operation names.
 */
export interface RepositoryErrorContext {
  /** Name of the repository the adapter implements, for example `"order"`. */
  readonly repository: string;

  /** Name of the repository operation that failed, for example `"save"`. */
  readonly operation: string;
}

/**
 * Maps a SQL error to a repository error.
 *
 * Connection loss, timeouts and cancellation are `service_unavailable`; an invalid query or client configuration is
 * `protocol_error`; every other SQL failure is `unknown`. It never produces `conflict`, `invalid_data` or `access_denied`:
 * those are decided by the adapter from the data, not from the driver.
 *
 * @param error - The SQL error. It is preserved as the `cause` of the result.
 * @param context - Repository and operation to report in the details.
 *
 * @returns The repository error.
 */
export function mapSqlError(error: SqlError, context: RepositoryErrorContext): RepositoryError {
  const reason =
    error.meta.reason === "connection_failed" ||
    error.meta.reason === "timeout" ||
    error.meta.reason === "cancelled"
      ? "service_unavailable"
      : error.meta.reason === "invalid_query" || error.meta.reason === "invalid_configuration"
        ? "protocol_error"
        : "unknown";

  return new RepositoryError(reason, {
    cause: error,
    details: { repository: context.repository, operation: context.operation },
  });
}

/**
 * Maps any thrown value to a repository error.
 *
 * The adapter decides what counts as invalid data (typically its own codec error class), so this module knows no adapter-specific
 * error type. A predicate that throws is a defect of the caller and propagates.
 *
 * @param cause - The thrown value, of any type. It is preserved as the `cause` of the result.
 * @param context - Repository and operation to report in the details.
 * @param isInvalidData - Whether `cause` signals invalid data (`invalid_data`); otherwise the result is `unknown`.
 *
 * @returns The repository error.
 */
export function mapThrown(
  cause: unknown,
  context: RepositoryErrorContext,
  isInvalidData: (cause: unknown) => boolean
): RepositoryError {
  return new RepositoryError(isInvalidData(cause) ? "invalid_data" : "unknown", {
    cause,
    details: { repository: context.repository, operation: context.operation },
  });
}
