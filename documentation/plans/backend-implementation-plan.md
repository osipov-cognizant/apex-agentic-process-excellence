# APEX Backend Implementation Plan

## 1. Overview

This implementation plan details how to build the complete APEX backend by extending the existing LLM provider implementation in `backend/src/llm/`. The plan leverages the existing 4-stage workflow (discovery, queue identification, AI intervention, impact mapping) and adds the additional infrastructure required by the technical specification.

### Current State Analysis

**✅ Already Implemented (in `backend/src/llm/`):**
- Complete 4-stage LLM workflow with LangGraph orchestration
- Express.js API server with testing endpoints
- TypeScript + Zod type safety
- Google Gemini and OpenAI provider support
- Structured output validation
- Individual stage testing framework
- Environment configuration management

**🔄 Needs Implementation:**
- Session management with Redis integration
- Complete REST API as per technical specification
- Custom prompt and template variable management
- Caching layer for LLM responses
- Security middleware (CORS, rate limiting, validation)
- Provider configuration endpoints
- Session-based state persistence

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                          APEX Backend                              │
├─────────────────────────────────────────────────────────────────────┤
│                    Express.js Main Server                          │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐    │
│  │   Session       │  │   Cache         │  │   Security      │    │
│  │   Management    │  │   Layer         │  │   Middleware    │    │
│  │   (Redis)       │  │   (Redis)       │  │   (CORS, Rate   │    │
│  └─────────────────┘  └─────────────────┘  │   Limit, etc.)  │    │
│                                             └─────────────────┘    │
├─────────────────────────────────────────────────────────────────────┤
│                        API Routes Layer                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐    │
│  │   Config &      │  │   Workflow      │  │   Session &     │    │
│  │   Validation    │  │   Management    │  │   Template      │    │
│  │   Routes        │  │   Routes        │  │   Routes        │    │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘    │
├─────────────────────────────────────────────────────────────────────┤
│                 Existing LLM Provider (Reused)                     │
│  ┌─────────────────────────────────────────────────────────────────┤
│  │              backend/src/llm/ (Existing)                       │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐            │
│  │  │  Workflow   │  │   Stages    │  │   Types     │            │
│  │  │  Engine     │  │   (4-stage  │  │   & Schemas │            │
│  │  │ (LangGraph) │  │   pipeline) │  │   (Zod)     │            │
│  │  └─────────────┘  └─────────────┘  └─────────────┘            │
│  └─────────────────────────────────────────────────────────────────┘
└─────────────────────────────────────────────────────────────────────┘
```

## 3. Implementation Phases

### Phase 1: Infrastructure Setup (Week 1)

#### 3.1 Project Structure Reorganization

**New Directory Structure:**
```
backend/src/
├── index.ts                    # Main application entry point
├── server.ts                   # Express server setup with all middleware
├── config/
│   ├── database.ts            # Redis configuration
│   ├── security.ts            # Security middleware config
│   └── cache.ts               # Cache configuration
├── middleware/
│   ├── session.ts             # Session management middleware
│   ├── auth.ts                # Authentication/validation middleware
│   ├── cache.ts               # Caching middleware
│   └── errorHandler.ts        # Error handling middleware
├── types/
│   ├── session.ts             # Session type definitions
│   ├── api.ts                 # API request/response types
│   └── config.ts              # Configuration types
├── services/
│   ├── sessionService.ts      # Session management service
│   ├── cacheService.ts        # Cache management service
│   ├── promptService.ts       # Prompt template service
│   └── llmProviderService.ts  # LLM provider abstraction
├── routes/
│   ├── config.ts              # Configuration endpoints
│   ├── workflow.ts            # Workflow endpoints
│   ├── session.ts             # Session management endpoints
│   └── prompts.ts             # Prompt management endpoints
├── utils/
│   ├── validation.ts          # Input validation utilities
│   ├── templates.ts           # Template processing utilities
│   └── softmax.ts             # Productivity calculation utilities
└── llm/                       # Existing LLM provider (unchanged)
    └── ... (existing structure)
```

#### 3.2 Dependencies and Environment

**Additional Dependencies:**
```json
{
  "dependencies": {
    "express-session": "^1.18.0",
    "connect-redis": "^7.1.1",
    "redis": "^4.6.13",
    "express-rate-limit": "^7.1.5",
    "helmet": "^7.1.0",
    "compression": "^1.7.4",
    "morgan": "^1.10.0",
    "cookie-parser": "^1.4.6",
    "express-validator": "^7.0.1"
  },
  "devDependencies": {
    "@types/express-session": "^1.18.0",
    "@types/connect-redis": "^0.0.23",
    "@types/compression": "^1.7.5",
    "@types/morgan": "^1.9.9",
    "@types/cookie-parser": "^1.4.7"
  }
}
```

**Environment Variables (.env):**
```bash
# Server Configuration
PORT=3001
NODE_ENV=development
SESSION_SECRET=your-super-secret-session-key

# Redis Configuration
REDIS_URL=redis://localhost:6379
REDIS_SESSION_PREFIX=apex:session:
REDIS_CACHE_PREFIX=apex:cache:

# LLM Configuration (inherited from existing)
GOOGLE_AI_API_KEY=your-google-ai-api-key
GOOGLE_AI_MODEL=gemini-2.5-pro
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-4o
DEFAULT_LLM_PROVIDER=gemini

# Cache Configuration
LLM_CACHE_TTL=3600
LLM_CACHE_MAX_SIZE=100
CACHE_CLEANUP_INTERVAL=600

# Security Configuration
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Phase 2: Core Infrastructure (Week 1-2)

#### 3.3 Session Management Implementation

**File: `src/config/database.ts`**
```typescript
import Redis from 'redis';
import { config } from './environment';

export const createRedisClient = () => {
  const client = Redis.createClient({
    url: config.REDIS_URL,
    retryDelayOnFailover: 100,
    enableOfflineQueue: false
  });

  client.on('error', (err) => {
    console.error('Redis Client Error:', err);
  });

  client.on('connect', () => {
    console.log('Connected to Redis');
  });

  return client;
};
```

**File: `src/types/session.ts`**
```typescript
import { z } from 'zod';

// LLM Configuration Schema
export const llmConfigSchema = z.object({
  provider: z.enum(['openai', 'gemini']),
  modelId: z.string(),
  apiKey: z.string()
});

// Workflow State Schema
export const workflowStateSchema = z.object({
  currentStep: z.enum(['scope', 'support-queues', 'impact-rationale', 'productivity']),
  stepData: z.record(z.any()),
  lastModified: z.string()
});

// Session Data Schema (matches technical specification)
export const sessionDataSchema = z.object({
  llmConfig: llmConfigSchema.optional(),
  workflowState: workflowStateSchema.optional(),
  customPrompts: z.record(z.string()).optional(),
  customTemplateVariables: z.record(z.string()).optional(),
  companyAnalysis: z.any().optional(),
  supportQueues: z.array(z.any()).optional(),
  aiInitiatives: z.array(z.any()).optional(),
  relevanceMatrix: z.array(z.any()).optional(),
  impactAssessments: z.array(z.any()).optional()
});

export type LLMConfig = z.infer<typeof llmConfigSchema>;
export type WorkflowState = z.infer<typeof workflowStateSchema>;
export type SessionData = z.infer<typeof sessionDataSchema>;
```

**File: `src/middleware/session.ts`**
```typescript
import session from 'express-session';
import RedisStore from 'connect-redis';
import { createRedisClient } from '../config/database';

const redisClient = createRedisClient();

export const sessionMiddleware = session({
  store: new RedisStore({ client: redisClient }),
  name: 'apex.sid',
  secret: process.env.SESSION_SECRET!,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 1 * 60 * 60 * 1000, // 1 hour
    sameSite: 'lax'
  }
});
```

#### 3.4 Caching Layer Implementation

**File: `src/services/cacheService.ts`**
```typescript
import { createRedisClient } from '../config/database';
import { createHash } from 'crypto';

export class CacheService {
  private redis;
  private prefix = 'apex:cache:';
  private defaultTTL = 3600; // 1 hour

  constructor() {
    this.redis = createRedisClient();
  }

  // Generate cache key from LLM request parameters
  private generateCacheKey(provider: string, model: string, prompt: string): string {
    const hash = createHash('sha256')
      .update(`${provider}:${model}:${prompt}`)
      .digest('hex');
    return `${this.prefix}llm:${hash}`;
  }

  // Cache LLM responses
  async cacheResponse(provider: string, model: string, prompt: string, response: any): Promise<void> {
    const key = this.generateCacheKey(provider, model, prompt);
    await this.redis.setEx(key, this.defaultTTL, JSON.stringify({
      response,
      timestamp: Date.now(),
      provider,
      model
    }));
  }

  // Retrieve cached LLM responses
  async getCachedResponse(provider: string, model: string, prompt: string): Promise<any | null> {
    const key = this.generateCacheKey(provider, model, prompt);
    const cached = await this.redis.get(key);
    
    if (cached) {
      const data = JSON.parse(cached);
      return data.response;
    }
    
    return null;
  }

  // Clear all cache
  async clearCache(): Promise<void> {
    const keys = await this.redis.keys(`${this.prefix}*`);
    if (keys.length > 0) {
      await this.redis.del(keys);
    }
  }
}
```

### Phase 3: API Implementation (Week 2-3)

#### 3.5 LLM Provider Service Integration

**File: `src/services/llmProviderService.ts`**
```typescript
import { executeWorkflow } from '../llm/workflow';
import { createStageTestingFramework } from '../llm/testing/stageTestingFramework';
import { CacheService } from './cacheService';
import { LLMConfig } from '../types/session';

export class LLMProviderService {
  private cacheService: CacheService;
  private stageTestingFramework: any;

  constructor() {
    this.cacheService = new CacheService();
  }

  // Initialize with session LLM config
  initializeWithConfig(config: LLMConfig) {
    this.stageTestingFramework = createStageTestingFramework({
      apiKey: config.apiKey,
      provider: config.provider,
      model: config.modelId,
      timeout: 120000
    });
  }

  // Execute full workflow with caching
  async executeWorkflow(websiteUrl: string, config?: LLMConfig): Promise<any> {
    const cacheKey = `workflow:${websiteUrl}`;
    
    // Check cache first
    const cached = await this.cacheService.getCachedResponse('workflow', 'full', cacheKey);
    if (cached) {
      return cached;
    }

    // Execute workflow using existing implementation
    const result = await executeWorkflow(websiteUrl);
    
    // Cache result
    await this.cacheService.cacheResponse('workflow', 'full', cacheKey, result);
    
    return result;
  }

  // Individual stage execution
  async executeStage(stage: string, input: any, config?: LLMConfig): Promise<any> {
    if (!this.stageTestingFramework) {
      throw new Error('LLM provider not configured');
    }

    switch (stage) {
      case 'discovery':
        return await this.stageTestingFramework.testDiscovery(input.websiteUrl);
      case 'queue-identification':
        return await this.stageTestingFramework.testQueueIdentification(input.companyReport);
      case 'ai-intervention':
        return await this.stageTestingFramework.testAIIntervention(input.companyName, input.customerSupportQueues);
      case 'impact-mapping':
        return await this.stageTestingFramework.testImpactMapping(input.companyName, input.aiInterventions, input.customerSupportQueues);
      default:
        throw new Error(`Unknown stage: ${stage}`);
    }
  }
}
```

#### 3.6 API Routes Implementation

**File: `src/routes/config.ts`**
```typescript
import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { LLMProviderService } from '../services/llmProviderService';
import { llmConfigSchema } from '../types/session';

const router = Router();
const llmService = new LLMProviderService();

// Configure LLM provider
router.post('/llm', [
  body('provider').isIn(['openai', 'gemini']),
  body('modelId').isString().isLength({ min: 1 }),
  body('apiKey').isString().isLength({ min: 10 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const config = llmConfigSchema.parse(req.body);
    
    // Store in session
    req.session.llmConfig = config;
    
    // Initialize LLM service
    llmService.initializeWithConfig(config);
    
    res.json({ success: true, config: { provider: config.provider, modelId: config.modelId } });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Get current LLM configuration
router.get('/llm', (req, res) => {
  const config = req.session.llmConfig;
  if (!config) {
    return res.status(404).json({ error: 'No LLM configuration found' });
  }
  
  res.json({ 
    provider: config.provider, 
    modelId: config.modelId 
    // Don't return API key for security
  });
});

// Validate API key
router.post('/validate/:provider', [
  body('apiKey').isString().isLength({ min: 10 }),
  body('modelId').optional().isString()
], async (req, res) => {
  const { provider } = req.params;
  const { apiKey, modelId } = req.body;

  try {
    // Create temporary testing framework to validate
    const testFramework = createStageTestingFramework({
      apiKey,
      provider: provider as 'openai' | 'gemini',
      model: modelId,
      timeout: 10000
    });

    // Simple validation test
    const result = await testFramework.testDiscovery('https://example.com');
    
    res.json({ valid: result.success, message: 'API key validated successfully' });
  } catch (error: any) {
    res.status(400).json({ valid: false, message: error.message });
  }
});

export default router;
```

**File: `src/routes/workflow.ts`**
```typescript
import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { LLMProviderService } from '../services/llmProviderService';
import { calculateProductivityMatrix } from '../utils/softmax';

const router = Router();
const llmService = new LLMProviderService();

// Company analysis endpoint
router.post('/analyze/company', [
  body('websiteUrl').isURL()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { websiteUrl } = req.body;
    
    // Execute discovery stage
    const result = await llmService.executeStage('discovery', { websiteUrl }, req.session.llmConfig);
    
    // Store in session
    req.session.companyAnalysis = result.data;
    
    res.json({ success: true, data: result.data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Generate support queues
router.post('/generate/support-queues', [
  body('companyReport').isString().isLength({ min: 100 })
], async (req, res) => {
  try {
    const result = await llmService.executeStage('queue-identification', req.body, req.session.llmConfig);
    
    // Store in session
    req.session.supportQueues = result.data.customerSupportQueues;
    
    res.json({ success: true, data: result.data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Generate AI interventions
router.post('/generate/ai-interventions', [
  body('companyName').isString(),
  body('customerSupportQueues').isArray()
], async (req, res) => {
  try {
    const result = await llmService.executeStage('ai-intervention', req.body, req.session.llmConfig);
    
    // Store in session
    req.session.aiInitiatives = result.data.aiInterventions;
    
    res.json({ success: true, data: result.data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Calculate impact rationale
router.post('/calculate/impact-rationale', [
  body('companyName').isString(),
  body('aiInterventions').isArray(),
  body('customerSupportQueues').isArray()
], async (req, res) => {
  try {
    const result = await llmService.executeStage('impact-mapping', req.body, req.session.llmConfig);
    
    // Store in session
    req.session.impactAssessments = result.data.impactAssessment;
    
    res.json({ success: true, data: result.data });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Calculate productivity matrix
router.post('/calculate/productivity', [
  body('impactAssessments').isArray(),
  body('categoryMappings').isObject()
], async (req, res) => {
  try {
    const { impactAssessments, categoryMappings } = req.body;
    
    // Calculate using softmax and productivity gains
    const productivityMatrix = calculateProductivityMatrix(impactAssessments, categoryMappings);
    
    res.json({ success: true, data: productivityMatrix });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
```

### Phase 4: Advanced Features (Week 3-4)

#### 3.7 Prompt and Template Management

**File: `src/services/promptService.ts`**
```typescript
import { readFile } from 'fs/promises';
import { join } from 'path';

export class PromptService {
  private defaultPrompts: Record<string, string> = {};
  private defaultVariables: Record<string, string> = {
    current_datetime: () => new Date().toISOString(),
    current_date: () => new Date().toLocaleDateString(),
    current_time: () => new Date().toLocaleTimeString(),
    session_id: () => 'session-' + Date.now(),
    user_agent: () => 'APEX-Backend/1.0'
  };

  async loadDefaultPrompts() {
    // Load default prompts from the existing LLM stages
    this.defaultPrompts = {
      companyAnalysis: await this.extractPromptFromStage('discovery'),
      supportQueues: await this.extractPromptFromStage('queueIdentification'),
      aiInterventions: await this.extractPromptFromStage('aiIntervention'),
      impactAssessment: await this.extractPromptFromStage('impactMapping')
    };
  }

  private async extractPromptFromStage(stageName: string): Promise<string> {
    // Read and extract prompts from existing stage files
    const stagePath = join(__dirname, `../llm/stages/${stageName}.ts`);
    const content = await readFile(stagePath, 'utf-8');
    
    // Extract prompt template from ChatPromptTemplate.fromTemplate()
    const match = content.match(/ChatPromptTemplate\.fromTemplate\(`([\s\S]*?)`\)/);
    return match ? match[1] : '';
  }

  processTemplate(template: string, variables: Record<string, string>, sessionVariables?: Record<string, string>): string {
    let processed = template;
    
    // Process default variables
    Object.entries(this.defaultVariables).forEach(([key, valueFunc]) => {
      const placeholder = `{{${key}}}`;
      const value = typeof valueFunc === 'function' ? valueFunc() : valueFunc;
      processed = processed.replace(new RegExp(placeholder, 'g'), value);
    });
    
    // Process session custom variables
    if (sessionVariables) {
      Object.entries(sessionVariables).forEach(([key, value]) => {
        const placeholder = `{{${key}}}`;
        processed = processed.replace(new RegExp(placeholder, 'g'), value);
      });
    }
    
    // Process provided variables
    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      processed = processed.replace(new RegExp(placeholder, 'g'), value);
    });
    
    return processed;
  }

  getDefaultPrompts(): Record<string, string> {
    return { ...this.defaultPrompts };
  }

  getDefaultVariables(): Record<string, string> {
    const resolved: Record<string, string> = {};
    Object.entries(this.defaultVariables).forEach(([key, valueFunc]) => {
      resolved[key] = typeof valueFunc === 'function' ? valueFunc() : valueFunc;
    });
    return resolved;
  }
}
```

**File: `src/routes/prompts.ts`**
```typescript
import { Router } from 'express';
import { body } from 'express-validator';
import { PromptService } from '../services/promptService';

const router = Router();
const promptService = new PromptService();

// Get all prompts (default + custom)
router.get('/', async (req, res) => {
  try {
    const defaultPrompts = promptService.getDefaultPrompts();
    const customPrompts = req.session.customPrompts || {};
    
    res.json({
      defaultPrompts,
      customPrompts,
      activePrompts: { ...defaultPrompts, ...customPrompts }
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Save custom prompts
router.post('/', [
  body('prompts').isObject()
], async (req, res) => {
  try {
    const { prompts } = req.body;
    
    // Validate prompt categories
    const validCategories = ['companyAnalysis', 'supportQueues', 'aiInterventions', 'impactAssessment'];
    const invalidCategories = Object.keys(prompts).filter(cat => !validCategories.includes(cat));
    
    if (invalidCategories.length > 0) {
      return res.status(400).json({ 
        error: `Invalid prompt categories: ${invalidCategories.join(', ')}` 
      });
    }
    
    // Save to session
    req.session.customPrompts = { ...req.session.customPrompts, ...prompts };
    
    res.json({ success: true, savedPrompts: Object.keys(prompts) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Reset prompts to default
router.delete('/', (req, res) => {
  req.session.customPrompts = {};
  res.json({ success: true, message: 'Prompts reset to default' });
});

// Get template variables
router.get('/template-variables', (req, res) => {
  const defaultVariables = promptService.getDefaultVariables();
  const customVariables = req.session.customTemplateVariables || {};
  
  res.json({
    defaultVariables,
    customVariables,
    allVariables: { ...defaultVariables, ...customVariables }
  });
});

// Save custom template variables
router.post('/template-variables', [
  body('variables').isObject()
], (req, res) => {
  try {
    const { variables } = req.body;
    
    // Validate variable names (alphanumeric + underscore)
    const invalidNames = Object.keys(variables).filter(name => !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name));
    if (invalidNames.length > 0) {
      return res.status(400).json({
        error: `Invalid variable names: ${invalidNames.join(', ')}. Use alphanumeric and underscore only.`
      });
    }
    
    // Save to session
    req.session.customTemplateVariables = { ...req.session.customTemplateVariables, ...variables };
    
    res.json({ success: true, savedVariables: Object.keys(variables) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
```

#### 3.8 Session Management Routes

**File: `src/routes/session.ts`**
```typescript
import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { workflowStateSchema } from '../types/session';

const router = Router();

// Save workflow state
router.post('/save-state', [
  body('workflowState').isObject()
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const workflowState = workflowStateSchema.parse(req.body.workflowState);
    req.session.workflowState = workflowState;
    
    res.json({ success: true, savedAt: new Date().toISOString() });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Restore workflow state
router.get('/restore-state', (req, res) => {
  const workflowState = req.session.workflowState;
  
  if (!workflowState) {
    return res.status(404).json({ error: 'No workflow state found in session' });
  }
  
  res.json({ workflowState });
});

// Clear session
router.delete('/clear', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to clear session' });
    }
    
    res.json({ success: true, message: 'Session cleared' });
  });
});

// Get session info
router.get('/info', (req, res) => {
  const sessionData = {
    sessionId: req.sessionID,
    hasLLMConfig: !!req.session.llmConfig,
    hasWorkflowState: !!req.session.workflowState,
    hasCustomPrompts: !!req.session.customPrompts,
    hasCustomVariables: !!req.session.customTemplateVariables,
    lastActivity: new Date().toISOString()
  };
  
  res.json(sessionData);
});

export default router;
```

### Phase 5: Main Server Integration (Week 4)

#### 3.9 Main Server Setup

**File: `src/server.ts`**
```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import { sessionMiddleware } from './middleware/session';
import { errorHandler } from './middleware/errorHandler';

// Route imports
import configRoutes from './routes/config';
import workflowRoutes from './routes/workflow';
import promptRoutes from './routes/prompts';
import sessionRoutes from './routes/session';

const app = express();

// Security middleware
app.use(helmet());
app.use(compression());

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS!) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS!) || 100,
  message: 'Too many requests from this IP, please try again later'
});
app.use(limiter);

// Request logging
app.use(morgan('combined'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Session management
app.use(sessionMiddleware);

// Health check (before routes)
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    service: 'APEX Backend'
  });
});

// API routes
app.use('/api/config', configRoutes);
app.use('/api', workflowRoutes);
app.use('/api/prompts', promptRoutes);
app.use('/api/session', sessionRoutes);

// Mount existing LLM API for backward compatibility and testing
import { app as llmApp } from './llm/api/server';
app.use('/llm', llmApp);

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    availableEndpoints: [
      'GET /health',
      'POST /api/config/llm',
      'GET /api/config/llm',
      'POST /api/validate/:provider',
      'POST /api/analyze/company',
      'POST /api/generate/support-queues',
      'POST /api/generate/ai-interventions',
      'POST /api/calculate/impact-rationale',
      'POST /api/calculate/productivity',
      'GET /api/prompts',
      'POST /api/prompts',
      'POST /api/session/save-state',
      'GET /api/session/restore-state'
    ]
  });
});

export { app };
```

**File: `src/index.ts`**
```typescript
import { config } from './llm/config/environment';
import { app } from './server';
import { PromptService } from './services/promptService';

const PORT = parseInt(config.PORT) || 3001;

const startServer = async () => {
  try {
    // Validate environment
    if (!config.GOOGLE_AI_API_KEY) {
      throw new Error('GOOGLE_AI_API_KEY environment variable is required');
    }

    // Initialize services
    const promptService = new PromptService();
    await promptService.loadDefaultPrompts();

    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 APEX Backend Server started`);
      console.log(`📡 Server running on port ${PORT}`);
      console.log(`🌐 Health Check: http://localhost:${PORT}/health`);
      console.log(`🔧 Environment: ${config.NODE_ENV}`);
      console.log(`🤖 Default LLM: ${config.GOOGLE_AI_MODEL}`);
      console.log(`📚 API Base: http://localhost:${PORT}/api`);
      console.log(`🧪 LLM Testing: http://localhost:${PORT}/llm`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      console.log('SIGTERM received, shutting down gracefully');
      process.exit(0);
    });

    process.on('SIGINT', () => {
      console.log('SIGINT received, shutting down gracefully');
      process.exit(0);
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
```

#### 3.10 Utility Functions

**File: `src/utils/softmax.ts`**
```typescript
// Productivity calculation utilities as per technical specification

export interface ProductivityGainMapping {
  'Copilot Agent': number;      // 10%
  'Autonomous Agent': number;   // 40%
  'Robotic Process Automation': number; // 20%
}

export const defaultProductivityGains: ProductivityGainMapping = {
  'Copilot Agent': 0.10,
  'Autonomous Agent': 0.40,
  'Robotic Process Automation': 0.20
};

// Apply softmax to impact percentages so each intervention sums to 100%
export function applySoftmax(impactPercentages: number[]): number[] {
  const max = Math.max(...impactPercentages);
  const exponents = impactPercentages.map(x => Math.exp(x - max));
  const sum = exponents.reduce((a, b) => a + b, 0);
  return exponents.map(exp => exp / sum);
}

// Calculate final productivity matrix
export function calculateProductivityMatrix(
  impactAssessments: any[],
  categoryMappings: Record<string, string>,
  customGains?: Partial<ProductivityGainMapping>
): any[] {
  const gains = { ...defaultProductivityGains, ...customGains };
  
  return impactAssessments.map(assessment => {
    const category = categoryMappings[assessment.intervention];
    const productivityGain = gains[category as keyof ProductivityGainMapping] || 0;
    
    // Extract impact percentages and apply softmax
    const rawImpacts = assessment.impactOnQueues.map((queue: any) => queue.impactPercentage);
    const normalizedImpacts = applySoftmax(rawImpacts);
    
    // Calculate final productivity impacts
    const productivityImpacts = normalizedImpacts.map(impact => impact * productivityGain);
    
    return {
      intervention: assessment.intervention,
      category,
      productivityGain,
      impactOnQueues: assessment.impactOnQueues.map((queue: any, index: number) => ({
        queue: queue.queue,
        originalImpact: queue.impactPercentage,
        normalizedImpact: normalizedImpacts[index] * 100,
        productivityImpact: productivityImpacts[index] * 100
      }))
    };
  });
}
```

## 4. Integration Strategy

### 4.1 Reusing Existing LLM Provider

**Key Integration Points:**
1. **Import existing workflow**: Use `executeWorkflow` from `../llm/workflow`
2. **Stage testing framework**: Integrate `createStageTestingFramework` for individual stage execution
3. **Type safety**: Reuse existing Zod schemas and TypeScript types
4. **Configuration**: Extend existing environment configuration

**Benefits of Reuse:**
- Proven 4-stage workflow implementation
- Comprehensive testing framework already built
- Strong type safety with Zod validation
- LangGraph orchestration for complex workflows
- Support for multiple LLM providers

### 4.2 API Compatibility

**Backward Compatibility:**
- Maintain existing `/llm/*` endpoints for testing and development
- New `/api/*` endpoints follow technical specification exactly
- Session-based state management overlays existing stateless LLM calls

**Forward Compatibility:**
- Modular architecture allows easy addition of new stages
- Provider abstraction supports future LLM providers
- Template system allows prompt customization without code changes

## 5. Testing Strategy

### 5.1 Testing Layers

**Unit Tests:**
- Session management functions
- Cache service operations
- Template processing
- Utility functions (softmax calculations)

**Integration Tests:**
- API endpoint functionality
- Session persistence
- LLM provider integration
- Cache performance

**End-to-End Tests:**
- Complete workflow execution
- Multi-session scenarios
- Error handling and recovery

### 5.2 Test Implementation

**File: `src/__tests__/integration/api.test.ts`**
```typescript
import request from 'supertest';
import { app } from '../../server';

describe('APEX API Integration', () => {
  describe('Configuration Endpoints', () => {
    test('POST /api/config/llm should configure LLM provider', async () => {
      const response = await request(app)
        .post('/api/config/llm')
        .send({
          provider: 'gemini',
          modelId: 'gemini-2.5-pro',
          apiKey: 'test-api-key'
        });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Workflow Endpoints', () => {
    test('POST /api/analyze/company should analyze company website', async () => {
      // Setup session with LLM config first
      const agent = request.agent(app);
      
      await agent
        .post('/api/config/llm')
        .send({
          provider: 'gemini',
          modelId: 'gemini-2.5-pro',
          apiKey: process.env.GOOGLE_AI_API_KEY
        });

      const response = await agent
        .post('/api/analyze/company')
        .send({ websiteUrl: 'https://example.com' });
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });
});
```

## 6. Deployment and Operations

### 6.1 Production Readiness

**Environment Setup:**
```bash
# Production environment variables
NODE_ENV=production
PORT=3001
SESSION_SECRET=your-production-session-secret
REDIS_URL=redis://your-redis-host:6379
CORS_ORIGIN=https://your-frontend-domain.com
```

**Docker Configuration:**
```dockerfile
FROM node:20-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY dist/ ./dist/
EXPOSE 3001

CMD ["node", "dist/index.js"]
```

### 6.2 Monitoring and Observability

**Health Checks:**
- `/health` endpoint for load balancer health checks
- Redis connectivity monitoring
- LLM provider availability checks

**Logging:**
- Structured JSON logging for production
- Request/response logging with sanitized data
- Error tracking with stack traces

**Metrics:**
- Request latency and throughput
- Cache hit rates
- Session creation/expiration rates
- LLM provider response times

## 7. Security Considerations

### 7.1 Data Protection

**API Keys:**
- Never logged or persisted on server
- Stored only in session memory
- Transmitted over HTTPS only

**Session Security:**
- HTTPOnly cookies
- Secure flags in production
- Session rotation on provider changes

**Input Validation:**
- All inputs validated with express-validator
- URL validation for website analysis
- Sanitization of user-provided prompts

### 7.2 Rate Limiting and DoS Protection

**Request Limits:**
- Global rate limiting: 100 requests per 15 minutes
- LLM endpoint rate limiting: 10 requests per minute
- Session-based tracking to prevent abuse

## 8. Success Metrics

### 8.1 Implementation Success Criteria

**Week 1-2 (Infrastructure):**
- ✅ Redis integration working
- ✅ Session management functional
- ✅ Basic API endpoints responding
- ✅ LLM provider integration complete

**Week 3-4 (Features):**
- ✅ All API endpoints per specification
- ✅ Prompt and template management working
- ✅ Caching layer operational
- ✅ Error handling comprehensive

**Week 4+ (Polish):**
- ✅ 95%+ test coverage
- ✅ Sub-200ms cache response times
- ✅ Production deployment ready
- ✅ Documentation complete

### 8.2 Performance Targets

- **API Response Time**: < 200ms for cached responses
- **LLM Response Time**: < 30 seconds for complex analysis
- **Session Persistence**: 99.9% reliability
- **Cache Hit Rate**: > 60% for repeated requests

This implementation plan provides a comprehensive roadmap for building the complete APEX backend while maximally reusing the existing, well-tested LLM provider implementation. The modular architecture ensures maintainability and allows for incremental development and testing. 