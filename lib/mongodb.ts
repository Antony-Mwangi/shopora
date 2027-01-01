import { MongoClient } from "mongodb";

type MongoGlobal = typeof globalThis & {
  mongoClientPromise?: Promise<MongoClient>;
};

const globalWithMongo = globalThis as MongoGlobal;

export async function connectToDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (!globalWithMongo.mongoClientPromise) {
    globalWithMongo.mongoClientPromise = new MongoClient(uri).connect();
  }

  const client = await globalWithMongo.mongoClientPromise;
  return { client, db: client.db() };
}
