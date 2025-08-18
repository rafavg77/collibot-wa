import { updateStatus } from '../../db/models/conversationStatus';
import { audit } from '../../services/logger';
import config from '../../config';
import { findUserByPhone } from '../../db/models/user';

export const openVisitas = async (chatId: string): Promise<boolean> => {
    const url = `${config.accessController.baseUrl}/open-door/visits`;
    const headers = { accept: 'application/json' } as Record<string, string>;
    const body = '';

    audit('http_request', { method: 'POST', url, headers, body });

    try {
        const ac = new AbortController();
        const timer = setTimeout(() => ac.abort(), config.accessController.timeoutMs);
        const res = await fetch(url, { method: 'POST', headers, body, signal: ac.signal });
        clearTimeout(timer);

        const text = await res.text();
        let data: any = undefined;
        try { data = JSON.parse(text); } catch {}
        const message: string = data?.message || text || '';

        audit('http_response', { url, status: res.status, ok: res.ok, body: message });

        const ok = res.ok || /processed successfully/i.test(message);
        if (ok) {
            const phone = chatId.replace('@c.us', '');
            try {
                const user = await findUserByPhone(phone);
                if (user) await updateStatus(user.id, 'Visitas gate opened');
            } catch {}
            audit('porton_visitas_open_success', { chatId, status: res.status, message });
            return true;
        }
        audit('porton_visitas_open_failed', { chatId, status: res.status, message });
        return false;
    } catch (e) {
        audit('porton_visitas_open_error', { chatId, error: String(e) });
        return false;
    }
};

export const getVisitasPhoto = async (chatId: string): Promise<string> => {
    // Placeholder for actual photo retrieval
    return 'URL_DE_LA_FOTO_DEL_VIDEO_PORTERO_VISITAS';
};