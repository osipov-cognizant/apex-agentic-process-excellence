import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { workflowStateSchema } from '../types/session';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// Save workflow state
router.post('/save-state', [
  body('workflowState').isObject().withMessage('Workflow state must be an object'),
  body('workflowState.currentStep').isIn(['scope', 'support-queues', 'impact-rationale', 'productivity']),
  body('workflowState.stepData').isObject().withMessage('Step data must be an object'),
  body('workflowState.lastModified').isString().withMessage('Last modified must be a string')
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
    const workflowState = workflowStateSchema.parse(req.body.workflowState);
    req.session.workflowState = workflowState;
    
    res.json({ 
      success: true, 
      data: {
        currentStep: workflowState.currentStep,
        lastModified: workflowState.lastModified,
        savedAt: new Date().toISOString()
      },
      message: 'Workflow state saved successfully'
    });
  } catch (error: any) {
    res.status(400).json({ 
      success: false,
      error: error.message 
    });
  }
}));

// Restore workflow state
router.get('/restore-state', asyncHandler(async (req, res) => {
  const workflowState = req.session.workflowState;
  
  if (!workflowState) {
    return res.status(404).json({ 
      success: false,
      error: 'No workflow state found in session' 
    });
  }
  
  res.json({ 
    success: true,
    data: {
      workflowState,
      restoredAt: new Date().toISOString()
    }
  });
}));

// Update workflow step
router.put('/step', [
  body('currentStep').isIn(['scope', 'support-queues', 'impact-rationale', 'productivity']),
  body('stepData').optional().isObject()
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
    const { currentStep, stepData = {} } = req.body;
    
    // Initialize workflow state if it doesn't exist
    if (!req.session.workflowState) {
      req.session.workflowState = {
        currentStep,
        stepData: {},
        lastModified: new Date().toISOString()
      };
    }
    
    // Update the current step and merge step data
    req.session.workflowState.currentStep = currentStep;
    req.session.workflowState.stepData = {
      ...req.session.workflowState.stepData,
      [currentStep]: stepData
    };
    req.session.workflowState.lastModified = new Date().toISOString();
    
    res.json({
      success: true,
      data: {
        currentStep: req.session.workflowState.currentStep,
        stepData: req.session.workflowState.stepData[currentStep],
        lastModified: req.session.workflowState.lastModified
      },
      message: `Workflow step updated to ${currentStep}`
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
}));

// Clear session
router.delete('/clear', asyncHandler(async (req, res) => {
  const sessionId = req.sessionID;
  
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ 
        success: false,
        error: 'Failed to clear session' 
      });
    }
    
    res.json({ 
      success: true, 
      data: {
        sessionId,
        clearedAt: new Date().toISOString()
      },
      message: 'Session cleared successfully' 
    });
  });
}));

// Clear specific session data
router.delete('/clear/:dataType', asyncHandler(async (req, res) => {
  const { dataType } = req.params;
  
  const validDataTypes = [
    'llmConfig', 
    'workflowState', 
    'customPrompts', 
    'customTemplateVariables',
    'companyAnalysis',
    'supportQueues',
    'aiInitiatives',
    'impactAssessments'
  ];
  
  if (!validDataTypes.includes(dataType)) {
    return res.status(400).json({
      success: false,
      error: `Invalid data type: ${dataType}`,
      validDataTypes
    });
  }

  const hadData = !!(req.session as any)[dataType];
  (req.session as any)[dataType] = undefined;
  
  res.json({
    success: true,
    data: {
      dataType,
      hadData,
      clearedAt: new Date().toISOString()
    },
    message: `${dataType} cleared from session`
  });
}));

// Get session info
router.get('/info', asyncHandler(async (req, res) => {
  const sessionData = {
    sessionId: req.sessionID,
    hasLLMConfig: !!req.session.llmConfig,
    hasWorkflowState: !!req.session.workflowState,
    hasCustomPrompts: !!req.session.customPrompts && Object.keys(req.session.customPrompts).length > 0,
    hasCustomVariables: !!req.session.customTemplateVariables && Object.keys(req.session.customTemplateVariables).length > 0,
    hasCompanyAnalysis: !!req.session.companyAnalysis,
    hasSupportQueues: !!req.session.supportQueues,
    hasAIInitiatives: !!req.session.aiInitiatives,
    hasImpactAssessments: !!req.session.impactAssessments,
    currentStep: req.session.workflowState?.currentStep || null,
    lastActivity: new Date().toISOString(),
    cookie: {
      maxAge: req.session.cookie.maxAge,
      secure: req.session.cookie.secure,
      httpOnly: req.session.cookie.httpOnly
    }
  };
  
  res.json({
    success: true,
    data: sessionData
  });
}));

// Get complete session data (for export/backup)
router.get('/export', asyncHandler(async (req, res) => {
  const sessionExport = {
    llmConfig: req.session.llmConfig ? {
      provider: req.session.llmConfig.provider,
      modelId: req.session.llmConfig.modelId
      // Exclude API key for security
    } : null,
    workflowState: req.session.workflowState || null,
    customPrompts: req.session.customPrompts || {},
    customTemplateVariables: req.session.customTemplateVariables || {},
    workflowData: {
      companyAnalysis: req.session.companyAnalysis || null,
      supportQueues: req.session.supportQueues || null,
      aiInitiatives: req.session.aiInitiatives || null,
      impactAssessments: req.session.impactAssessments || null
    },
    exportedAt: new Date().toISOString(),
    sessionId: req.sessionID
  };

  res.json({
    success: true,
    data: sessionExport
  });
}));

// Import session data (restore from backup)
router.post('/import', [
  body('sessionData').isObject().withMessage('Session data must be an object')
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
    const { sessionData } = req.body;
    let importedItems: string[] = [];

    // Import workflow state
    if (sessionData.workflowState) {
      const validatedState = workflowStateSchema.parse(sessionData.workflowState);
      req.session.workflowState = validatedState;
      importedItems.push('workflowState');
    }

    // Import custom prompts
    if (sessionData.customPrompts && typeof sessionData.customPrompts === 'object') {
      req.session.customPrompts = sessionData.customPrompts;
      importedItems.push('customPrompts');
    }

    // Import custom template variables
    if (sessionData.customTemplateVariables && typeof sessionData.customTemplateVariables === 'object') {
      req.session.customTemplateVariables = sessionData.customTemplateVariables;
      importedItems.push('customTemplateVariables');
    }

    // Import workflow data
    if (sessionData.workflowData) {
      if (sessionData.workflowData.companyAnalysis) {
        req.session.companyAnalysis = sessionData.workflowData.companyAnalysis;
        importedItems.push('companyAnalysis');
      }
      if (sessionData.workflowData.supportQueues) {
        req.session.supportQueues = sessionData.workflowData.supportQueues;
        importedItems.push('supportQueues');
      }
      if (sessionData.workflowData.aiInitiatives) {
        req.session.aiInitiatives = sessionData.workflowData.aiInitiatives;
        importedItems.push('aiInitiatives');
      }
      if (sessionData.workflowData.impactAssessments) {
        req.session.impactAssessments = sessionData.workflowData.impactAssessments;
        importedItems.push('impactAssessments');
      }
    }

    res.json({
      success: true,
      data: {
        importedItems,
        importedAt: new Date().toISOString(),
        sessionId: req.sessionID
      },
      message: `Successfully imported ${importedItems.length} session items`
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
}));

// Get session statistics
router.get('/stats', asyncHandler(async (req, res) => {
  const stats = {
    sessionId: req.sessionID,
    sessionAge: req.session.cookie.maxAge,
    dataSize: {
      llmConfig: req.session.llmConfig ? JSON.stringify(req.session.llmConfig).length : 0,
      workflowState: req.session.workflowState ? JSON.stringify(req.session.workflowState).length : 0,
      customPrompts: req.session.customPrompts ? JSON.stringify(req.session.customPrompts).length : 0,
      customTemplateVariables: req.session.customTemplateVariables ? JSON.stringify(req.session.customTemplateVariables).length : 0,
      companyAnalysis: req.session.companyAnalysis ? JSON.stringify(req.session.companyAnalysis).length : 0,
      supportQueues: req.session.supportQueues ? JSON.stringify(req.session.supportQueues).length : 0,
      aiInitiatives: req.session.aiInitiatives ? JSON.stringify(req.session.aiInitiatives).length : 0,
      impactAssessments: req.session.impactAssessments ? JSON.stringify(req.session.impactAssessments).length : 0
    },
    counts: {
      customPrompts: req.session.customPrompts ? Object.keys(req.session.customPrompts).length : 0,
      customTemplateVariables: req.session.customTemplateVariables ? Object.keys(req.session.customTemplateVariables).length : 0,
      supportQueues: Array.isArray(req.session.supportQueues) ? req.session.supportQueues.length : 0,
      aiInitiatives: Array.isArray(req.session.aiInitiatives) ? req.session.aiInitiatives.length : 0,
      impactAssessments: Array.isArray(req.session.impactAssessments) ? req.session.impactAssessments.length : 0
    },
    timestamp: new Date().toISOString()
  };

  const totalDataSize = Object.values(stats.dataSize).reduce((sum, size) => sum + size, 0);

  res.json({
    success: true,
    data: {
      ...stats,
      totalDataSize,
      totalDataSizeKB: Math.round(totalDataSize / 1024 * 100) / 100
    }
  });
}));

export default router; 