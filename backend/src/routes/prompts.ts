import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { PromptService } from '../services/promptService';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const promptService = new PromptService();

// Initialize prompt service
promptService.loadDefaultPrompts().catch(console.error);

// Get all prompts (default + custom)
router.get('/', asyncHandler(async (req, res) => {
  try {
    const defaultPrompts = promptService.getDefaultPrompts();
    const customPrompts = req.session.customPrompts || {};
    
    // Merge prompts with custom overriding defaults
    const activePrompts = { ...defaultPrompts, ...customPrompts };
    
    res.json({
      success: true,
      data: {
        defaultPrompts,
        customPrompts,
        activePrompts,
        categories: Object.keys(defaultPrompts)
      }
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}));

// Get specific prompt by category
router.get('/:category', asyncHandler(async (req, res) => {
  const { category } = req.params;
  
  if (!promptService.validatePromptCategory(category)) {
    return res.status(400).json({
      success: false,
      error: `Invalid prompt category: ${category}`,
      validCategories: ['companyAnalysis', 'supportQueues', 'aiInterventions', 'impactAssessment']
    });
  }

  try {
    const defaultPrompts = promptService.getDefaultPrompts();
    const customPrompts = req.session.customPrompts || {};
    
    const prompt = promptService.getPrompt(category, customPrompts);
    const isCustom = !!(customPrompts[category]);
    
    res.json({
      success: true,
      data: {
        category,
        prompt,
        isCustom,
        defaultPrompt: defaultPrompts[category]
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Save custom prompts
router.post('/', [
  body('prompts').isObject().withMessage('Prompts must be an object')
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
    const { prompts } = req.body;
    
    // Validate prompt categories
    const invalidCategories = Object.keys(prompts).filter(cat => !promptService.validatePromptCategory(cat));
    
    if (invalidCategories.length > 0) {
      return res.status(400).json({ 
        success: false,
        error: `Invalid prompt categories: ${invalidCategories.join(', ')}`,
        validCategories: ['companyAnalysis', 'supportQueues', 'aiInterventions', 'impactAssessment']
      });
    }
    
    // Validate that prompts are strings
    const invalidPrompts = Object.entries(prompts).filter(([_, value]) => typeof value !== 'string');
    if (invalidPrompts.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'All prompts must be strings'
      });
    }
    
    // Save to session
    req.session.customPrompts = { ...req.session.customPrompts, ...prompts };
    
    res.json({ 
      success: true, 
      data: {
        savedPrompts: Object.keys(prompts),
        totalCustomPrompts: Object.keys(req.session.customPrompts).length
      },
      message: 'Custom prompts saved successfully'
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}));

// Update specific prompt
router.put('/:category', [
  body('prompt').isString().isLength({ min: 1 }).withMessage('Prompt must be a non-empty string')
], asyncHandler(async (req, res) => {
  const { category } = req.params;
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false,
      error: 'Validation failed',
      details: errors.array() 
    });
  }

  if (!promptService.validatePromptCategory(category)) {
    return res.status(400).json({
      success: false,
      error: `Invalid prompt category: ${category}`,
      validCategories: ['companyAnalysis', 'supportQueues', 'aiInterventions', 'impactAssessment']
    });
  }

  try {
    const { prompt } = req.body;
    
    // Initialize custom prompts if not exists
    if (!req.session.customPrompts) {
      req.session.customPrompts = {};
    }
    
    req.session.customPrompts[category] = prompt;
    
    res.json({
      success: true,
      data: {
        category,
        updated: true
      },
      message: `Custom prompt for ${category} updated successfully`
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Reset prompts to default
router.delete('/', asyncHandler(async (req, res) => {
  req.session.customPrompts = {};
  res.json({ 
    success: true, 
    message: 'All prompts reset to default' 
  });
}));

// Reset specific prompt to default
router.delete('/:category', asyncHandler(async (req, res) => {
  const { category } = req.params;
  
  if (!promptService.validatePromptCategory(category)) {
    return res.status(400).json({
      success: false,
      error: `Invalid prompt category: ${category}`
    });
  }

  if (req.session.customPrompts && req.session.customPrompts[category]) {
    delete req.session.customPrompts[category];
    
    res.json({
      success: true,
      message: `Prompt for ${category} reset to default`
    });
  } else {
    res.json({
      success: true,
      message: `Prompt for ${category} was already using default`
    });
  }
}));

// Get template variables
router.get('/template/variables', asyncHandler(async (req, res) => {
  const defaultVariables = promptService.getDefaultVariables();
  const customVariables = req.session.customTemplateVariables || {};
  
  res.json({
    success: true,
    data: {
      defaultVariables,
      customVariables,
      allVariables: { ...defaultVariables, ...customVariables },
      availableVariables: promptService.getAvailableVariables(customVariables)
    }
  });
}));

// Save custom template variables
router.post('/template/variables', [
  body('variables').isObject().withMessage('Variables must be an object')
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
    const { variables } = req.body;
    
    // Validate variable names (alphanumeric + underscore)
    const invalidNames = Object.keys(variables).filter(name => !promptService.validateVariableName(name));
    if (invalidNames.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Invalid variable names: ${invalidNames.join(', ')}. Use alphanumeric and underscore only, must start with letter or underscore.`
      });
    }
    
    // Validate that all values are strings
    const invalidValues = Object.entries(variables).filter(([_, value]) => typeof value !== 'string');
    if (invalidValues.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'All variable values must be strings'
      });
    }
    
    // Save to session
    req.session.customTemplateVariables = { ...req.session.customTemplateVariables, ...variables };
    
    res.json({ 
      success: true, 
      data: {
        savedVariables: Object.keys(variables),
        totalCustomVariables: Object.keys(req.session.customTemplateVariables).length
      },
      message: 'Custom template variables saved successfully'
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}));

// Test prompt template with variables
router.post('/test', [
  body('prompt').isString().isLength({ min: 1 }).withMessage('Prompt is required'),
  body('variables').optional().isObject()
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
    const { prompt, variables = {} } = req.body;
    const customVariables = req.session.customTemplateVariables || {};
    
    // Process the template
    const processedPrompt = promptService.processTemplate(prompt, variables, customVariables);
    
    // Find missing and unused variables
    const availableVariables = promptService.getAvailableVariables(customVariables);
    const missingVariables = promptService.findMissingVariables(prompt, availableVariables);
    const unusedVariables = promptService.findUnusedVariables(prompt, Object.keys(variables));
    
    res.json({
      success: true,
      data: {
        originalPrompt: prompt,
        processedPrompt,
        variables,
        missingVariables,
        unusedVariables,
        isValid: missingVariables.length === 0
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