import mongoose from "mongoose";

// প্যারামিটারে বৈধ MongoDB ObjectId আছে কি না যাচাই করা
export const validateObjectId = (paramName = "id") => {
    return (req, res, next) => {
        const id = req.params[paramName];

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: `Invalid ${paramName} format`,
            });
        }

        return next();
    };
};

// req.body-তে প্রয়োজনীয় ফিল্ড আছে কি না যাচাই করা
export const requireFields = (...fields) => {
    return (req, res, next) => {
        const body = req.body || {};
        const missing = fields.filter((field) => {
            const value = body[field];
            return value === undefined || value === null || String(value).trim() === "";
        });

        if (missing.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Missing required fields: ${missing.join(", ")}`,
            });
        }

        return next();
    };
};