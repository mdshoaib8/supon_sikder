import mongoose from "mongoose";

const connectDB = async () => {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

    if (!mongoUri) {
        throw new Error("MongoDB connection URI is missing in environment variables");
    }

    mongoose.connection.on("connected", () => {
        console.log("MongoDB Connected.");
    });

    mongoose.connection.on("error", (err) => {
        console.error("MongoDB connection error:", err.message);
    });

    // Ensure database name is blog-app if not explicitly included in URI
    const hasDbName = /\/[^/?]+(\?|$)/.test(mongoUri.replace(/^mongodb(\+srv)?:\/\/[^/]+/, ""));
    const finalUri = hasDbName
        ? mongoUri
        : `${mongoUri.replace(/\/+$/, "")}/sopon-shikder`;

    await mongoose.connect(finalUri);
};

export default connectDB;