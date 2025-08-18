import { VideoPortero } from '../../services/videoPorteroService';

export const capturePeatonal = async () => {
    try {
        const image = await VideoPortero.capturePeatonalImage();
        return image;
    } catch (error) {
        console.error('Error capturing peatonal image:', error);
        throw new Error('Could not capture peatonal image');
    }
};