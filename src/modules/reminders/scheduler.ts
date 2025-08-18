import { CronJob } from 'cron';

const reminders: { [userId: string]: { [id: string]: CronJob } } = {};

export const scheduleReminder = async (userId: string, timeISO: string, message: string): Promise<string> => {
    const id = `${userId}-${Date.now()}`;

    if (!reminders[userId]) reminders[userId] = {};

    const job = new CronJob(new Date(timeISO), () => {
        // En implementación real, aquí llamaríamos al bot para enviar el recordatorio
        console.log(`Reminder fired for ${userId}: ${message}`);
        // Una vez ejecutado, eliminamos el job
        job.stop();
        delete reminders[userId][id];
    });

    job.start();
    reminders[userId][id] = job;

    return id;
};

export const getUserReminders = async (userId: string): Promise<string[]> => {
    if (!reminders[userId]) return [];
    return Object.keys(reminders[userId]);
};

export const deleteReminder = async (userId: string, reminderId: string): Promise<boolean> => {
    if (!reminders[userId] || !reminders[userId][reminderId]) return false;
    reminders[userId][reminderId].stop();
    delete reminders[userId][reminderId];
    return true;
};