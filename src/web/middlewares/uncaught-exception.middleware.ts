// import { ErrorCode } from "shared/types/error.types.js";
// // Handler for uncaught exceptions thrown from SYNC (or ASYNC, in Express 5) methods.
// // Should be the last. Does not require shutdown.
// const uncaughtException = (error, req, res, next) => {
//     // The "next" param is mandatory here, even if it's not used (the middleware for errors has 4 params)
//     // console.error("Global error handler:", error.message);
//     const result = err(ErrorCode.UNEXPECTED_ERROR, error);
//     res.render("error", result.error);
// };

// export default uncaughtException;
