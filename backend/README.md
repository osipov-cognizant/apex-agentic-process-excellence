# APEX Backend

**AI-Powered Customer Support Analysis and Productivity Optimization Platform**

The APEX Backend is a comprehensive TypeScript/Node.js application that analyzes customer support operations and provides AI-driven insights for productivity optimization. It combines advanced LLM analysis with session management, caching, and a complete REST API.

## 🚀 Features

### Core Functionality
- **4-Stage LLM Analysis Pipeline**: Discovery → Queue Identification → AI Intervention → Impact Mapping
- **Session-Based Workflow Management**: Persistent state across user sessions
- **Custom Prompt Management**: Customize AI prompts and template variables
- **Productivity Matrix Calculations**: Softmax-based ROI calculations
- **Multi-LLM Support**: Google Gemini and OpenAI GPT models

### Infrastructure
- **Redis Integration**: Session storage and response caching
- **Rate Limiting**: Configurable request throttling
- **Security Middleware**: CORS, helmet, compression
- **Comprehensive Logging**: Request/response logging with Morgan
- **Error Handling**: Structured error responses and async error catching

### API Features
- **RESTful API**: Complete CRUD operations for all resources
- **Input Validation**: Zod schema validation for all requests
- **Session Export/Import**: Backup and restore workflow sessions
- **Cache Management**: Performance optimization with Redis caching
- **Health Monitoring**: Detailed health checks and statistics

## 📋 Prerequisites

- **Node.js** >= 18.0.0
- **Redis** >= 6.0.0
- **LLM API Keys**: Google AI (Gemini) or OpenAI (GPT)

## 🛠️ Installation

1. **Clone and install dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start Redis:**
   ```bash
   # Linux/Docker
   docker run -d -p 6379:6379 docker.io/library/redis
   ```

4. **Run the server:**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm run build
   npm start
   ```

## ⚙️ Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3001` |
| `NODE_ENV` | Environment mode | `development` |
| `SESSION_SECRET` | Session encryption key | *(required)* |
| `REDIS_URL` | Redis connection URL | `redis://localhost:6379` |
| `GOOGLE_AI_API_KEY` | Google AI API key | *(required)* |
| `OPENAI_API_KEY` | OpenAI API key | *(optional)* |
| `CORS_ORIGIN` | Allowed CORS origins | `http://localhost:3000` |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |

### Redis Configuration

The backend requires Redis for:
- **Session Storage**: User sessions with workflow state
- **Response Caching**: LLM response caching for performance
- **Rate Limiting**: Request throttling state

## 📚 API Documentation

### Quick Start API Usage

The following examples show a complete workflow from configuration to support queue generation. 

**Note:** `-b session -c session` saves the server-side cookies to a file named `session` in your working directory, maintaining session state across requests.

1. **Configure LLM Provider:**
   ```bash
   GOOGLE_AI_API_KEY='<REPLACE_WITH_KEY>' curl -b session -c session -X POST http://localhost:3001/api/config/llm \
     -H "Content-Type: application/json" \
     -d '{
       "provider": "gemini",
       "modelId": "gemini-2.5-pro",
       "apiKey": "$GOOGLE_AI_API_KEY"
     }'
   ```

2. **Analyze Company:**
   ```bash
   curl -b session -c session -X POST http://localhost:3001/api/analyze/company \
     -H "Content-Type: application/json" \
     -d '{"websiteUrl": "https://example.com"}'
   ```

   **Alternative - Save the output to a file:**
   ```bash
   curl -b session -c session -X POST http://localhost:3001/api/analyze/company \
     -H "Content-Type: application/json" \
     -d '{"websiteUrl": "https://example.com"}' > company_analysis.json
   ```

3. **Generate Support Queues:**
   
   Use the company analysis from step 2 to generate customer support queues.

   Assuming that you saved the output of the previous step to a file named `company_analysis.json`:

   ```bash
   cat company_analysis.json | jq -r '.data.companyReport' | jq -Rs '{companyReport: .}' | \
   curl -b session -c session -X POST http://localhost:3001/api/generate/support-queues \
     -H "Content-Type: application/json" \
     -d @- \
   > support_queues.json

   cat support_queues.json
    ```

4. **Generate AI Interventions:**

   Use the company name and support queues from previous steps to generate AI intervention recommendations.

   Assuming you have both `company_analysis.json` and `support_queues.json` from previous steps:

   ```bash
   jq -n --slurpfile company company_analysis.json --slurpfile queues support_queues.json \
     '{companyName: $company[0].data.formalCompany.name, customerSupportQueues: $queues[0].data.customerSupportQueues}' | \
   curl -b session -c session -X POST http://localhost:3001/api/generate/ai-interventions \
     -H "Content-Type: application/json" \
     -d @- \
   > ai_interventions.json

   cat ai_interventions.json
   ```

5. **Calculate Impact Rationale:**

   Use the company name, AI interventions, and support queues from previous steps to calculate impact assessments.

   Assuming you have `company_analysis.json`, `support_queues.json`, and `ai_interventions.json` from previous steps:

   ```bash
   jq -n \
      --slurpfile company company_analysis.json \
      --slurpfile queues support_queues.json \
      --slurpfile interventions ai_interventions.json \
     '{companyName: $company[0].data.formalCompany.name, aiInterventions: $interventions[0].data.aiInterventions, customerSupportQueues: $queues[0].data.customerSupportQueues}' | \
   curl -b session -c session -X POST http://localhost:3001/api/calculate/impact-rationale \
     -H "Content-Type: application/json" \
     -d @- \
   > impact_rationale.json

   cat impact_rationale.json
   ```

6. **Calculate Productivity Matrix:**

   Use the impact assessments from step 5 to calculate the final productivity matrix with productivity gains.

   Assuming you have `impact_rationale.json` from the previous step:

   ```bash
   jq -n --slurpfile impact impact_rationale.json \
     '{impactAssessments: $impact[0].data.impactAssessment, categoryMappings: {"AI-Powered Response Generation": "Copilot Agent", "Intelligent Ticket Routing": "Autonomous Agent", "Automated Response Suggestions": "Copilot Agent", "Sentiment Analysis Integration": "Autonomous Agent", "Self-Service Knowledge Base": "Robotic Process Automation"}}' | \
   curl -b session -c session -X POST http://localhost:3001/api/calculate/productivity \
     -H "Content-Type: application/json" \
     -d @- \
   > productivity_matrix.json

   cat productivity_matrix.json
   ```

   **Get Session Info:**
   ```bash
   curl -b session -c session http://localhost:3001/api/session/info
   ```

   **View Current Workflow Data:**
   ```bash
   curl -b session -c session http://localhost:3001/api/current
   ```

### API Endpoints

#### Configuration
- `POST /api/config/llm` - Configure LLM provider
- `GET /api/config/llm` - Get current configuration
- `POST /api/config/validate/:provider` - Validate API key

#### Workflow
- `POST /api/analyze/company` - Analyze company website
- `POST /api/generate/support-queues` - Generate support queues
- `POST /api/generate/ai-interventions` - Generate AI interventions
- `POST /api/calculate/impact-rationale` - Calculate impact assessment
- `POST /api/calculate/productivity` - Calculate productivity matrix
- `POST /api/execute/full-workflow` - Execute complete workflow

#### Prompts & Templates
- `GET /api/prompts` - Get all prompts
- `POST /api/prompts` - Save custom prompts
- `GET /api/prompts/template/variables` - Get template variables
- `POST /api/prompts/test` - Test prompt template

#### Session Management
- `GET /api/session/info` - Get session information
- `POST /api/session/save-state` - Save workflow state
- `GET /api/session/export` - Export session data
- `DELETE /api/session/clear` - Clear session

### Complete API Documentation
Visit `http://localhost:3001/api-docs` when the server is running for complete API documentation.

## 🏗️ Architecture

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

## 🧪 Testing

### Development Testing
```bash
# Run TypeScript compiler
npm run type-check

# Run linting
npm run lint

# Run tests
npm test
```

### API Testing
```bash
# Health check
curl http://localhost:3001/health

# Get API documentation
curl http://localhost:3001/api-docs
```

## 🔧 Development

### Project Structure
```
backend/src/
├── index.ts                    # Main application entry point
├── server.ts                   # Express server setup
├── config/
│   └── database.ts            # Redis configuration
├── middleware/
│   ├── session.ts             # Session management
│   └── errorHandler.ts        # Error handling
├── types/
│   ├── session.ts             # Session type definitions
│   ├── api.ts                 # API request/response types
│   └── config.ts              # Configuration types
├── services/
│   ├── cacheService.ts        # Cache management
│   ├── promptService.ts       # Prompt template service
│   └── llmProviderService.ts  # LLM provider integration
├── routes/
│   ├── config.ts              # Configuration endpoints
│   ├── workflow.ts            # Workflow endpoints
│   ├── session.ts             # Session management
│   └── prompts.ts             # Prompt management
├── utils/
│   └── softmax.ts             # Productivity calculations
└── llm/                       # Existing LLM provider (unchanged)
```

### Adding New Features

1. **New API Endpoints**: Add routes in `src/routes/`
2. **New Services**: Add services in `src/services/`
3. **New Middleware**: Add middleware in `src/middleware/`
4. **New Types**: Add types in `src/types/`

## 🚀 Deployment

### Production Deployment

1. **Build the application:**
   ```bash
   npm run build
   ```

2. **Set production environment variables:**
   ```bash
   export NODE_ENV=production
   export SESSION_SECRET=your-secure-session-secret
   export REDIS_URL=redis://your-redis-host:6379
   export CORS_ORIGIN=https://your-frontend-domain.com
   ```

3. **Start the server:**
   ```bash
   npm start
   ```

### Docker Deployment

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist/ ./dist/
EXPOSE 3001
CMD ["node", "dist/index.js"]
```

## 📊 Monitoring

### Health Checks
- `GET /health` - Application health status
- `GET /api/config/cache/stats` - Cache statistics
- `GET /api/session/stats` - Session statistics

### Logging
- **Request Logging**: Morgan middleware with combined format
- **Error Logging**: Structured error logging with stack traces
- **Performance Monitoring**: Response time headers

## 🔒 Security

- **Rate Limiting**: Configurable request throttling
- **CORS Protection**: Configurable origin restrictions
- **Session Security**: HTTPOnly cookies, secure flags
- **Input Validation**: Zod schema validation
- **Error Sanitization**: Safe error responses

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Run linting and type checks
6. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

---

## 🆘 Troubleshooting

### Common Issues

**Redis Connection Failed:**
```bash
# Check if Redis is running
redis-cli ping
# Should return "PONG"
```

**Session Not Persisting:**
- Verify Redis connection
- Check SESSION_SECRET is set
- Ensure cookies are enabled in client

**LLM API Errors:**
- Verify API keys are correct
- Check rate limits with provider
- Validate model IDs

### Getting Help

- Check the logs: `npm run dev` shows detailed logging
- Visit `/api-docs` for API documentation
- Check `/health` endpoint for system status

For additional support, please check the project documentation or submit an issue. 