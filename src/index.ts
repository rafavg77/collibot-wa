import config from './config';
import { connectDB } from './db/prisma';
import { initializeBot } from './bot';
import { ensureAdminUsers } from './services/adminBootstrap';

(async () => {
    console.log('Starting ColliCasa WhatsApp Bot -', process.env.APP_ENV || process.env.NODE_ENV);
    await connectDB();
    await ensureAdminUsers();
    initializeBot();
})();