import { captureImage } from '../../services/cameraService';

export const captureHomeCamera = async () => {
    try {
        const image = await captureImage('home');
        return image;
    } catch (error) {
        console.error('Error capturing image from home camera:', error);
        throw new Error('Could not capture image from home camera');
    }
};