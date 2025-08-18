import { sendNotification } from '../notifications';

export const manageReceipts = (userId: string, receiptType: 'light' | 'water' | 'gas') => {
    const message = `Recordatorio: Su recibo de ${receiptType} está disponible.`;
    sendNotification(userId, message);
};

export const getUtilityBills = async (): Promise<string[]> => {
    // Placeholder: retornar algunos recibos ficticios
    return ['Luz - $50', 'Agua - $20'];
};

export const getReceiptStatus = (userId: string, receiptType: 'light' | 'water' | 'gas') => {
    return `Estado del recibo de ${receiptType} para el usuario ${userId}: Pendiente.`;
};