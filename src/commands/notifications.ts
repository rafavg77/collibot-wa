import { notifyUtilityBills as notifyBills, notifyWashingMachineCycleEnd as notifyWasher } from '../modules/notifications';
import { audit } from '../services/logger';

export const notifyUtilityBills = async (chatId: string) => {
    audit('notify_utility_bills', { chatId });
    await notifyBills(chatId);
};

export const notifyWasherCycleCompletion = async (chatId: string) => {
    audit('notify_washer_cycle_end', { chatId });
    await notifyWasher(chatId);
};