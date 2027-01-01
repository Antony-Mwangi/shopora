import mongoose from "mongoose";

type MongooseGlobal = typeof globalThis & {
  mongooseConnection?: Promise<typeof mongoose>;
};

const globalWithMongoose = globalThis as MongooseGlobal;

export async function connectMongoose() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (!globalWithMongoose.mongooseConnection) {
    globalWithMongoose.mongooseConnection = mongoose.connect(uri);
  }

  return globalWithMongoose.mongooseConnection;
}
