import mongoose from "mongoose";

declare global {
  var mongooseConnection:
    | {
        conn: typeof mongoose | null;
        promise: Promise<typeof mongoose> | null;
      }
    | undefined;
}

const globalForMongoose = globalThis as typeof globalThis & {
  mongooseConnection?: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  };
};

export async function connectDb() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error("MONGODB_URI is required");
  }

  if (globalForMongoose.mongooseConnection?.conn) {
    return globalForMongoose.mongooseConnection.conn;
  }

  if (!globalForMongoose.mongooseConnection) {
    globalForMongoose.mongooseConnection = { conn: null, promise: null };
  }

  if (!globalForMongoose.mongooseConnection.promise) {
    globalForMongoose.mongooseConnection.promise = mongoose.connect(mongoUri, {
      dbName: process.env.MONGODB_DB ?? "prowider-mini",
    });
  }

  globalForMongoose.mongooseConnection.conn = await globalForMongoose.mongooseConnection.promise;
  return globalForMongoose.mongooseConnection.conn;
}