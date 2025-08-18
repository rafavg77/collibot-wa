import pino, { LoggerOptions } from 'pino';
import fs from 'fs';
import path from 'path';

const isProd = process.env.NODE_ENV === 'production' || process.env.APP_ENV === 'production';
const logLevel = process.env.LOG_LEVEL || 'info';
const logToFile = process.env.LOG_TO_FILE === 'true';

let destination: pino.DestinationStream | undefined;
if (logToFile) {
  const logsDir = path.resolve(process.cwd(), 'logs');
  try { fs.mkdirSync(logsDir, { recursive: true }); } catch {}
  destination = pino.destination({ dest: path.join(logsDir, 'app.log'), sync: false });
}

const options: LoggerOptions = {
  level: logLevel,
  base: undefined,
  timestamp: pino.stdTimeFunctions.isoTime,
};

const logger = isProd
  ? pino(options, destination)
  : pino({
      ...options,
      transport: {
        target: 'pino-pretty',
        options: { colorize: true, translateTime: 'SYS:standard', singleLine: false }
      }
    }, destination);

export const audit = (action: string, meta?: Record<string, unknown>) => {
  logger.info({ type: 'audit', action, ...meta });
};

export default logger;
