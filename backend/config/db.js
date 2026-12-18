
import mongoose from "mongoose";

let isConnecting = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (isConnecting) {
    return isConnecting;
  }

  isConnecting = mongoose.connect(process.env.MONGO_URI);

  try {
    const connection = await isConnecting;

    console.log(
      `MongoDB connected: ${connection.connection.host}`
    );

    return connection.connection;
  } catch (error) {
    console.error("MongoDB connection failed:", {
      name: error.name,
      message: error.message,
      cause: error.cause?.message,
      code: error.code,
      reason: error.reason?.message
    });

    throw error;
  } finally {
    isConnecting = null;
  }
};

export default connectDB;
