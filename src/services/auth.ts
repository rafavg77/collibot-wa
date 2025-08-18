import User from '../db/models/user';
import sessionStore from '../storage/sessionStore';

export const authenticateUser = async (username: string, password: string): Promise<boolean> => {
    // TODO: Implementar autenticación real (DB/servicio externo). No usar credenciales hardcodeadas.
    return false;
};

export const createSession = async (userId: string): Promise<any> => {
    const session = { userId };
    sessionStore.saveSession(userId, session);
    return session;
};

export const endSession = async (sessionId: string): Promise<void> => {
    sessionStore.deleteSession(sessionId);
};

export const isAuthenticated = async (sessionId: string): Promise<boolean> => {
    const s = sessionStore.getSession(sessionId);
    return !!s;
};