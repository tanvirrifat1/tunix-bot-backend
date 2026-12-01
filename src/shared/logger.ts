import path from 'path';
import DailyRotateFile from 'winston-daily-rotate-file';
const { createLogger, format, transports } = require('winston');
const { combine, timestamp, label, printf } = format;

const myFormat = printf(
  ({
    level,
    message,
    label,
    timestamp,
  }: {
    level: string;
    message: string;
    label: string;
    timestamp: Date;
  }) => {
    const date = new Date(timestamp);
    const hour = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();

    return `${date.toDateString()} ${hour}:${minutes}:${seconds} [${label}] ${level}: ${message}`;
  },
);

// Vercel e disk read-only, tai sekhane shudhu console e log
const fileTransport = (make: () => DailyRotateFile) =>
  process.env.VERCEL ? [] : [make()];

const logger = createLogger({
  level: 'info',
  format: combine(label({ label: 'ZUMI' }), timestamp(), myFormat),
  transports: [
    new transports.Console(),
    ...fileTransport(
      () =>
        new DailyRotateFile({
          filename: path.join(
            process.cwd(),
            'winston',
            'success',
            '%DATE%-success.log',
          ),
          datePattern: 'DD-MM-YYYY-HH',
          maxSize: '20m',
          maxFiles: '1d',
        }),
    ),
  ],
});

const errorLogger = createLogger({
  level: 'error',
  format: combine(label({ label: 'ZUMI' }), timestamp(), myFormat),
  transports: [
    new transports.Console(),
    ...fileTransport(
      () =>
        new DailyRotateFile({
          filename: path.join(
            process.cwd(),
            'winston',
            'error',
            '%DATE%-error.log',
          ),
          datePattern: 'DD-MM-YYYY-HH',
          maxSize: '20m',
          maxFiles: '1d',
        }),
    ),
  ],
});

export { errorLogger, logger };
