import { scheduleReminder as schedule, getUserReminders as list, deleteReminder as remove } from '../modules/reminders/scheduler';
import { audit } from '../services/logger';

export const setReminder = async (chatId: string, date: Date, message: string) => {
    const id = await schedule(chatId, date.toISOString(), message);
    audit('reminder_set', { chatId, date: date.toISOString(), message, id });
    return `Recordatorio creado (#${id}) para ${date.toISOString()}: ${message}`;
};

export const getReminders = async (chatId: string) => {
    const reminders = await list(chatId);
    audit('reminder_list', { chatId, count: reminders.length });
    return reminders.length ? reminders : 'No hay recordatorios.';
};

export const deleteReminder = async (chatId: string, id: string) => {
    const ok = await remove(chatId, id);
    audit('reminder_delete', { chatId, id, ok });
    return ok ? `Recordatorio #${id} eliminado.` : `No se encontró el recordatorio #${id}.`;
};