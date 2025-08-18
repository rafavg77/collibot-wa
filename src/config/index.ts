import dotenv from 'dotenv';

dotenv.config();

const requireEnv = (name: string): string => {
    const v = process.env[name];
    if (!v || v.trim() === '') throw new Error(`[Config] Missing required env var ${name}`);
    return v;
};

const requireNumberEnv = (name: string): number => {
    const raw = requireEnv(name);
    const n = Number(raw);
    if (Number.isNaN(n)) throw new Error(`[Config] Env var ${name} must be a number. Got: ${raw}`);
    return n;
};

const config = {
    app: {
        name: requireEnv('BOT_NAME')
    },
    whatsapp: {
        session: process.env.WHATSAPP_SESSION,
        phoneNumber: process.env.WHATSAPP_PHONE_NUMBER,
    },
    database: {
        uri: process.env.DATABASE_URI,
    },
    modules: {
        porton: {
            enabled: process.env.PORTON_ENABLED === 'true',
        },
        videoportero: {
            enabled: process.env.VIDEOPORTERO_ENABLED === 'true',
            visitsRtspUrl: requireEnv('VIDEO_VISITS_RTSP_URL'),
        },
        reminders: {
            enabled: process.env.REMINDERS_ENABLED === 'true',
        },
        notifications: {
            enabled: process.env.NOTIFICATIONS_ENABLED === 'true',
        },
        receipts: {
            enabled: process.env.RECEIPTS_ENABLED === 'true',
        },
        washer: {
            enabled: process.env.WASHER_ENABLED === 'true',
        },
    },
    admin: {
        adminUsers: process.env.ADMIN_USERS ? process.env.ADMIN_USERS.split(',') : [],
    },
    startupNotifyNumbers: requireEnv('STARTUP_NOTIFY_NUMBERS')
        .split(',')
        .map(s => s.trim())
        .filter(Boolean),
    security: {
        maxFailedAttempts: requireNumberEnv('MAX_FAILED_ATTEMPTS'),
        blockDurationHours: requireNumberEnv('BLOCK_DURATION_HOURS'),
    },
    accessController: {
        baseUrl: requireEnv('ACCESS_CONTROLLER_BASE_URL'),
        timeoutMs: requireNumberEnv('ACCESS_CONTROLLER_TIMEOUT_SECONDS') * 1000,
    }
};

export default config;