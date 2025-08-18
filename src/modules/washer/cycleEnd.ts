import { sendNotification } from '../notifications';
import { getStatus as getUserStatus } from '../../db/models/conversationStatus';

export const notifyCycleEnd = async (userId: string) => {
    const userStatus = await getUserStatus(userId);
    // placeholder: asumimos que si hay estado, el usuario puede recibir notificaciones
    if (userStatus) {
        const message = 'El ciclo de la lavadora ha terminado.';
        await sendNotification(userId, message);
    }
};