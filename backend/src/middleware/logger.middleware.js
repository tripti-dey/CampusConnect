export function requestLogger(req, res, next) {

    const start = Date.now();
    const url = req.originalUrl;

    res.on("finish", () => {
        console.log(
            `${req.method} ${url} ${res.statusCode} ${Date.now() - start}ms`
        );
    });

    next();
}
