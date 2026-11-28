/**
 * Every Server Action and Route Handler returns this discriminated union.
 * Clients never see raw error stacks — unexpected failures are logged
 * server-side and surfaced as a generic message.
 */
export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail(
  error: string,
  fieldErrors?: Record<string, string>,
): ActionResult<never> {
  return fieldErrors ? { ok: false, error, fieldErrors } : { ok: false, error };
}

/** Thrown by guards; caught once at the action boundary. */
export class AppError extends Error {
  constructor(
    message: string,
    readonly code:
      | "UNAUTHENTICATED"
      | "FORBIDDEN"
      | "NOT_FOUND"
      | "VALIDATION"
      | "CONFLICT"
      | "RATE_LIMITED"
      | "UNAVAILABLE",
    readonly fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const MESSAGES = {
  unauthenticated: "You need to sign in to continue.",
  forbidden: "You do not have permission to perform this action.",
  notFound: "The requested record could not be found.",
  invalidInput: "Please review the highlighted fields.",
  duplicateInquiry: "You already have an active inquiry for this property.",
  rateLimited: "Too many attempts. Please wait a moment and try again.",
  serverError: "Something went wrong on our end. Please try again.",
} as const;
