import { ApplicationException } from "./application.exception";

export { ApplicationException };

export class BadRequestException extends ApplicationException {
  constructor(message = "Bad request", details?: unknown) {
    super(message, 400, details);
  }
}
export class UnauthorizedException extends ApplicationException {
  constructor(message = "Unauthorized") {
    super(message, 401);
  }
}
export class ForbiddenException extends ApplicationException {
  constructor(message = "Forbidden") {
    super(message, 403);
  }
}
export class NotFoundException extends ApplicationException {
  constructor(message = "Not found") {
    super(message, 404);
  }
}
export class ConflictException extends ApplicationException {
  constructor(message = "Conflict") {
    super(message, 409);
  }
}
export class TooManyRequestsException extends ApplicationException {
  constructor(message = "Too many requests, try again later") {
    super(message, 429);
  }
}
export class ServiceUnavailableException extends ApplicationException {
  constructor(message = "Service unavailable") {
    super(message, 503);
  }
}
