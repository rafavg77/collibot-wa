import UserModel, { createUser, listUsers, updateUser, deleteUser, findUserByPhone, getUserById, resolveUserByIdOrPhone } from '../db/models/user';
import { generateSystemStatusReport as getSystemStatus } from '../services/reports';
import { generateQRCode } from '../services/qrcode';

export const adminCommands = {
    getStatus: async () => {
        const status = await getSystemStatus();
        return status;
    },

    generateQRCode: async (userId: string) => {
        const qrCode = await generateQRCode(userId, `${userId}.png`);
        return qrCode;
    },

    // User management
    users: {
        list: async () => {
            const users = await listUsers();
            return users;
        },
        add: async (name: string, phoneNumber: string, isAdmin = false) => {
            // Normalize phone to digits only
            const phone = phoneNumber.replace(/[^0-9]/g, '');
            const exists = await findUserByPhone(phone);
            if (exists) throw new Error('El usuario ya existe con ese teléfono');
            const user = await createUser({ name, phoneNumber: phone, isAdmin });
            return user;
        },
        update: async (identifier: string, data: Partial<{ name: string; phoneNumber: string; isAdmin: boolean }>) => {
            const user = await resolveUserByIdOrPhone(identifier);
            if (!user) throw new Error('Usuario no encontrado');
            const patch: any = {};
            if (data.name) patch.name = data.name;
            if (typeof data.isAdmin === 'boolean') patch.isAdmin = data.isAdmin;
            if (data.phoneNumber) patch.phoneNumber = data.phoneNumber.replace(/[^0-9]/g, '');
            return await updateUser(user.id, patch);
        },
        remove: async (identifier: string) => {
            const user = await resolveUserByIdOrPhone(identifier);
            if (!user) throw new Error('Usuario no encontrado');
            await deleteUser(user.id);
            return true;
        }
    }
};