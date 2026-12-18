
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
    const serverErrors = error.reason?.servers
      ? Array.from(error.reason.servers.entries()).map(
          ([address, server]) => ({
            address,
            type: server.type,
            error: server.error?.message
          })
        )
      : [];

    console.error("MongoDB detailed connection failure:", {
      name: error.name,
      message: error.message,
      code: error.code,
      topologyType: error.reason?.type,
      topologyError: error.reason?.error?.message,
      serverErrors
    });

    throw error;
  } finally {
    isConnecting = null;
  }
};

export default connectDB;
