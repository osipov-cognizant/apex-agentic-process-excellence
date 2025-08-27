# Contributing to APEX LLM Provider Customer Support AI Analysis Pipeline

## Table of Contents
- [Overview](#overview)
- [Architecture](#architecture)
- [Setup & Installation](#setup--installation)
- [Code Organization](#code-organization)
- [Development Workflow](#development-workflow)
- [API Usage](#api-usage)
- [Testing](#testing)
- [Contributing Guidelines](#contributing-guidelines)
- [Troubleshooting](#troubleshooting)

## Overview

The APEX LLM Provider Customer Support AI Analysis Pipeline is a Node.js/TypeScript component that analyzes company websites to provide AI-powered insights for customer support optimization. It uses Google's Gemini AI (or alternative LLMs) to execute a 4-stage workflow that identifies customer support queues and recommends AI interventions.

### Key Features
- **Website Analysis**: Extracts company information and business model insights
- **Queue Identification**: Identifies 7-10 customer support queues based on business analysis
- **AI Intervention Recommendations**: Suggests 5-15 AI-powered interventions
- **Impact Assessment**: Maps interventions to queues with percentage impact analysis
- **Modular Testing**: Individual stage testing capabilities
- **Type Safety**: Strong TypeScript implementation with Zod validation

## Architecture

### Tech Stack
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API
- **AI/LLM**: Google Gemini (primary), OpenAI (fallback)
- **Workflow**: LangGraph for orchestration
- **Validation**: Zod schemas for type safety
- **Testing**: Jest with custom stage testing framework

### Workflow Stages

```mermaid
graph LR
    A[Website URL] --> B[Discovery Stage]
    B --> C[Queue Identification]
    C --> D[AI Intervention]
    D --> E[Impact Mapping]
    E --> F[Analysis Results]
```

1. **Discovery Stage** (`backend/src/llm/stages/discovery.ts`)
   - Analyzes company website
   - Extracts formal company name and business report
   - Output: Company name, 1000-word business analysis

2. **Queue Identification** (`backend/src/llm/stages/queueIdentification.ts`)
   - Identifies customer support queues based on company analysis
   - Output: 7-10 structured support queues with descriptions

3. **AI Intervention** (`backend/src/llm/stages/aiIntervention.ts`)
   - Generates AI-powered intervention recommendations
   - Output: 5-15 specific AI intervention strategies

4. **Impact Mapping** (`backend/src/llm/stages/impactMapping.ts`)
   - Maps each intervention to affected queues with impact percentages
   - Output: Comprehensive impact assessment matrix

## Setup & Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Google AI API key (required)
- OpenAI API key (optional, fallback)

### Environment Configuration

```bash
# Required - LLM Configuration
GOOGLE_AI_API_KEY=your_google_ai_api_key
GOOGLE_AI_MODEL=gemini-2.5-pro

# Optional - Fallback LLM
OPENAI_API_KEY=your_openai_key
OPENAI_MODEL=gpt-4-turbo

# Optional - LangSmith Tracing
LANGCHAIN_API_KEY=your_langchain_key
LANGCHAIN_TRACING_V2=false
LANGCHAIN_PROJECT=your_customer_support_analysis_project

# Application Configuration
PORT=3000
NODE_ENV=development

# Performance Configuration
MAX_CONCURRENT_REQUESTS=5
REQUEST_TIMEOUT_MS=300000
MAX_URLS_PER_REQUEST=20
URL_ANALYSIS_TIMEOUT=60000

# Optional - Database
DATABASE_URL=your_database_url
REDIS_URL=your_redis_url
```

### Running the Application

```bash
# Development mode with hot reload
npm run dev

# Build and run production
npm run build
npm start

# Type checking
npm run type-check

# Linting
npm run lint
```

## Code Organization

```
backend/src/llm/
├── index.ts                    # Main entry point and server startup
├── api/
│   └── server.ts              # Express server, routes, and middleware
├── config/
│   └── environment.ts         # Environment configuration with Zod validation
├── stages/                    # Individual workflow stages
│   ├── discovery.ts          # Stage 1: Company discovery and analysis
│   ├── queueIdentification.ts # Stage 2: Customer support queue identification
│   ├── aiIntervention.ts     # Stage 3: AI intervention recommendations
│   └── impactMapping.ts      # Stage 4: Intervention impact assessment
├── testing/
│   └── stageTestingFramework.ts # Individual stage testing utilities
├── types/
│   └── workflow.ts           # TypeScript interfaces and Zod schemas
└── workflow/
    └── index.ts              # LangGraph workflow orchestration
```

### Key Components

#### 1. Workflow State Management (`types/workflow.ts`)
- Defines `WorkflowState` interface for stage communication
- Zod schemas for runtime validation
- LangGraph annotations for state management

#### 2. Stage Implementation Pattern
Each stage follows this pattern:
```typescript
export const stageNode = async (state: WorkflowState): Promise<Partial<WorkflowState>> => {
  // 1. Initialize LLM with structured output
  // 2. Create prompt template
  // 3. Execute LLM call
  // 4. Validate output with Zod schema
  // 5. Return updated state
};

export const testStageStage = async (input: InputType): Promise<OutputType> => {
  // Standalone testing function
};
```

#### 3. API Design (`api/server.ts`)
- RESTful endpoints with express-validator
- Structured error handling
- Health checks and API documentation
- Individual stage testing endpoints

## Development Workflow

### Adding a New Stage

1. **Create Stage File** (`stages/newStage.ts`)
```typescript
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { config } from '../config/environment';
import { WorkflowState } from '../types/workflow';

export const newStageNode = async (state: WorkflowState): Promise<Partial<WorkflowState>> => {
  // Implementation
};

export const testNewStage = async (input: any): Promise<any> => {
  // Testing function
};
```

2. **Update Types** (`types/workflow.ts`)
```typescript
// Add output interface
export interface NewStageOutput {
  // Define output structure
}

// Add Zod schema
export const newStageOutputSchema = z.object({
  // Schema definition
});

// Update WorkflowState interface
export interface WorkflowState {
  // Add new stage fields
  newStageComplete?: boolean;
  newStageData?: NewStageOutput;
}
```

3. **Update Workflow** (`workflow/index.ts`)
```typescript
import { newStageNode } from '../stages/newStage';

export const createWorkflow = () => {
  const workflow = new StateGraph(WorkflowStateAnnotation)
    // ... existing nodes
    .addNode("newStage", newStageNode)
    // ... add edges
};
```

4. **Add Testing Support** (`testing/stageTestingFramework.ts`)
```typescript
async testNewStage(input: any): Promise<StageTestResult<NewStageOutput>> {
  // Add testing method
}
```

5. **Add API Endpoint** (`api/server.ts`)
```typescript
app.post('/test/new-stage', 
  [/* validation */],
  async (req: Request, res: Response) => {
    // Add endpoint
  }
);
```

### Modifying Existing Stages

1. **Update the stage implementation** in `stages/`
2. **Update type definitions** if output structure changes
3. **Update Zod schemas** for validation
4. **Test thoroughly** using the testing framework
5. **Update API documentation** if needed

## API Usage

### As a Component

```typescript
import { executeWorkflow } from './llm/workflow';

// Execute full workflow
const result = await executeWorkflow('https://example.com');
console.log(result.impactAssessment);
```

### REST API Endpoints

#### 1. Full Workflow Analysis
```bash
POST /analyze-website
Content-Type: application/json

{
  "websiteUrl": "https://example.com",
  "options": {
    "includeCache": false,
    "timeout": 300000
  }
}
```

#### 2. Individual Stage Testing
```bash
# Test discovery stage
POST /test/discovery
{
  "websiteUrl": "https://example.com"
}

# Test queue identification
POST /test/queue-identification
{
  "companyReport": "Company analysis report..."
}

# Test AI intervention
POST /test/ai-intervention
{
  "companyReport": "Company analysis...",
  "customerSupportQueues": [...]
}

# Test impact mapping
POST /test/impact-mapping
{
  "customerSupportQueues": [...],
  "aiInterventions": [...]
}
```

#### 3. Utility Endpoints
```bash
# Health check
GET /health

# API documentation
GET /api-docs
```

## Testing

### Stage Testing Framework

The framework provides isolated testing for each workflow stage:

```typescript
import { createStageTestingFramework } from './testing/stageTestingFramework';

const framework = createStageTestingFramework({
  apiKey: process.env.GOOGLE_AI_API_KEY,
  timeout: 120000
});

// Test individual stages
const discoveryResult = await framework.testDiscovery('https://example.com');
const queueResult = await framework.testQueueIdentification(companyReport);
```

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Test specific stage via API
curl -X POST http://localhost:3000/test/discovery \
  -H "Content-Type: application/json" \
  -d '{"websiteUrl": "https://example.com"}'
```

### Test Structure

Each test result includes:
- `success`: Boolean indicating success/failure
- `data`: Stage output if successful
- `error`: Error message if failed
- `executionTime`: Processing time in milliseconds
- `metadata`: Additional test information

## Contributing Guidelines

### Code Standards

1. **TypeScript**: Use strict TypeScript with proper typing
2. **Zod Validation**: All inputs/outputs must have Zod schemas
3. **Error Handling**: Comprehensive error handling and logging
4. **Documentation**: JSDoc comments for public APIs
5. **Testing**: Individual stage tests for all new functionality

### Code Review Checklist

- [ ] TypeScript types are properly defined
- [ ] Zod schemas match interfaces
- [ ] Error handling is comprehensive
- [ ] Tests cover new functionality
- [ ] Documentation is updated
- [ ] API endpoints work correctly
- [ ] Performance impact is considered

## Troubleshooting

### Common Issues

1. **Missing API Key**
   ```
   Error: GOOGLE_AI_API_KEY environment variable is required
   ```
   Solution: Set the Google AI API key in your `.env` file

2. **Zod Validation Errors**
   ```
   Error: Invalid output structure from LLM
   ```
   Solution: Check LLM output format and update schemas if needed

3. **Timeout Errors**
   ```
   Error: Request timeout after 300000ms
   ```
   Solution: Increase timeout in configuration or optimize prompts

4. **Rate Limiting**
   ```
   Error: Too many requests
   ```
   Solution: Implement request queuing or increase rate limits

### Performance Optimization

1. **Concurrent Requests**: Configure `MAX_CONCURRENT_REQUESTS`
2. **Timeout Management**: Set appropriate timeouts for each stage
3. **Caching**: Implement Redis caching for repeated analyses
4. **Prompt Optimization**: Refine prompts for faster LLM responses

### Debugging

1. **Enable LangSmith tracing** for detailed workflow visibility
2. **Use stage testing** to isolate issues
3. **Check logs** for detailed error information
4. **Validate environment** configuration

---

For additional support or questions, please check the API documentation at `/api-docs` when running the server or refer to the stage testing endpoints for debugging individual components. 