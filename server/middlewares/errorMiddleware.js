import multer from "multer";

// অজানা রাউটের জন্য 404 হ্যান্ডলার
export const notFound = (req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
};

// গ্লোবাল এরর হ্যান্ডলার
export const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || (res.statusCode && res.statusCode !== 200 ? res.statusCode : 500);
    let message = err.message || "Internal Server Error";

    // ভুল MongoDB ObjectId (যেমন /api/blogs/123)
    if (err.name === "CastError") {
        statusCode = 400;
        message = `Invalid ${err.path || "ID"}: ${err.value}`;
    }

    // Mongoose Schema Validation Error
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map((val) => val.message)
            .join(", ");
    }

    // MongoDB Duplicate Key Error (যেমন unique ইমেইল বা slug)
    if (err.code === 11000) {
        statusCode = 409;
        const fields = Object.keys(err.keyValue || {}).join(", ");
        message = `Duplicate value for field(s): ${fields || "unique field"}`;
    }

    // JWT Error
    if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        message = "Invalid token";
    }

    if (err.name === "TokenExpiredError") {
        statusCode = 401;
        message = "Token has expired";
    }

    // Multer File Upload Error
    if (err instanceof multer.MulterError) {
        statusCode = 400;
        message = `Upload error (${err.code}): ${err.message}`;
    }

    return res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    });
};