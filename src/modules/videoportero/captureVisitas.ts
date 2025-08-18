import { captureImageFromVideoPortero } from '../../services/videoPorteroService';

export const captureVisitas = async () => {
    try {
        const image = await captureImageFromVideoPortero('visitas');
        return image;
    } catch (error) {
        console.error('Error al capturar la imagen del video portero de visitas:', error);
        throw new Error('Lo siento, ocurrió un error al intentar obtener la imagen del video portero de visitas.');
    }
};