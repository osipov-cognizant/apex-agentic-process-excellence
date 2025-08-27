import session from 'express-session';
import RedisStore from 'connect-redis';
import { createRedisClient } from '../config/database';
import { config } from '../llm/config/environment';

// Create Redis client for session storage
const redisClient = createRedisClient();

export const sessionMiddleware = session({
  store: new (RedisStore as any)({ 
    client: redisClient,
    prefix: config.REDIS_SESSION_PREFIX
  }),
  name: 'apex.sid',
  secret: config.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    secure: config.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 1 * 60 * 60 * 1000, // 1 hour
    sameSite: 'lax'
  }
}); 