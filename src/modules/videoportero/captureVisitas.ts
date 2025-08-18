import config from '../../config';
import { captureSnapshotToFile } from '../../services/rtspSnapshot';

export const captureVisitas = async () => {
    try {
        const rtspUrl = config.modules.videoportero.visitsRtspUrl;
        // Use a reasonable default timeout (10s) for RTSP snapshot
        const timeoutMs = 10_000;
        const filePath = await captureSnapshotToFile(rtspUrl, timeoutMs, 'visitas');
        return filePath;
    } catch (error) {
        console.error('Error al capturar la imagen del video portero de visitas:', error);
        throw new Error('Lo siento, ocurrió un error al intentar obtener la imagen del video portero de visitas.');
    }
};