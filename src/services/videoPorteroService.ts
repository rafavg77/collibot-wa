// Servicio simple de interacción con el VideoPortero (placeholder)
import dotenv from 'dotenv';
import config from '../config';
dotenv.config();

const BASE_URL = config ? (process.env.VIDEO_PORTERO_API_URL as string) : '';

export const captureImageFromVideoPortero = async (type: 'visitas' | 'peatonal') => {
  return `${BASE_URL}/capture/${type}?t=${Date.now()}`;
};

export const VideoPortero = {
  capturePeatonalImage: async () => {
    return await captureImageFromVideoPortero('peatonal');
  }
};
