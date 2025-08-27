import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { LLMProviderService } from '../services/llmProviderService';
import { llmConfigSchema } from '../types/session';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const llmService = new LLMProviderService();

// Configure LLM provider
router.post('/llm', [
  body('provider').isIn(['openai', 'gemini']),
  body('modelId').isString().isLength({ min: 1 }),
  body('apiKey').isString().isLength({ min: 10 })
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false,
      error: 'Validation failed',
      details: errors.array() 
    });
  }
  try {
    const config = llmConfigSchema.parse(req.body);
    
    // Store in session
    req.session.llmConfig = config;
    
    // Initialize LLM service
    llmService.initializeWithConfig(config);
    
    res.json({ 
      success: true, 
      data: { 
        provider: config.provider, 
        modelId: config.modelId 
      },
      message: 'LLM configuration saved successfully'
    });
  } catch (error: any) {
    res.status(400).json({ 
      success: false,
      error: error.message 
    });
  }
}));

// Get current LLM configuration
router.get('/llm', asyncHandler(async (req, res) => {
  const config = req.session.llmConfig;
  if (!config) {
    return res.status(404).json({ 
      success: false,
      error: 'No LLM configuration found' 
    });
  }
  
  res.json({ 
    success: true,
    data: {
      provider: config.provider, 
      modelId: config.modelId,
      configured: true
    }
    // Don't return API key for security
  });
}));



// Get cache statistics
router.get('/cache/stats', asyncHandler(async (req, res) => {
  try {
    const stats = await llmService.getCacheStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Clear cache
router.delete('/cache', asyncHandler(async (req, res) => {
  try {
    await llmService.clearCache();
    res.json({
      success: true,
      message: 'Cache cleared successfully'
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Get default configuration
router.get('/default', asyncHandler(async (req, res) => {
  const defaultConfig = llmService.getDefaultConfig();
  res.json({
    success: true,
    data: defaultConfig
  });
}));

export default router; 