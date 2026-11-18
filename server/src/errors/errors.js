import { StatusCodes } from "http-status-codes";

export class BadRequestError extends Error {
  constructor(message) {
    super(message);
    this.name = "BadRequestError";
    this.statusCode = StatusCodes.BAD_REQUEST;
  }
}

export class UnauthorisedError extends Error {
  constructor(message) {
    super(message);
    this.name = "UnauthorisedError";
    this.statusCode = StatusCodes.UNAUTHORIZED;
  }
}
