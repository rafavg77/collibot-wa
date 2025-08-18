import fs from 'fs';
import path from 'path';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
import { audit } from './logger';

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

export const captureSnapshotToFile = async (
  rtspUrl: string,
  timeoutMs: number,
  label = 'snapshot'
): Promise<string> => {
  const dir = path.resolve(process.cwd(), 'storage', 'snaps');
  try { fs.mkdirSync(dir, { recursive: true }); } catch {}
  const filePath = path.join(dir, `${label}-${Date.now()}.jpg`);

  audit('rtsp_capture_start', { rtspUrl, timeoutMs, filePath });

  return new Promise<string>((resolve, reject) => {
    let finished = false;
    const timer = setTimeout(() => {
      if (finished) return;
      finished = true;
      audit('rtsp_capture_timeout', { rtspUrl });
      reject(new Error('RTSP snapshot timeout'));
    }, timeoutMs);

    ffmpeg(rtspUrl)
      .inputOptions(['-rtsp_transport', 'tcp'])
      .frames(1)
      .outputOptions(['-q:v', '2'])
      .output(filePath)
      .on('end', () => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        audit('rtsp_capture_end', { filePath });
        resolve(filePath);
      })
      .on('error', (err) => {
        if (finished) return;
        finished = true;
        clearTimeout(timer);
        audit('rtsp_capture_error', { error: String(err) });
        reject(err);
      })
      .run();
  });
};
