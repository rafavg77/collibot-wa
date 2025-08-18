import { prisma } from '../prisma';

export const getStatus = async (userId: string) => {
  const cs = await prisma.conversationStatus.findUnique({ where: { userId } });
  return cs ? cs.status : null;
};

export const updateStatus = async (userId: string, status: string) => {
  const cs = await prisma.conversationStatus.upsert({
    where: { userId },
    update: { status, lastUpdated: new Date() },
    create: { userId, status, lastUpdated: new Date() }
  });
  return cs;
};

export default {
  getStatus,
  updateStatus,
};