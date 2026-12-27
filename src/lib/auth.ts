import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";
import { jwt } from "better-auth/plugins";

const mongoUri = process.env.MONGODB_URI;
const databaseName = process.env.DB_NAME;
const secret = process.env.BETTER_AUTH_SECRET;

if (!mongoUri) {
  throw new Error("MONGODB_URI must be set");
}

if (!databaseName) {
  throw new Error("DB_NAME must be set");
}

if (!secret) {
  throw new Error("BETTER_AUTH_SECRET must be set");
}

const globalForMongo = globalThis as typeof globalThis & {
  mongoClient?: MongoClient;
};

const client = globalForMongo.mongoClient ?? new MongoClient(mongoUri);
globalForMongo.mongoClient = client;

export async function connectMongo() {
  await client.connect();
}

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret,
  database: mongodbAdapter(client.db(databaseName), { client }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  user: {
    additionalFields: {
      bloodGroup: {
        type: "string",
      },
      district: {
        type: "string",
      },
      upazila: {
        type: "string",
      },
      avatar: {
        type: "string",
      },
      role: {
        type: "string",
        defaultValue: "donor",
        input: false,
      },
      status: {
        type: "string",
        defaultValue: "active",
        input: false,
      },
    },
  },
  plugins: [jwt()],
});
