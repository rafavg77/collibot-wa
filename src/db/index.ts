import { connectDB as prismaConnect, prisma } from './prisma';

export const connectDB = prismaConnect;
export default prisma;