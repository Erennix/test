import fs from 'fs';
import path from 'path';

const configPath = path.resolve(process.cwd(), 'config.json');

export interface AppConfig {
  redisUrl: string;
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
      redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
      adminPassword: process.env.ADMIN_PASSWORD || 'admin',
      sessionSecret: process.env.SESSION_SECRET || 'secret',
    };
    console.log('config.json not found, using defaults/env');
  }
} catch (err) {
  console.error('Error reading config.json:', err);
  config = {
    redisUrl: 'redis://localhost:6379',
    sessionSecret: 'secret',
  };
}

export default config;
