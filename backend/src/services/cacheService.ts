import { createRedisClient } from '../config/database';
import { config } from '../llm/config/environment';
import { createHash } from 'crypto';

export class CacheService {
  private redis;
  private prefix: string;
  private defaultTTL: number;

  constructor() {
    this.redis = createRedisClient();
    this.prefix = config.REDIS_CACHE_PREFIX;
    this.defaultTTL = parseInt(config.LLM_CACHE_TTL) || 3600;
  }

  // Generate cache key from LLM request parameters
  private generateCacheKey(provider: string, model: string, prompt: string): string {
    const hash = createHash('sha256')
      .update(`${provider}:${model}:${prompt}`)
      .digest('hex');
    return `${this.prefix}llm:${hash}`;
  }

  // Generate cache key for workflow results
  private generateWorkflowCacheKey(websiteUrl: string, step?: string): string {
    const hash = createHash('sha256')
      .update(`workflow:${websiteUrl}:${step || 'full'}`)
      .digest('hex');
    return `${this.prefix}workflow:${hash}`;
  }

  // Cache LLM responses
  async cacheResponse(provider: string, model: string, prompt: string, response: any): Promise<void> {
    try {
      const key = this.generateCacheKey(provider, model, prompt);
      const cacheData = {
        response,
        timestamp: Date.now(),
        provider,
        model,
        prompt: prompt.substring(0, 100) + '...' // Store truncated prompt for debugging
      };
      
      await this.redis.setEx(key, this.defaultTTL, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Failed to cache LLM response:', error);
      // Don't throw - caching is not critical
    }
  }

  // Retrieve cached LLM responses
  async getCachedResponse(provider: string, model: string, prompt: string): Promise<any | null> {
    try {
      const key = this.generateCacheKey(provider, model, prompt);
      const cached = await this.redis.get(key);
      
      if (cached) {
        const data = JSON.parse(cached);
        return data.response;
      }
      
      return null;
    } catch (error) {
      console.error('Failed to retrieve cached response:', error);
      return null;
    }
  }

  // Cache workflow results
  async cacheWorkflowResult(websiteUrl: string, result: any, step?: string): Promise<void> {
    try {
      const key = this.generateWorkflowCacheKey(websiteUrl, step);
      const cacheData = {
        result,
        timestamp: Date.now(),
        websiteUrl,
        step: step || 'full'
      };
      
      await this.redis.setEx(key, this.defaultTTL, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Failed to cache workflow result:', error);
    }
  }

  // Retrieve cached workflow results
  async getCachedWorkflowResult(websiteUrl: string, step?: string): Promise<any | null> {
    try {
      const key = this.generateWorkflowCacheKey(websiteUrl, step);
      const cached = await this.redis.get(key);
      
      if (cached) {
        const data = JSON.parse(cached);
        return data.result;
      }
      
      return null;
    } catch (error) {
      console.error('Failed to retrieve cached workflow result:', error);
      return null;
    }
  }

  // Get cache statistics
  async getCacheStats(): Promise<any> {
    try {
      const keys = await this.redis.keys(`${this.prefix}*`);
      const llmKeys = keys.filter(key => key.includes(':llm:'));
      const workflowKeys = keys.filter(key => key.includes(':workflow:'));
      
      return {
        totalKeys: keys.length,
        llmCacheKeys: llmKeys.length,
        workflowCacheKeys: workflowKeys.length,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to get cache stats:', error);
      return { error: 'Failed to retrieve cache statistics' };
    }
  }

  // Clear all cache
  async clearCache(): Promise<void> {
    try {
      const keys = await this.redis.keys(`${this.prefix}*`);
      if (keys.length > 0) {
        await this.redis.del(keys);
      }
    } catch (error) {
      console.error('Failed to clear cache:', error);
      throw error;
    }
  }

  // Clear cache by pattern
  async clearCacheByPattern(pattern: string): Promise<void> {
    try {
      const keys = await this.redis.keys(`${this.prefix}${pattern}*`);
      if (keys.length > 0) {
        await this.redis.del(keys);
      }
    } catch (error) {
      console.error('Failed to clear cache by pattern:', error);
      throw error;
    }
  }

  // Check Redis connection
  async isConnected(): Promise<boolean> {
    try {
      await this.redis.ping();
      return true;
    } catch (error) {
      return false;
    }
  }
} 