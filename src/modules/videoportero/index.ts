import { capturePeatonal } from './capturePeatonal';
import { captureVisitas } from './captureVisitas';

export const getPhotoPeatonal = async () => {
    return await capturePeatonal();
};

export const getPhotoVisitas = async () => {
    return await captureVisitas();
};