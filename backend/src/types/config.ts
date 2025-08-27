import { z } from 'zod';

// Redis Configuration
export const redisConfigSchema = z.object({
  url: z.string(),
  sessionPrefix: z.string(),
  cachePrefix: z.string(),
  retryDelayOnFailover: z.number().default(100),
  enableOfflineQueue: z.boolean().default(false)
});

// Cache Configuration
export const cacheConfigSchema = z.object({
  defaultTTL: z.number().default(3600),
  maxSize: z.number().default(100),
  cleanupInterval: z.number().default(600)
});

// Security Configuration
export const securityConfigSchema = z.object({
  corsOrigin: z.string(),
  rateLimitWindowMs: z.number(),
  rateLimitMaxRequests: z.number(),
  sessionSecret: z.string()
});

// LLM Provider Configuration
export const llmProviderConfigSchema = z.object({
  provider: z.enum(['openai', 'gemini']),
  apiKey: z.string(),
  model: z.string(),
  timeout: z.number().default(120000)
});

// Export types
export type RedisConfig = z.infer<typeof redisConfigSchema>;
export type CacheConfig = z.infer<typeof cacheConfigSchema>;
export type SecurityConfig = z.infer<typeof securityConfigSchema>;
export type LLMProviderConfig = z.infer<typeof llmProviderConfigSchema>; 