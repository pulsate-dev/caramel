export type ApiErrorCode =
  | "ACCOUNT_NOT_FOUND"
  | "NOTE_NOT_FOUND"
  | "INVALID_REQUEST"
  | "INVALID_CREDENTIALS"
  | "INVALID_TOKEN"
  | "NOT_LOGGED_IN"
  | "ACCOUNT_FETCH_FAILED"
  | "CONNECTION_FAILED"
  | "INTERNAL_SERVER_ERROR"
  | "UNKNOWN_ERROR";

// `satisfies Record<ApiErrorCode, string>` makes a missing message a compile error.
export const API_ERROR_MESSAGES = {
  ACCOUNT_NOT_FOUND: "Account not found.",
  NOTE_NOT_FOUND: "Note not found.",
  INVALID_REQUEST: "Invalid request. Please try again.",
  INVALID_CREDENTIALS: "Invalid credentials. Please try again.",
  INVALID_TOKEN: "Invalid login session. Please log in again.",
  NOT_LOGGED_IN: "You are not logged in.",
  ACCOUNT_FETCH_FAILED: "Failed to load the account.",
  CONNECTION_FAILED: "Connection failed. Please try again later.",
  INTERNAL_SERVER_ERROR: "Internal server error. Please try again later.",
  UNKNOWN_ERROR: "Unknown error occurred.",
} as const satisfies Record<ApiErrorCode, string>;

export const apiErrorMessage = (err: ApiErrorCode): string =>
  API_ERROR_MESSAGES[err];
