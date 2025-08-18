import User from '../db/models/user';
import ConversationStatus from '../db/models/conversationStatus';

export const getUserRole = async (userId: string): Promise<'admin' | 'user'> => {
    // placeholder
    return 'user';
};

export const createUser = async (data: any) => {
    return { id: Date.now().toString(), ...data };
};