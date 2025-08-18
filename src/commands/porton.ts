import { controlPorton } from '../modules/porton';

export const handleOpenPeatonalGate = async (chatId: string) => {
    const result = await controlPorton.openPeatonal(chatId);
    return result ? 'El portón peatonal ha sido abierto. 🚶🔓✨' : 'No se pudo abrir el portón peatonal. ❌🚶';
};

export const handleOpenVisitasGate = async (chatId: string) => {
    const result = await controlPorton.openVisitas(chatId);
    return result ? 'El portón de visitas ha sido abierto. 🚗✨' : 'No se pudo abrir el portón de visitas. ❌🚗';
};

export const handleGetPortonStatus = async (chatId: string) => {
    // Aquí se puede implementar la lógica para obtener el estatus del portón
    return 'Estatus del portón: [Implementar lógica aquí]';
};