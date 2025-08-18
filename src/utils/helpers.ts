import { Message } from 'whatsapp-web.js';

// Function to format messages for better readability
export const formatMessage = (message: string): string => {
    return message.trim().replace(/\s+/g, ' ');
};

// Function to check if a message is a command
export const isCommand = (message: string): boolean => {
    return message.startsWith('/');
};

// Function to extract command name from a message
export const extractCommand = (message: string): string => {
    const command = message.split(' ')[0];
    return command.substring(1); // Remove the leading '/'
};

// Function to send a response message
export const sendResponse = async (chatId: string, response: string, client: any): Promise<void> => {
    await client.sendMessage(chatId, response);
};

// Function to log messages for debugging
export const logMessage = (message: Message): void => {
    console.log(`Received message from ${message.from}: ${message.body}`);
};