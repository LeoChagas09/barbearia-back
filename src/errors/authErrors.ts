// src/errors/authErrors.ts

export class InvalidTokenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidTokenError";
  }
}

export class ExpiredTokenError extends InvalidTokenError {
  constructor(message: string, public expiredAt?: Date) {
    super(message);
    this.name = "ExpiredTokenError";
  }
}

export class UserNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UserNotFoundError";
  }
}

export class DecryptionError extends InvalidTokenError {
  constructor(message: string) {
    super(message);
    this.name = "DecryptionError";
  }
}

export class MissingClaimsError extends InvalidTokenError {
  constructor(message: string) {
    super(message);
    this.name = "MissingClaimsError";
  }
}
