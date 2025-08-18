import config from '../config';

// Placeholder camera service — implementa la integración real con tu cámara
export const captureImage = async (cameraName: string): Promise<string> => {
  const base = process.env.CAMERA_API_URL as string; // requerido en .env
  return `${base}/capture/${cameraName}?t=${Date.now()}`;
};
