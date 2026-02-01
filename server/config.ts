import fs from 'fs';
import path from 'path';

const configPath = path.resolve(process.cwd(), 'config.json');

export interface AppConfig {
  redisIp: string;
  redisPort: number;
  redisUser: string;
  redisPassword: string;
  adminPassword?: string;
  sessionSecret: string;
}

let config: AppConfig;

try {
  if (fs.existsSync(configPath)) {
    const rawData = fs.readFileSync(configPath, 'utf-8');
    config = JSON.parse(rawData);
    console.log('Loaded config from config.json');
  } else {
    // Default / Fallback to env
    config = {
      redisIp: process.env.REDIS_IP || '127.0.0.1',
      redisPort: parseInt(process.env.REDIS_PORT || '6379', 10),
      redisUser: process.env.REDIS_USER || '',
      redisPassword: process.env.REDIS_PASSWORD || '',
      adminPassword: process.env.ADMIN_PASSWORD || 'admin',
      sessionSecret: process.env.SESSION_SECRET || 'secret',
    };
    console.log('config.json not found, using defaults/env');
  }
} catch (err) {
  console.error('Error reading config.json:', err);
  config = {
    redisIp: '127.0.0.1',
    redisPort: 6379,
    redisUser: '',
    redisPassword: '',
    sessionSecret: 'secret',
  };
}

export default config;
