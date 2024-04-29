export type Status = "idle" | "loading" | "success" | "error";
export type FormStatus = Status | "empty_fields" | "needs_fetch";
export type TokenStatus =
  | Status
  | "verifying_token"
  | "invalid_token"
  | "valid_token";

export type AuthStatus = Status | "invalid_credentials";
