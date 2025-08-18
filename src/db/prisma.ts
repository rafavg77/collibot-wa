import dotenv from 'dotenv';
dotenv.config();

import { PrismaClient } from '@prisma/client';

const appEnv = process.env.APP_ENV || process.env.NODE_ENV || 'development';

export const prisma = new PrismaClient();

export const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log('Prisma connected to database (APP_ENV=' + appEnv + ')');
  } catch (error) {
    console.error('Prisma connection error:', error);
  }
};

export default prisma;
