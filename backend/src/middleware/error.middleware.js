export function errorHandler(err, req, res, next) {

    if (res.headersSent) {
        return next(err);
    }

    const code = err.statusCode || err.status;

    const status =
        Number.isInteger(code) && code >= 400 && code <= 599
            ? code
            : 500;

    if (status >= 500) {
        console.error(
            `[Server Error] ${req.method} ${status}`
        );
    }

    res.status(status).json({
        success: false,
        message: status >= 500
            ? "Internal server error"
            : err.message || "Request failed"
    });
}
