import { z } from 'zod';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const envSchema = z.object({
  // LLM Configuration
  GOOGLE_AI_API_KEY: z.string(),
  GOOGLE_AI_MODEL: z.string().default('gemini-2.5-pro'),
  
  // Fallback LLM (Optional)
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4-turbo').optional(),
  DEFAULT_LLM_PROVIDER: z.enum(['openai', 'gemini']).default('gemini'),
  
  // LangSmith Tracing (Optional)
  LANGCHAIN_API_KEY: z.string().optional(),
  LANGCHAIN_TRACING_V2: z.string().default('false'),
  LANGCHAIN_PROJECT: z.string().default('customer-support-analysis'),
  
  // Application Configuration
  PORT: z.string().default('3001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  
  // Session Configuration
  SESSION_SECRET: z.string().default('your-super-secret-session-key'),
  
  // Redis Configuration
  REDIS_URL: z.string().default('redis://localhost:6379'),
  REDIS_SESSION_PREFIX: z.string().default('apex:session:'),
  REDIS_CACHE_PREFIX: z.string().default('apex:cache:'),
  
  // Cache Configuration
  LLM_CACHE_TTL: z.string().default('3600'),
  LLM_CACHE_MAX_SIZE: z.string().default('100'),
  CACHE_CLEANUP_INTERVAL: z.string().default('600'),
  
  // Security Configuration
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  RATE_LIMIT_WINDOW_MS: z.string().default('900000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().default('100'),
  
  // Rate Limiting (Legacy)
  MAX_CONCURRENT_REQUESTS: z.string().default('5'),
  REQUEST_TIMEOUT_MS: z.string().default('300000'),
  
  // URL Context Tool Configuration
  MAX_URLS_PER_REQUEST: z.string().default('20'),
  URL_ANALYSIS_TIMEOUT: z.string().default('60000'),
  
  // Database (Optional)
  DATABASE_URL: z.string().optional()
});

export const config = envSchema.parse(process.env); 