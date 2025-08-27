import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { LLMProviderService } from '../services/llmProviderService';
import { calculateProductivityMatrix } from '../utils/softmax';
import { asyncHandler } from '../middleware/errorHandler';
import { llmLogger } from '../services/llmLoggerService';
import fs from 'fs/promises';

const router = Router();
const llmService = new LLMProviderService();

// Middleware to check LLM configuration
const requireLLMConfig = (req: any, res: any, next: any) => {
  if (!req.session.llmConfig) {
    return res.status(400).json({
      success: false,
      error: 'LLM provider not configured. Please configure LLM settings first.',
      code: 'LLM_NOT_CONFIGURED'
    });
  }
  
  // Initialize LLM service with session config and session ID
  const sessionId = req.sessionID || req.session.id || 'unknown-session';
  llmService.initializeWithConfig(req.session.llmConfig, sessionId);
  next();
};

// Company analysis endpoint
router.post('/analyze/company', requireLLMConfig, [
  body('websiteUrl').isURL().withMessage('Valid website URL is required')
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
    const { websiteUrl } = req.body;
    
    // Execute discovery stage
    const sessionId = req.sessionID || req.session.id || 'unknown-session';
    const result = await llmService.executeStage('discovery', { websiteUrl }, req.session.llmConfig, sessionId);
    
    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error || 'Company analysis failed'
      });
    }
    
    // Store in session
    req.session.companyAnalysis = result.data;
    
    res.json({ 
      success: true, 
      data: result.data,
      message: 'Company analysis completed successfully'
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}));

// Generate support queues
router.post('/generate/support-queues', requireLLMConfig, [
  body('companyReport').isString().isLength({ min: 100 }).withMessage('Company report must be at least 100 characters')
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
    const sessionId = req.sessionID || req.session.id || 'unknown-session';
    const result = await llmService.executeStage('queue-identification', req.body, req.session.llmConfig, sessionId);
    
    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error || 'Support queue generation failed'
      });
    }
    
    // Store in session
    req.session.supportQueues = result.data.customerSupportQueues;
    
    res.json({ 
      success: true, 
      data: result.data,
      message: 'Support queues generated successfully'
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}));

// Generate AI interventions
router.post('/generate/ai-interventions', requireLLMConfig, [
  body('companyName').isString().isLength({ min: 1 }).withMessage('Company name is required'),
  body('customerSupportQueues').isArray().withMessage('Customer support queues must be an array')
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
    const sessionId = req.sessionID || req.session.id || 'unknown-session';
    const result = await llmService.executeStage('ai-intervention', req.body, req.session.llmConfig, sessionId);
    
    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error || 'AI intervention generation failed'
      });
    }
    
    // Store in session
    req.session.aiInitiatives = result.data.aiInterventions;
    
    res.json({ 
      success: true, 
      data: result.data,
      message: 'AI interventions generated successfully'
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}));

// Calculate impact rationale
router.post('/calculate/impact-rationale', requireLLMConfig, [
  body('companyName').isString().isLength({ min: 1 }).withMessage('Company name is required'),
  body('aiInterventions').isArray().withMessage('AI interventions must be an array'),
  body('customerSupportQueues').isArray().withMessage('Customer support queues must be an array')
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
    const sessionId = req.sessionID || req.session.id || 'unknown-session';
    const result = await llmService.executeStage('impact-mapping', req.body, req.session.llmConfig, sessionId);
    
    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: result.error || 'Impact rationale calculation failed'
      });
    }
    
    // Store in session
    req.session.impactAssessments = result.data.impactAssessment;
    
    res.json({ 
      success: true, 
      data: result.data,
      message: 'Impact rationale calculated successfully'
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}));

// Calculate productivity matrix
router.post('/calculate/productivity', [
  body('impactAssessments').isArray().withMessage('Impact assessments must be an array'),
  body('categoryMappings').isObject().withMessage('Category mappings must be an object')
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
    const { impactAssessments, categoryMappings } = req.body;
    
    // Calculate using softmax and productivity gains
    const productivityMatrix = calculateProductivityMatrix(impactAssessments, categoryMappings);
    
    res.json({ 
      success: true, 
      data: {
        productivityMatrix,
        totalInterventions: productivityMatrix.length,
        calculatedAt: new Date().toISOString()
      },
      message: 'Productivity matrix calculated successfully'
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}));

// Execute full workflow
router.post('/execute/full-workflow', requireLLMConfig, [
  body('websiteUrl').isURL().withMessage('Valid website URL is required')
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
    const { websiteUrl } = req.body;
    
    // Execute full workflow
    const result = await llmService.executeWorkflow(websiteUrl, req.session.llmConfig);
    
    // Store results in session
    req.session.companyAnalysis = result.discoveryOutput;
    req.session.supportQueues = result.queueIdentificationOutput?.customerSupportQueues;
    req.session.aiInitiatives = result.aiInterventionOutput?.aiInterventions;
    req.session.impactAssessments = result.impactMappingOutput?.impactAssessment;
    
    res.json({ 
      success: true, 
      data: result,
      message: 'Full workflow executed successfully'
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
}));

// Get current workflow data from session
router.get('/current', asyncHandler(async (req, res) => {
  const workflowData = {
    companyAnalysis: req.session.companyAnalysis || null,
    supportQueues: req.session.supportQueues || null,
    aiInitiatives: req.session.aiInitiatives || null,
    impactAssessments: req.session.impactAssessments || null,
    hasLLMConfig: !!req.session.llmConfig,
    workflowState: req.session.workflowState || null
  };

  res.json({
    success: true,
    data: workflowData
  });
}));

// LLM Query Logs Routes
router.get('/logs/llm/:sessionId', asyncHandler(async (req, res) => {
  try {
    const { sessionId } = req.params;
    
    // Check if log file exists
    const logExists = await llmLogger.sessionLogExists(sessionId);
    if (!logExists) {
      return res.status(404).json({
        success: false,
        error: `No LLM logs found for session: ${sessionId}`
      });
    }
    
    // Read and serve the HTML log file
    const logPath = llmLogger.getSessionLogPath(sessionId);
    const htmlContent = await fs.readFile(logPath, 'utf-8');
    
    res.setHeader('Content-Type', 'text/html');
    res.send(htmlContent);
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: `Failed to retrieve logs: ${error.message}`
    });
  }
}));

// Get current session's LLM logs
router.get('/logs/llm', asyncHandler(async (req, res) => {
  try {
    const sessionId = req.sessionID || req.session.id || 'unknown-session';
    
    // Check if log file exists
    const logExists = await llmLogger.sessionLogExists(sessionId);
    if (!logExists) {
      return res.status(404).json({
        success: false,
        error: `No LLM logs found for current session`,
        sessionId: sessionId
      });
    }
    
    // Read and serve the HTML log file
    const logPath = llmLogger.getSessionLogPath(sessionId);
    const htmlContent = await fs.readFile(logPath, 'utf-8');
    
    res.setHeader('Content-Type', 'text/html');
    res.send(htmlContent);
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: `Failed to retrieve logs: ${error.message}`
    });
  }
}));

// List all available session logs
router.get('/logs/sessions', asyncHandler(async (req, res) => {
  try {
    const sessionLogs = await llmLogger.getAllSessionLogs();
    
    res.json({
      success: true,
      data: {
        sessions: sessionLogs,
        count: sessionLogs.length,
        currentSession: req.sessionID || req.session.id || 'unknown-session'
      }
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: `Failed to retrieve session list: ${error.message}`
    });
  }
}));

export default router; 