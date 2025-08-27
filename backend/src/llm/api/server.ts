import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { body, validationResult } from 'express-validator';
import { config } from '../config/environment';
import { executeWorkflow } from '../workflow';
import { createStageTestingFramework } from '../testing/stageTestingFramework';

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Initialize stage testing framework
const stageTestingFramework = createStageTestingFramework({
  apiKey: config.GOOGLE_AI_API_KEY,
  timeout: 120000 // 2 minutes
});

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: err.message
  });
});

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API documentation endpoint
app.get('/api-docs', (req: Request, res: Response) => {
  res.json({
    name: 'Customer Support AI Analysis Pipeline',
    version: '1.0.0',
    description: 'AI-powered analysis of customer support landscapes and AI intervention recommendations',
    endpoints: {
      'POST /analyze-website': 'Execute the full 4-stage workflow',
      'POST /test/discovery': 'Test only the discovery stage',
      'POST /test/queue-identification': 'Test only the queue identification stage',
      'POST /test/ai-intervention': 'Test only the AI intervention stage',
      'POST /test/impact-mapping': 'Test only the impact mapping stage',
      'POST /test/full-pipeline': 'Test full pipeline with detailed stage information',
      'GET /health': 'Health check',
      'GET /api-docs': 'This documentation'
    },
    models: {
      primary: config.GOOGLE_AI_MODEL,
      features: ['structured-output', 'langchain-integration', 'url-analysis']
    }
  });
});

// Main workflow endpoint
app.post('/analyze-website', 
  [
    body('websiteUrl').isURL().withMessage('Valid website URL is required'),
    body('options.includeCache').optional().isBoolean(),
    body('options.timeout').optional().isInt({ min: 5000, max: 300000 })
  ],
  async (req: Request, res: Response) => {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false,
        errors: errors.array() 
      });
    }

    const { websiteUrl } = req.body;
    
    try {
      console.log(`Starting analysis for website: ${websiteUrl}`);
      
      // Execute the workflow
      const result = await executeWorkflow(websiteUrl);
      
      res.json({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Analysis failed:', error);
      res.status(500).json({
        success: false,
        error: 'Analysis failed',
        message: error.message
      });
    }
  }
);

// Test individual stages
app.post('/test/discovery',
  [body('websiteUrl').isURL().withMessage('Valid website URL is required')],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false,
        errors: errors.array() 
      });
    }

    try {
      const result = await stageTestingFramework.testDiscovery(req.body.websiteUrl);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }
);

app.post('/test/queue-identification',
  [body('companyReport').isString().isLength({ min: 100 }).withMessage('Company report must be at least 100 characters')],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false,
        errors: errors.array() 
      });
    }

    try {
      const result = await stageTestingFramework.testQueueIdentification(req.body.companyReport);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }
);

app.post('/test/ai-intervention',
  [
    body('companyName').isString().isLength({ min: 2 }).withMessage('Company name is required'),
    body('customerSupportQueues').isArray().isLength({ min: 1 }).withMessage('At least one customer support queue is required')
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false,
        errors: errors.array() 
      });
    }

    try {
      const result = await stageTestingFramework.testAIIntervention(
        req.body.companyName,
        req.body.customerSupportQueues
      );
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }
);

app.post('/test/impact-mapping',
  [
    body('companyName').isString().isLength({ min: 2 }).withMessage('Company name is required'),
    body('aiInterventions').isArray().isLength({ min: 1 }).withMessage('At least one AI intervention is required'),
    body('customerSupportQueues').isArray().isLength({ min: 1 }).withMessage('At least one customer support queue is required')
  ],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false,
        errors: errors.array() 
      });
    }

    try {
      const result = await stageTestingFramework.testImpactMapping(
        req.body.companyName,
        req.body.aiInterventions,
        req.body.customerSupportQueues
      );
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }
);

// Test full pipeline (alternative to /analyze-website with more detailed testing info)
app.post('/test/full-pipeline',
  [body('websiteUrl').isURL().withMessage('Valid website URL is required')],
  async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false,
        errors: errors.array() 
      });
    }

    try {
      const result = await stageTestingFramework.testFullPipeline(req.body.websiteUrl);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ 
        success: false, 
        error: error.message 
      });
    }
  }
);

export { app }; 