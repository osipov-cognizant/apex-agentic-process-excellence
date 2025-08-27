import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { LLMProviderService } from '../services/llmProviderService';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const llmService = new LLMProviderService();

// Validate API key
router.post('/:provider', [
  body('apiKey').isString().isLength({ min: 10 }),
  body('modelId').optional().isString()
], asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false,
      error: 'Validation failed',
      details: errors.array() 
    });
  }

  const { provider } = req.params;
  const { apiKey, modelId } = req.body;

  if (!['openai', 'gemini'].includes(provider)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid provider. Must be "openai" or "gemini"'
    });
  }

  try {
    const validation = await llmService.validateConfiguration(provider, apiKey, modelId);
    
    res.json({ 
      success: true,
      data: {
        valid: validation.valid, 
        message: validation.message,
        provider,
        modelId
      }
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}));

export default router;