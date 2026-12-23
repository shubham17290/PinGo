// wrapAsync(fn): runs an async route handler and forwards any error to next()
const wrapAsync = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = wrapAsync;
