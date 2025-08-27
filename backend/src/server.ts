import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { sessionMiddleware } from './middleware/session';
import { errorHandler } from './middleware/errorHandler';
import { config } from './llm/config/environment';

// Route imports
import configRoutes from './routes/config';
import workflowRoutes from './routes/workflow';
import promptRoutes from './routes/prompts';
import sessionRoutes from './routes/session';
import validateRoutes from './routes/validate';

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false
}));

app.use(compression());

// CORS configuration
app.use(cors({
  origin: config.CORS_ORIGIN.split(',').map(origin => origin.trim()),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-Total-Count']
}));

// Rate limiting (disabled for development)
if (config.NODE_ENV !== 'development') {
  const limiter = rateLimit({
    windowMs: parseInt(config.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(config.RATE_LIMIT_MAX_REQUESTS) || 1000, // Much higher limit
    message: {
      success: false,
      error: 'Too many requests from this IP, please try again later',
      retryAfter: Math.ceil((parseInt(config.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000) / 1000)
    },
    standardHeaders: true,
    legacyHeaders: false
  });
  app.use(limiter);
}

// Specific rate limiting for LLM endpoints (disabled for development)
const llmLimiter = config.NODE_ENV === 'development' ? (req: any, res: any, next: any) => next() : rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10, // 10 requests per 5 minutes for LLM endpoints
  message: {
    success: false,
    error: 'Too many LLM requests, please wait before making more requests',
    retryAfter: 300
  }
});

// Request logging
app.use(morgan('combined', {
  skip: (req, res) => {
    // Skip logging for health checks in production
    return config.NODE_ENV === 'production' && req.url === '/health';
  }
}));

// Body parsing
app.use(express.json({ 
  limit: '10mb',
  type: ['application/json', 'text/plain']
}));
app.use(express.urlencoded({ 
  extended: true,
  limit: '10mb'
}));
app.use(cookieParser());

// Session management
app.use(sessionMiddleware);

// Health check endpoint (before routes for performance)
app.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      service: 'APEX Backend',
      environment: config.NODE_ENV,
      uptime: process.uptime(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        external: Math.round(process.memoryUsage().external / 1024 / 1024)
      }
    }
  });
});

// API Documentation endpoint
app.get('/api-docs', (req, res) => {
  const endpoints = [
    {
      group: 'Configuration',
      endpoints: [
        'POST /api/config/llm - Configure LLM provider',
        'GET /api/config/llm - Get current LLM configuration',
        'POST /api/validate/:provider - Validate API key',
        'GET /api/config/cache/stats - Get cache statistics',
        'DELETE /api/config/cache - Clear cache',
        'GET /api/config/default - Get default configuration'
      ]
    },
    {
      group: 'Workflow',
      endpoints: [
        'POST /api/analyze/company - Analyze company website',
        'POST /api/generate/support-queues - Generate support queues',
        'POST /api/generate/ai-interventions - Generate AI interventions',
        'POST /api/calculate/impact-rationale - Calculate impact rationale',
        'POST /api/calculate/productivity - Calculate productivity matrix',
        'POST /api/execute/full-workflow - Execute complete workflow',
        'GET /api/current - Get current workflow data'
      ]
    },
    {
      group: 'Prompts & Templates',
      endpoints: [
        'GET /api/prompts - Get all prompts',
        'GET /api/prompts/:category - Get specific prompt',
        'POST /api/prompts - Save custom prompts',
        'PUT /api/prompts/:category - Update specific prompt',
        'DELETE /api/prompts - Reset all prompts to default',
        'DELETE /api/prompts/:category - Reset specific prompt to default',
        'GET /api/prompts/template/variables - Get template variables',
        'POST /api/prompts/template/variables - Save custom variables',
        'POST /api/prompts/test - Test prompt template'
      ]
    },
    {
      group: 'Session Management',
      endpoints: [
        'POST /api/session/save-state - Save workflow state',
        'GET /api/session/restore-state - Restore workflow state',
        'PUT /api/session/step - Update workflow step',
        'DELETE /api/session/clear - Clear entire session',
        'DELETE /api/session/clear/:dataType - Clear specific session data',
        'GET /api/session/info - Get session information',
        'GET /api/session/export - Export session data',
        'POST /api/session/import - Import session data',
        'GET /api/session/stats - Get session statistics'
      ]
    },
    {
      group: 'Legacy LLM Testing',
      endpoints: [
        'POST /llm/test/discovery - Test discovery stage',
        'POST /llm/test/queue-identification - Test queue identification',
        'POST /llm/test/ai-intervention - Test AI intervention',
        'POST /llm/test/impact-mapping - Test impact mapping',
        'POST /llm/execute - Execute full workflow (legacy)'
      ]
    }
  ];

  res.json({
    success: true,
    data: {
      title: 'APEX Backend API Documentation',
      version: '1.0.0',
      description: 'AI-powered customer support analysis and productivity optimization',
      baseUrl: `http://localhost:${config.PORT}`,
      endpoints
    }
  });
});

// Middleware to add request metadata (moved before routes)
app.use((req, res, next) => {
  res.locals.requestId = Math.random().toString(36).substring(7);
  res.locals.startTime = Date.now();
  next();
});

// Response time middleware (moved before routes to prevent header setting after response)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    // Only set header if response hasn't been sent yet
    if (!res.headersSent) {
      res.set('X-Response-Time', `${duration}ms`);
    }
  });
  next();
});

// API routes with rate limiting for LLM endpoints
app.use('/api/config', configRoutes);
app.use('/api/validate', validateRoutes);
app.use('/api', llmLimiter, workflowRoutes); // Apply LLM rate limiting to workflow routes
app.use('/api/prompts', promptRoutes);
app.use('/api/session', sessionRoutes);

// Mount existing LLM API for backward compatibility and testing
// Import the existing LLM server app
try {
  const { app: llmApp } = require('./llm/api/server');
  app.use('/llm', llmLimiter, llmApp); // Apply rate limiting to legacy LLM routes too
} catch (error) {
  console.warn('Could not mount legacy LLM API:', error);
}

// Error handling middleware
app.use(errorHandler);

// 404 handler - must be after all routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method,
    availableEndpoints: [
      'GET /health - Health check',
      'GET /api-docs - API documentation',
      'POST /api/config/llm - Configure LLM provider',
      'POST /api/validate/:provider - Validate API key',
      'POST /api/analyze/company - Analyze company website',
      'POST /api/generate/support-queues - Generate support queues',
      'GET /api/prompts - Get prompts',
      'GET /api/session/info - Get session info'
    ],
    suggestion: 'Visit /api-docs for complete API documentation'
  });
});

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

export { app }; 