import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import connectDB from '../config/db.js';
import { seedDemo } from './seedDemo.js';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

try {
  await connectDB();
  await seedDemo({ activity: true });
} catch (error) {
  console.error('Impossible de charger les données de démonstration :', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
