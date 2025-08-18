import { prisma } from '../prisma';

export const createUser = async (data: { name: string; phoneNumber: string; isAdmin?: boolean }) => {
  return await prisma.user.create({ data });
};

export const getUserById = async (id: string) => {
  return await prisma.user.findUnique({ where: { id } });
};

export const findUserByPhone = async (phoneNumber: string) => {
  return await prisma.user.findUnique({ where: { phoneNumber } });
};

export const listUsers = async () => {
  return await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
};

export const updateUser = async (id: string, data: any) => {
  return await prisma.user.update({ where: { id }, data });
};

export const deleteUser = async (id: string) => {
  return await prisma.user.delete({ where: { id } });
};

export const resolveUserByIdOrPhone = async (identifier: string) => {
  const byId = await prisma.user.findUnique({ where: { id: identifier } });
  if (byId) return byId;
  return await findUserByPhone(identifier);
};

export const demoteAdminsNotIn = async (phoneNumbers: string[]) => {
  return await prisma.user.updateMany({
    where: { isAdmin: true, phoneNumber: { notIn: phoneNumbers } },
    data: { isAdmin: false }
  });
};

export default {
  createUser,
  getUserById,
  findUserByPhone,
  listUsers,
  updateUser,
  deleteUser,
  resolveUserByIdOrPhone,
  demoteAdminsNotIn,
};