export interface User {
    id: string;
    name: string;
    isAdmin: boolean;
    phoneNumber: string;
}

export interface ConversationStatus {
    userId: string;
    status: string;
    lastUpdated: Date;
}

export interface Reminder {
    id: string;
    userId: string;
    message: string;
    date: Date;
}

export interface Notification {
    id: string;
    userId: string;
    message: string;
    type: 'utility' | 'alert';
    date: Date;
}

export interface QRCode {
    id: string;
    userId: string;
    code: string;
    createdAt: Date;
}