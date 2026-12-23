// ExpressError(statusCode, message): custom error with an HTTP status code,
// so route handlers can throw/next a specific error instead of a plain Error.
// this let you call the real error !
class ExpressError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.message = message;
  }
}

module.exports = ExpressError;
