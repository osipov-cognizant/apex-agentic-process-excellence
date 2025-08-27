import { createClient } from 'redis';
import { config } from '../llm/config/environment';

export const createRedisClient = () => {
  const client = createClient({
    url: config.REDIS_URL,
    socket: {
      reconnectStrategy: (retries) => {
        if (retries > 10) {
          return new Error('Too many retries');
        }
        return Math.min(retries * 50, 500);
      }
    }
  });

  client.on('error', (err) => {
    console.error('Redis Client Error:', err);
  });

  client.on('connect', () => {
    console.log('Connected to Redis');
  });

  client.on('ready', () => {
    console.log('Redis client ready');
  });

  client.on('end', () => {
    console.log('Redis connection ended');
  });

  // Connect the client
  client.connect().catch(console.error);

  return client;
}; 