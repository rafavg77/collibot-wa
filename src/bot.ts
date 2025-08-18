import { Client, Message, LocalAuth } from 'whatsapp-web.js';
import { createMenu } from './commands/menu';
import { handleOpenPeatonalGate, handleOpenVisitasGate, handleGetPortonStatus } from './commands/porton';
import { getPhotoPeatonal, getPhotoVisitas } from './commands/videoportero';
import { setReminder, getReminders, deleteReminder } from './commands/reminders';
import { notifyUtilityBills, notifyWasherCycleCompletion } from './commands/notifications';
import { adminCommands } from './commands/admin';
import sessionStore from './storage/sessionStore';
import config from './config';
import qrcode from 'qrcode-terminal';
import logger, { audit } from './services/logger';
import { findUserByPhone } from './db/models/user';
import { isBlocked, registerFailed, resetAttempts, listBlocked, addBlock, removeBlock, formatRemaining, getRemainingMs } from './services/accessControl';
import os from 'os';

const client = new Client({
    authStrategy: new LocalAuth({
        clientId: 'collibot',
        dataPath: './.wwebjs_auth'
    }),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

client.on('qr', (qr) => {
    logger.info('QR RECEIVED');
    qrcode.generate(qr, { small: true });
});

client.on('loading_screen', (percent, message) => {
    logger.info({ event: 'loading_screen', percent, message });
});

client.on('authenticated', () => {
    audit('authenticated');
});

client.on('auth_failure', (msg) => {
    logger.error({ event: 'auth_failure', msg });
});

client.on('ready', async () => {
    audit('bot_ready');
    // Notificar a números configurados
    if (config.startupNotifyNumbers?.length) {
        const now = new Date().toLocaleString();
        const env = process.env.APP_ENV || process.env.NODE_ENV;
        const osInfo = os.platform();
        const title = `🤖 ${config.app.name} iniciado`;
        const msg = [
            title,
            '',
            '✅ Sistema operativo correctamente',
            `📅 ${now}`,
            `🌐 Ambiente: ${env}`,
            '',
            '¡Listo para recibir mensajes! 🚀'
        ].join('\n');
        for (const num of config.startupNotifyNumbers) {
            const chatId = num.endsWith('@c.us') ? num : `${num}@c.us`;
            try {
                await sendMessage(chatId, msg);
            } catch (e) {
                logger.error({ event: 'startup_notify_error', to: chatId, error: String(e) });
            }
        }
    }
});

const sendMessage = (chatId: string, message: string) => {
    audit('send_message', { chatId, message });
    return client.sendMessage(chatId, message);
};

const sendMediaFromFile = async (chatId: string, filePath: string, caption?: string) => {
    // Lazy import to avoid top-level import if not needed
    const { MessageMedia } = await import('whatsapp-web.js');
    const media = MessageMedia.fromFilePath(filePath);
    audit('send_media', { chatId, filePath, hasCaption: Boolean(caption) });
    return client.sendMessage(chatId, media, { caption });
};

export const handleIncomingMessage = async (message: Message) => {
    const { body, from } = message;
    const text = body.trim();
    audit('incoming_message', { from, text });

    // Control de acceso: validar usuario registrado por teléfono
    const phone = from.replace('@c.us', '');
    const isAdminUser = config.admin.adminUsers.includes(phone);

    if (isBlocked(phone)) {
        await sendMessage(from, `⛔ Acceso bloqueado temporalmente. Tiempo restante: ${formatRemaining(getRemainingMs(phone))}`);
        return;
    }

    const user = await findUserByPhone(phone);
    if (!user && !isAdminUser) {
        const { blocked, remaining } = registerFailed(phone, config.security.maxFailedAttempts, config.security.blockDurationHours);
        if (blocked) {
            await sendMessage(from, `⛔ Acceso bloqueado por ${config.security.blockDurationHours} horas por múltiples intentos no permitidos.`);
        } else {
            await sendMessage(from, `Usuario no permitido. Intentos restantes: ${remaining}.`);
        }
        return;
    }

    // Usuario válido o admin: resetear intentos
    resetAttempts(phone);

    if (text.startsWith('/menu')) {
        const options = [
            '🔓 Abrir portón peatonal',
            '🚗 Abrir portón visitas',
            '📸 Foto videoportero peatonal',
            '📸 Foto videoportero visitas',
            '⏰ Recordatorios',
            '📊 Estadísticas del sistema'
        ];
        if (config.admin.adminUsers.includes(from.replace('@c.us', ''))) {
            options.push('🛠️ Admin');
        }
        const menuText = createMenu(from, options);
        await sendMessage(from, menuText);
        return;
    }

    if (text === '/stats') {
        const info = `📊 Stats:
- Uptime: ${Math.floor(process.uptime())}s
- Memory: ${(process.memoryUsage().rss / 1024 / 1024).toFixed(1)} MB`;
        await sendMessage(from, info);
        return;
    }

    // Selección numérica: mapear nueva opción de estadísticas
    {
        const phone = from.replace('@c.us', '');
        const isAdminUser = config.admin.adminUsers.includes(phone);
        const maxOption = isAdminUser ? 7 : 6; // +1 por stats
        if (new RegExp(`^[1-${maxOption}]$`).test(text)) {
            const option = parseInt(text, 10);
            if (option === 6) {
                const info = `📊 Stats:\n- Uptime: ${Math.floor(process.uptime())}s\n- Memory: ${(process.memoryUsage().rss / 1024 / 1024).toFixed(1)} MB`;
                await sendMessage(from, info);
                return;
            }
            if (option === 7) {
                if (!isAdminUser) return void (await sendMessage(from, 'No autorizado.'));
                await sendMessage(from, '🛠️ Admin:\n1. Usuarios');
                await sendMessage(from, 'Responde con /admin users para gestionar.');
                return;
            }
        }
    }

    // Comandos rápidos para portón
    if (text === '/porton_peatonal') {
        const res = await handleOpenPeatonalGate(from);
        await sendMessage(from, res);
        return;
    }
    if (text === '/porton_visitas') {
        const res = await handleOpenVisitasGate(from);
        await sendMessage(from, res);
        return;
    }

    // Soporte para elegir por número, longitud dinámica según si es admin
    {
        const maxOption = isAdminUser ? 6 : 5;
        if (new RegExp(`^[1-${maxOption}]$`).test(text)) {
            const option = parseInt(text, 10);
            switch (option) {
                case 1: {
                    const res = await handleOpenPeatonalGate(from);
                    await sendMessage(from, res);
                    return;
                }
                case 2: {
                    const res = await handleOpenVisitasGate(from);
                    await sendMessage(from, res);
                    return;
                }
                case 3: {
                    const photo = await getPhotoPeatonal(from);
                    await sendMessage(from, `Foto peatonal: ${photo}`);
                    return;
                }
                case 4: {
                    const photo = await getPhotoVisitas(from);
                    if (typeof photo === 'string' && photo.endsWith('.jpg')) {
                        await sendMediaFromFile(from, photo, '📸 Visitas');
                    } else {
                        await sendMessage(from, `Foto visitas: ${photo}`);
                    }
                    return;
                }
                case 5: {
                    await sendMessage(from, 'Usa los comandos /reminder set|list|delete para gestionar recordatorios.');
                    return;
                }
                case 6: {
                    if (!isAdminUser) {
                        await sendMessage(from, 'No autorizado.');
                        return;
                    }
                    const entries = listBlocked();
                    if (!entries.length) {
                        await sendMessage(from, '✅ Blacklist vacía.');
                    } else {
                        const lines = entries.map(e => `• ${e.phone} (libera en ${formatRemaining(e.until - Date.now())})`).join('\n');
                        await sendMessage(from, `🛡️ Blacklist activa:\n${lines}`);
                    }
                    return;
                }
            }
        }
    }

    // Comandos de Blacklist (solo admin)
    if (text.startsWith('/blacklist')) {
        if (!isAdminUser) {
            await sendMessage(from, 'No autorizado.');
            return;
        }
        // /blacklist list | add <phone> [hours] | remove <phone>
        const parts = text.split(/\s+/);
        const sub = parts[1];
        if (sub === 'list') {
            const entries = listBlocked();
            if (!entries.length) return void (await sendMessage(from, '✅ Blacklist vacía.'));
            const lines = entries.map(e => `• ${e.phone} (libera en ${formatRemaining(e.until - Date.now())})`).join('\n');
            return void (await sendMessage(from, `🛡️ Blacklist activa:\n${lines}`));
        }
        if (sub === 'add') {
            const target = parts[2];
            const hours = Number(parts[3] || config.security.blockDurationHours);
            if (!target || Number.isNaN(hours)) return void (await sendMessage(from, 'Uso: /blacklist add <telefono> [horas]'));
            const normalized = target.replace('@c.us', '');
            const until = addBlock(normalized, hours);
            return void (await sendMessage(from, `🔒 ${normalized} bloqueado por ${hours}h (hasta ${new Date(until).toLocaleString()}).`));
        }
        if (sub === 'remove') {
            const target = parts[2];
            if (!target) return void (await sendMessage(from, 'Uso: /blacklist remove <telefono>'));
            const normalized = target.replace('@c.us', '');
            const ok = removeBlock(normalized);
            return void (await sendMessage(from, ok ? `🔓 ${normalized} desbloqueado.` : 'Número no estaba bloqueado.'));
        }
        return void (await sendMessage(from, 'Comandos: /blacklist list | /blacklist add <tel> [horas] | /blacklist remove <tel>'));
    }

    if (text.startsWith('/porton peatonal')) {
        const res = await handleOpenPeatonalGate(from);
        await sendMessage(from, res);
    } else if (text.startsWith('/porton visitas')) {
        const res = await handleOpenVisitasGate(from);
        await sendMessage(from, res);
    } else if (text.startsWith('/porton status')) {
        const res = await handleGetPortonStatus(from);
        await sendMessage(from, res);
    } else if (text.startsWith('/videoportero peatonal')) {
        const photo = await getPhotoPeatonal(from);
        await sendMessage(from, `Foto peatonal: ${photo}`);
    } else if (text.startsWith('/videoportero visitas')) {
        const photo = await getPhotoVisitas(from);
        if (typeof photo === 'string' && photo.endsWith('.jpg')) {
            await sendMediaFromFile(from, photo, '📸 Visitas');
        } else {
            await sendMessage(from, `Foto visitas: ${photo}`);
        }
    } else if (text.startsWith('/reminder set')) {
        // formato: /reminder set <ISO_DATE> <mensaje>
        const parts = text.split(' ');
        const date = new Date(parts[2]);
        const msg = parts.slice(3).join(' ');
        const res = await setReminder(from, date, msg);
        await sendMessage(from, res as string);
    } else if (text.startsWith('/reminder list')) {
        const res = await getReminders(from);
        await sendMessage(from, Array.isArray(res) ? JSON.stringify(res) : res);
    } else if (text.startsWith('/reminder delete')) {
        const parts = text.split(' ');
        const res = await deleteReminder(from, parts[2]);
        await sendMessage(from, res as string);
    } else if (text.startsWith('/notification bills')) {
        await notifyUtilityBills(from);
        await sendMessage(from, 'Notificación de recibos enviada.');
    } else if (text.startsWith('/notification washer')) {
        await notifyWasherCycleCompletion(from);
        await sendMessage(from, 'Notificación de lavadora enviada.');
    } else if (text.startsWith('/admin')) {
        // ejemplo: /admin generateQR <userId>
        const parts = text.split(' ');
        const cmd = parts[1];
        if (cmd === 'generateQR') {
            const qr = await adminCommands.generateQRCode(parts[2]);
            await sendMessage(from, `QR generado: ${qr}`);
        } else if (cmd === 'status') {
            const status = await adminCommands.getStatus();
            await sendMessage(from, JSON.stringify(status));
        } else {
            // Comandos de administración: gestión de usuarios
            if (text.startsWith('/admin users')) {
                const phone = from.replace('@c.us', '');
                const isAdminUser = config.admin.adminUsers.includes(phone);
                if (!isAdminUser) {
                    await sendMessage(from, 'No autorizado.');
                    return;
                }
                const help = [
                    '👤 Gestión de usuarios:',
                    '- Listar: /admin users list',
                    '- Agregar: /admin users add <nombre> <telefono> [isAdmin:true|false]',
                    '- Modificar: /admin users update <id|telefono> name=<nuevoNombre> phone=<nuevoTelefono> admin=<true|false>',
                    '- Eliminar: /admin users delete <id|telefono>'
                ].join('\n');
                if (text.trim() === '/admin users') {
                    await sendMessage(from, help);
                    return;
                }
                const parts = text.split(/\s+/);
                const sub = parts[2];
                try {
                    if (sub === 'list') {
                        const users = await adminCommands.users.list();
                        if (!users.length) return void (await sendMessage(from, 'No hay usuarios.'));
                        const lines = users.map(u => `• ${u.name} (${u.phoneNumber})${u.isAdmin ? ' [admin]' : ''} – ${u.id}`);
                        await sendMessage(from, `👥 Usuarios:\n${lines.join('\n')}`);
                        return;
                    }
                    if (sub === 'add') {
                        const name = parts[3];
                        const phone = parts[4];
                        const isAdmin = String(parts[5] || '').toLowerCase().includes('true');
                        if (!name || !phone) return void (await sendMessage(from, 'Uso: /admin users add <nombre> <telefono> [isAdmin:true|false]'));
                        const user = await adminCommands.users.add(name, phone, isAdmin);
                        await sendMessage(from, `✅ Usuario creado: ${user.name} (${user.phoneNumber})${user.isAdmin ? ' [admin]' : ''}`);
                        return;
                    }
                    if (sub === 'update') {
                        const idOrPhone = parts[3];
                        if (!idOrPhone) return void (await sendMessage(from, 'Uso: /admin users update <id|telefono> name=<nuevo> phone=<nuevo> admin=<true|false>'));
                        const kvs = parts.slice(4);
                        const data: any = {};
                        for (const kv of kvs) {
                            const [k, v] = kv.split('=');
                            if (k === 'name') data.name = v;
                            if (k === 'phone') data.phoneNumber = v;
                            if (k === 'admin') data.isAdmin = v === 'true';
                        }
                        const user = await adminCommands.users.update(idOrPhone, data);
                        await sendMessage(from, `✅ Usuario actualizado: ${user.name} (${user.phoneNumber})${user.isAdmin ? ' [admin]' : ''}`);
                        return;
                    }
                    if (sub === 'delete') {
                        const idOrPhone = parts[3];
                        if (!idOrPhone) return void (await sendMessage(from, 'Uso: /admin users delete <id|telefono>'));
                        await adminCommands.users.remove(idOrPhone);
                        await sendMessage(from, '🗑️ Usuario eliminado.');
                        return;
                    }
                    await sendMessage(from, help);
                    return;
                } catch (e: any) {
                    await sendMessage(from, `❌ Error: ${e.message || String(e)}`);
                    return;
                }
            }

            // Comando '/admin' base: mostrar ayuda
            if (text.trim() === '/admin') {
                const phone = from.replace('@c.us', '');
                const isAdminUser = config.admin.adminUsers.includes(phone);
                if (!isAdminUser) {
                    await sendMessage(from, 'No autorizado.');
                    return;
                }
                const help = [
                    '🛠️ Menú Admin:',
                    '1. Usuarios',
                    '',
                    'Usa:',
                    '- /admin users list',
                    '- /admin users add <nombre> <telefono> [isAdmin:true|false]',
                    '- /admin users update <id|telefono> name=<nuevo> phone=<nuevo> admin=<true|false>',
                    '- /admin users delete <id|telefono>'
                ].join('\n');
                await sendMessage(from, help);
                return;
            }
        }
    } else {
        await sendMessage(from, 'Comando no reconocido. Usa /menu para ver las opciones disponibles.');
    }
};

export const initializeBot = () => {
    audit('bot_init');
    client.on('message', handleIncomingMessage);
    client.initialize();
};