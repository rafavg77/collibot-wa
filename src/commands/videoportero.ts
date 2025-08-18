import { capturePeatonal } from '../modules/videoportero/capturePeatonal';
import { captureVisitas } from '../modules/videoportero/captureVisitas';

export const getPhotoPeatonal = async (chatId: string) => {
    const photo = await capturePeatonal();
    return photo;
};

export const getPhotoVisitas = async (chatId: string) => {
    const photo = await captureVisitas();
    return photo;
};