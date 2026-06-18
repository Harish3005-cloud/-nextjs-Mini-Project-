import mongoose, { type Mongoose } from "mongoose"

// Read the MongoDB connection string from the environment.
// Example: mongodb+srv://<user>:<pass>@cluster.mongodb.net/<db>
const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error(
    "Missing MONGODB_URI. Add it to your environment variables (e.g. .env.local)."
  )
}

// Narrow once so downstream code sees a definite string.
const MONGODB_URI_STRING: string = MONGODB_URI

type MongooseCache = {
  conn: Mongoose | null
  promise: Promise<Mongoose> | null
}

// In development, Next.js hot reload can cause this module to be evaluated multiple times.
// We store the connection on `globalThis` so it persists across reloads and prevents
// creating multiple connections.
declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined
}

const cached = (globalThis.mongooseCache ??= { conn: null, promise: null })

export async function connectToDatabase(): Promise<Mongoose> {
  // If we already have an open connection, reuse it.
  if (cached.conn) return cached.conn

  // If a connection attempt is already in-flight, wait for it.
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI_STRING).catch((err) => {
      // If the initial connection fails, allow future retries.
      cached.promise = null
      throw err
    })
  }

  cached.conn = await cached.promise
  return cached.conn
}
