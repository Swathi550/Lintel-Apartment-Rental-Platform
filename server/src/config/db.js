import mongoose from 'mongoose';
import { env } from './env.js';

// Cache the connection promise across serverless invocations on Vercel
let pending = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!pending) {
    mongoose.set('strictQuery', true);
    pending = mongoose
      .connect(env.mongoUri)
      .then((conn) => {
        console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
        return conn;
      })
      .catch((err) => {
        pending = null;
        throw err;
      });
  }
  return pending;
}
