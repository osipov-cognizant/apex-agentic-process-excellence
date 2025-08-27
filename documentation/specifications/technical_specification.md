# APEX (Agentic Process Excellence) - Technical Specification

## 1. Overview

APEX is a web-based application designed to streamline process excellence workflows. It leverages Large Language Models (LLMs) to analyze company websites, identify areas for improvement, and quantify the potential impact of AI-driven interventions. 

## 2. High-Level System Architecture

```
┌─────────────────┐    HTTP/API    ┌─────────────────┐    LLM API    ┌───────────────────┐
│   Next.js       │◄──────────────►│   Express.js    │◄─────────────►│   LLM Provider   │
│   Frontend      │                │   Backend       │               │   (e.g. Gemini)   │
│                 │                │                 │               │                   │
│ - React Pages   │                │ - REST API      │               │ - Company Analysis│
│ - State Mgmt    │                │ - Session Mgmt  │               │ - Queue Generation│
│ - API Client    │                │ - LLM Integration│              │ - AI Interventions│
│ - UI Components │                │ - Cache Layer   │               │ - Impact Analysis │
└─────────────────┘                └─────────────────┘               └───────────────────┘
                                           │
                                           ▼
                                   ┌─────────────────┐
                                   │     Redis       │
                                   │ Session Storage │
                                   └─────────────────┘
```

### Technology Stack

**Frontend:**
- Next.js 15.3.3 with App Router
- React 18.3.1 with TypeScript 5
- Jotai for state management
- TailwindCSS 4 for styling with ShadCN UI using settings from https://tweakcn.com/editor/theme?theme=bold-tech
- Radix UI
- Lucide React for icons
- Session storage for client state

**Backend:**
- Node.js v20 / Express.js with TypeScript
- RESTful API architecture
- Redis for session-based state management
- Express-validator for input validation
- Custom caching layer

**LLM Provider**
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API
- **AI/LLM**: Google Gemini (primary using @google/genai@^1.10.0), OpenAI (fallback)
- **Workflow**: LangGraph for orchestration
- **Validation**: Zod schemas for type safety

**Development Tools:**
- Podman
- **Testing**: Jest with custom stage testing framework

### API Specifications

#### Base Configuration

**Frontend API Client:**
- Base URL: `http://localhost:3001` (development)
- Timeout: 60 seconds
- Content-Type: `application/json`
- Credentials: `include` (for session cookies)

**Backend Server:**
- Port: 3001 (configurable via `PORT` env var)
- Session Management: Express-session with Redis
- CORS: Enabled for frontend origin
- Request Logging: Comprehensive with unique request IDs

### Session Management

#### Session Structure

```typescript
interface SessionData {
  // LLM Configuration
  llmConfig?: {
    provider: 'openai' | 'gemini';
    modelId: string;
    apiKey: string;
  };
  
  // Workflow State
  workflowState?: {
    currentStep: WorkflowStep;
    stepData: Record<string, any>;
    lastModified: string;
  };
  
  // Custom Configuration
  customPrompts?: Record<string, string>;
  customTemplateVariables?: Record<string, string>;
  
  // Analysis Data
  companyAnalysis?: CompanyAnalysis;
  supportQueues?: SupportQueue[];
  aiInitiatives?: AIInitiative[];
  relevanceMatrix?: InterventionRelevance[];
  impactAssessments?: ImpactAssessment[];
}
```

#### Session Lifecycle

1. **Session Creation**: Automatic on first frontend request
2. **Session Duration**: 1 hour (configurable)
3. **Session Persistence**: Redis-backed storage
4. **Session Security**: HTTPOnly, secure cookies in production

## 3. Backend (Server-Side) Architecture

### 3.1. Backend Components
-   **API Server:** Express.js on Node.js with RESTful architecture
-   **LLM Integration Layer:** Unified interface supporting OpenAI and Google Gemini
-   **Session Management:** Redis-based sessions with 1-hour expiration
-   **Security:** CORS, rate limiting, input validation, secure session cookies

### 3.2. API Endpoint Patterns

#### 3.2.1. Configuration & Validation
```
POST /api/config/llm          - Configure LLM provider and model
GET  /api/config/llm          - Retrieve current configuration
POST /api/validate/{provider} - Test API key validity
```

#### 3.2.2. APEX Workflow
```
POST /api/analyze/company          - Company website analysis
POST /api/generate/support-queues  - Generate support queue suggestions
POST /api/generate/ai-interventions - Generate AI intervention suggestions
POST /api/calculate/impact-rationale - Assess intervention impact
POST /api/calculate/productivity    - Calculate final productivity matrix
```

#### 3.2.3. Prompt & Template Management
```
GET    /api/prompts           - Retrieve all prompts (default and custom)
POST   /api/prompts           - Save custom prompt templates
DELETE /api/prompts           - Reset to default prompts
GET    /api/template-variables - Retrieve template variables
POST   /api/template-variables - Save custom template variables
```

#### 3.2.4. Session Management
```
POST   /api/session/save-state    - Save workflow state
GET    /api/session/restore-state - Restore workflow state
DELETE /api/session/clear         - Clear session data
```

### 3.3. Data Flow Architecture
1. **Frontend** sends requests to RESTful API endpoints
2. **Session Layer** manages user state and configurations
3. **LLM Integration Layer** processes requests using configured providers
4. **Template Engine** processes prompts with variable substitution
5. **Response Processing** formats and returns results to frontend

### 3.4. Key Features
-   **Provider Agnostic:** Unified interface for multiple LLM providers
-   **Session Persistence:** Workflow state maintained throughout user session
-   **Custom Prompts:** User-editable prompt templates with variable substitution
-   **Template Variables:** Session-specific variables for prompt customization
-   **Error Resilience:** Automatic retries, fallback providers, graceful degradation

## 4. User Experience and Workflow

The application uses a multi-tab, workflow-oriented interface. Each workflow is a separate, non-persistent session initiated from the landing page.

### 4.1. Landing Page

-   **Layout:** A minimalist design similar to a search engine. A single text input box is centered on the page. The "APEX" logo will be displayed subtly in the background (e.g., light gray). The specification for the logo is available from the documentation/logo-design.md file.
-   **Header Icons:** In the upper right corner of the screen, two circular icons are positioned:
    -   **Settings Icon:** A gear/cog icon within a circle that opens the settings page when clicked.
    -   **Help Icon:** A question mark or info icon within a circle that displays a help modal when clicked.
-   **Functionality:**
    -   The text box prompts the user to enter a company website URL.
    -   A "Let's Go" button is positioned next to the text box.
    -   The help icon, when clicked, displays a modal overlay with a paragraph-long application manual and background dimming.
    -   The settings icon, when clicked, navigates to the settings page.
-   **Input Validation:**
    -   The input must be a valid URL format.
    -   The URL must only contain the domain name (subdomains are permitted, e.g., `www.corp.ibm.com`).
    -   The URL must not contain any paths (e.g., `google.com/ads` is invalid).

#### 4.1.1. Help Modal

-   **Trigger:** Clicking the help icon in the upper right corner.
-   **Display:** Modal overlay with background dimming.
-   **Content:** A paragraph-long manual describing the application:
    > "APEX (Automated Process Excellence) helps you analyze your company's website to identify AI-driven process improvement opportunities. Simply enter your company's domain URL to begin. The system will extract your company information and guide you through configuring AI interventions for customer support optimization. Navigate through scope definition, support queue analysis, impact assessment, and productivity calculations to quantify potential improvements from AI implementations."
-   **Interaction:** Click outside the modal or on a close button to dismiss.
-   **Animation:** See animation-effects.md for detailed styling and animation specifications.

### 4.2. Session Management

-   Each click on the "Let's Go" button initiates a new, independent session in a new tab.
-   Sessions are concurrent, allowing for parallel workflows.
-   Session state is not persistent and will be lost upon reloading the browser.

### 4.3. Core Workflow

The core workflow is guided by a breadcrumb navigation system.

#### 4.3.1. Scope Page

-   **Breadcrumb:** `Start ({url}) > Scope`
-   **Trigger:** Clicking "Let's Go" on the landing page.
-   **Backend Process:**
    -   The backend connects to the LLM.
    -   The LLM is prompted to crawl the provided URL to extract the legal company name (from "Terms & Conditions", "Privacy Policy", etc.) and generate a summary of the company's products and offerings.
-   **UI Components:**
    -   **Company Name:** Displayed as a title.
    -   **Scope Description:** An editable text area pre-filled with the LLM-generated summary of the company's products and offerings.
    -   **Activity Tiles:** A collection of square tiles representing different process excellence activities.
        -   **"Agentify Customer Support":** Active and clickable. Features a settings icon for configuration.
        -   **"Transform Go To Market":** Inactive. Clicking it shows a "Coming Soon" message.
        -   **"+ Tile":** Inactive, for future expansion in order to enable addition of more process excellence activities. Clicking it shows a "Coming Soon" message.


#### 4.3.1.1 Tile Configuration (Agentify Customer Support)

-   **Trigger:** Clicking the settings icon on the "Agentify Customer Support" tile.
-   **Functionality:** A modal or separate page to configure the properties of AI interventions.
-   **Configurable Fields:**
    -   **Implementation Complexity:**
        -   `Quick Win`: 2-4 months
        -   `Moderate`: 4-6 months
        -   `High`: 6-9+ months
    -   **AI Initiative Category (Color-coded):**
        -   `Copilot Agent`: 10% Productivity, Blue
        -   `Autonomous Agent`: 40% Productivity, Green
        -   `Robotic Process Automation`: 20% Productivity, Light Red/Coral

#### 4.3.2. Support Queues Page (Agentify Customer Support)

-   **Breadcrumb:** `Start ({url}) > Scope (Agentify Customer Support) > Support Queues`
-   **Trigger:** Clicking the "Agentify Customer Support" tile.
-   **Backend Process:**
    -   The LLM is prompted to generate a list of potential customer support queues based on the company's scope description.
    -   The LLM is prompted to propose relevant AI interventions for the identified support queues.
-   **UI Components:**
    -   **Main Table:** A matrix with AI Interventions as rows and Support Queues as columns.
        -   By default, all interventions are relevant to all queues.
        -   Users can click a cell to "turn off" the relevance of an intervention for a specific queue, which sets its impact to 0.
        -   The matrix dynamically updates when support queues or AI interventions are added or removed.
    -   **Configuration Tabs (below the main table):**
        -   **Support Queues Tab:** 
            -   Displays tiles for each LLM-generated support queue with editable descriptions.
            -   **Add Support Queue Tile:** Additional tile allowing users to create custom support queues.
            -   **Delete Functionality:** Each support queue tile includes a delete button to remove the queue.
            -   Deleting a support queue removes the corresponding column from the intervention relevance matrix.
        -   **AI Interventions Tab:** 
            -   Displays tiles for each LLM-generated AI intervention with editable descriptions, implementation complexity, and category.
            -   **Add AI Intervention Tile:** Additional tile allowing users to create custom AI interventions.
            -   **Delete Functionality:** Each AI intervention tile includes a delete button to remove the intervention.
            -   Deleting an AI intervention removes the corresponding row from the intervention relevance matrix.

#### 4.3.3. Add/Delete Functionality (Support Queues Page)

##### 4.3.3.1. Adding Support Queues
-   **Trigger:** Clicking the "Add Support Queue" tile in the Support Queues tab.
-   **Process:**
    1. Opens a modal or inline form for creating a new support queue.
    2. User enters a name and description for the new support queue.
    3. Upon confirmation, a new column is added to the intervention relevance matrix.
    4. All existing AI interventions are set as relevant (default state) to the new support queue.
    5. The new support queue tile appears in the Support Queues tab with edit/delete capabilities.

##### 4.3.3.2. Adding AI Interventions
-   **Trigger:** Clicking the "Add AI Intervention" tile in the AI Interventions tab.
-   **Process:**
    1. Opens a modal or inline form for creating a new AI intervention.
    2. User enters name, description, implementation complexity, and category.
    3. Upon confirmation, a new row is added to the intervention relevance matrix.
    4. The new intervention is set as relevant (default state) to all existing support queues.
    5. The new AI intervention tile appears in the AI Interventions tab with edit/delete capabilities.

##### 4.3.3.3. Deletion Confirmation
-   **Process:** Before any deletion, display a confirmation dialog warning users that:
    -   Deleting a support queue will remove all associated data from the matrix.
    -   Deleting an AI intervention will remove all associated impact data.
    -   This action cannot be undone.
-   **Matrix Updates:** All deletions immediately update the intervention relevance matrix dimensions and recalculate any dependent calculations.

#### 4.3.4. Impact Rationale Page

-   **Breadcrumb:** `Start ({url}) > Scope (Agentify Customer Support) > Support Queues ({count}) AI Interventions ({count}) > Impact Rationale`
-   **Trigger:** Clicking "Next" on the Support Queues page.
-   **Backend Process:**
    -   The LLM is prompted to populate a table that estimates the impact of each relevant AI intervention on each support queue.
-   **UI Components:**
    -   **Impact Table:** An editable table with four columns:
        1.  `AI Initiative`
        2.  `Support Queue`
        3.  `Impact Percentage` (0-100%)
        4.  `Rationale` (text description of why the impact is what it is).

#### 4.3.5. Productivity Page

-   **Breadcrumb:** `Start ({url}) > Scope (Agentify Customer Support) > ... > Impact Rationale > Productivity`
-   **Trigger:** Clicking "Next" on the Impact Rationale page.
-   **Backend Process:**
    1.  **Softmax Calculation:** Compute a matrix of productivity impact factors from the user-edited `Impact Percentage` values. The softmax function is applied such that the sum of impacts for each AI initiative across all support queues equals 100%.
    2.  **Productivity Gain:** Apply a predefined productivity gain percentage based on the AI initiative's category (e.g., "Copilot Agent" might have a 10% gain).
    3.  **Final Calculation:** Multiply the productivity gain by the softmax impact factor matrix to generate a final productivity table.
-   **UI Components:**
    -   A read-only table displaying the final calculated productivity impact for each intervention on each queue.

## 5. Settings Page

### 5.1. Overview

The Settings page provides users with configuration options for LLM providers and API key management. It is accessible via the settings icon in the upper right corner of the landing page.

### 5.2. Layout and Design

-   **Page Structure:** Full-page overlay with a clean, organized layout.
-   **Navigation:** Back button or close (X) button to return to the previous page.
-   **Sections:** Organized into logical sections for different configuration categories.

### 5.3. LLM Provider Configuration

#### 5.3.1. Provider Selection
-   **Available Providers:**
    -   **OpenAI:** Support for GPT-4o, GPT-4o mini, GPT-4 Turbo, GPT-3.5 Turbo, o1-preview, o1-mini, o3-mini
    -   **Google Gemini:** Support for Gemini 2.5 Pro, Gemini 2.5 Flash, Gemini 1.5 Pro, Gemini 1.5 Flash, Gemini 1.5 Flash-8B
-   **Model Selection:** Dropdown menus for each provider to select specific models.
-   **Default Configuration:** System defaults to Google Gemini 2.5 Pro if no configuration is provided.

#### 5.3.2. API Key Management
-   **Input Fields:** Secure text inputs for API keys from each provider.
-   **Storage:** API keys are stored in browser session storage only (not persistent).
-   **Security:** Input fields should be of type "password" to mask the API keys.
-   **Validation:** "Validate" button for each provider to test API key functionality.

#### 5.3.3. Validation Functionality
-   **Validation Process:** 
    1. Makes a test API call to the selected provider using the provided API key.
    2. Uses a simple test prompt (e.g., "Hello, please respond with 'API connection successful'").
    3. Displays validation status (success/failure) with appropriate visual feedback.
-   **Success Indicator:** Checkmark with "API key validated successfully" message.
-   **Error Handling:** Error icon with specific error messages (invalid key, quota exceeded, network error, etc.).
-   **Timeout:** 10-second timeout for validation requests.

### 5.4. Prompt Management

#### 5.4.1. Custom Prompt Templates
-   **Purpose:** Allow users to customize LLM prompts used throughout the APEX workflow.
-   **Access:** Dedicated "Prompts" tab within the settings page.
-   **Prompt Categories:**
    -   **Company Analysis:** Prompt for extracting company information from website
    -   **Support Queues:** Prompt for generating customer support queue suggestions
    -   **AI Interventions:** Prompt for suggesting AI intervention solutions
    -   **Impact Assessment:** Prompt for calculating impact percentages and rationales

#### 5.4.2. Prompt Editor Interface
-   **Layout:** Tabbed interface with one tab per prompt category.
-   **Editor Features:**
    -   **Textarea:** Large, resizable text input for prompt editing
    -   **Syntax Highlighting:** Template variable highlighting (e.g., `{{variable_name}}`)
    -   **Character Counter:** Display current prompt length and recommended limits
    -   **Preview Mode:** Show processed prompt with current variable values
-   **Default Prompts:** Pre-populated with system default prompts
-   **Actions:**
    -   **Save:** Store custom prompt to session
    -   **Reset to Default:** Restore original system prompt
    -   **Test Prompt:** Send test request to validate prompt functionality

#### 5.4.3. Template Variable System
-   **Purpose:** Dynamic content injection into prompt templates using `{{variable_name}}` syntax.
-   **Variable Categories:**
    -   **Default Variables (Read-only):**
        -   `{{current_datetime}}`: Current date and time (ISO format)
        -   `{{current_date}}`: Current date (human-readable)
        -   `{{current_time}}`: Current time (human-readable)
        -   `{{session_id}}`: Unique session identifier
        -   `{{user_agent}}`: Browser user agent string
    -   **Custom Variables (Editable):**
        -   User-defined variables with custom names and values
        -   Session-specific storage
        -   Support for text, numbers, and basic formatting

#### 5.4.4. Template Variable Management
-   **Interface:** Dedicated "Template Variables" section within settings.
-   **Default Variables Display:**
    -   **List View:** Show all default variables with current values
    -   **Read-only Status:** Clearly marked as system-generated
    -   **Auto-refresh:** Values update automatically (e.g., time-based variables)
-   **Custom Variables Management:**
    -   **Add Variable:** Form to create new custom variables
        -   Variable name (alphanumeric, underscore allowed)
        -   Variable value (text input)
        -   Description (optional)
    -   **Edit Variable:** Modify existing custom variable values
    -   **Delete Variable:** Remove custom variables with confirmation
-   **Variable Validation:**
    -   **Name Format:** Must follow `{{variable_name}}` pattern
    -   **Uniqueness:** Prevent duplicate variable names
    -   **Reserved Names:** Prevent overriding default variable names

#### 5.4.5. Prompt Processing
-   **Variable Substitution:** Real-time replacement of template variables in prompts
-   **Processing Order:**
    1. Default variables processed first (system-generated values)
    2. Custom variables processed second (user-defined values)
    3. Unused variables remain unchanged in prompt text
-   **Error Handling:**
    -   **Undefined Variables:** Show warning for unrecognized variable names
    -   **Processing Errors:** Graceful fallback to original prompt text
-   **Preview Functionality:** Live preview of processed prompt with current variable values

### 5.5. Session Storage
-   **Custom Prompts:** Stored in `session.customPrompts` object
-   **Template Variables:** Stored in `session.customTemplateVariables` object
-   **Persistence:** Maintained throughout browser session, cleared on session end
-   **Data Structure:**
    ```javascript
    session.customPrompts = {
      companyAnalysis: "Custom prompt text with {{variables}}",
      supportQueues: "Another custom prompt...",
      // ... other prompt categories
    }
    
    session.customTemplateVariables = {
      company_name: "Example Corp",
      analysis_depth: "detailed",
      // ... other custom variables
    }
    ```

### 5.6. User Experience
-   **Save Changes:** Changes automatically saved to session upon prompt/variable modification
-   **Reset Options:** 
    -   Individual prompt reset to default
    -   Global "Reset All Prompts" functionality
    -   Clear all custom template variables
-   **Visual Feedback:** Loading states, success/error indicators, validation warnings
-   **Responsive Design:** Mobile-friendly layout with collapsible sections
-   **Help Integration:** Contextual help tooltips explaining template variable usage

## 6. Performance Considerations

### 6.1 Response Time Optimization

**Target Response Times:**
- Configuration operations: < 200ms
- Cached responses: < 50ms  
- LLM API calls: 2-10 seconds
- Complex analysis: < 30 seconds

**Timeout Configuration:**
- Frontend API client: 60 seconds
- Backend LLM calls: 30 seconds  
- Session timeout: 1 hour
- Cache TTL: 1 hour

### 6.2 Caching Strategy

**Frontend Caching:**
- sessionStorage for workflow state
- Browser cache for static assets
- Component-level state management

**Backend Caching:**
- LLM response caching (Redis/Memory)
- Session data caching (Redis)
- Template processing cache

### 6.3 Load Testing Considerations

**Expected Load:**
- Concurrent users: 10-50
- Requests per minute: 100-500
- Cache hit rate: >60%
- Average session duration: 15-30 minutes

## 7. Observability, Monitoring, and Debugging

### 7.1 Logging Strategy

**Frontend Logging:**
```typescript
// Development logging
if (process.env.NODE_ENV === 'development') {
  console.log('API Request:', { endpoint, payload });
  console.log('API Response:', response.data);
}

// Error logging
console.error('API Error:', {
  endpoint,
  error: error.message,
  response: error.response?.data
});
```

**Backend Logging:**
```javascript
// Structured logging with timestamps and request IDs
console.log(`[${timestamp}] [${requestId}] [${component}] ${message}`, data);

// Error logging with stack traces
console.error(`[${timestamp}] [${requestId}] ERROR: ${error.message}`, {
  stack: error.stack,
  context: requestContext
});
```

### 7.2 Health Checks

**Frontend Health:**
- API connectivity check
- Session state validation
- Local storage availability

**Backend Health:**
- Database connectivity (Redis)
- LLM provider availability
- Cache system status
- Session store health

### 7.3 Debug Endpoints

```http
GET /debug/session/:sessionId     # Session state inspection
GET /debug/cache/stats           # Cache performance metrics  
GET /debug/health               # System health status
POST /debug/cache/clear         # Development cache clearing
```

## 8. Deployment Specifications

### 8.1 Environment Configuration

**Frontend (.env.local):**
```bash
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_ENVIRONMENT=development
```

**Backend (.env):**
```bash
# Server Configuration
PORT=3001
NODE_ENV=development
SESSION_SECRET=your-session-secret

# Database
REDIS_URL=redis://localhost:6379

# LLM Providers
OPENAI_API_KEY=sk-...
GEMINI_API_KEY=AIza...
DEFAULT_LLM_PROVIDER=gemini
DEFAULT_LLM_MODEL=gemini-2.5-pro

# Cache Configuration
LLM_CACHE_MAX_SIZE=100
LLM_CACHE_TTL_SECONDS=3600
LLM_CACHE_CLEANUP_INTERVAL=600
```

### 8.2 Production Considerations

**Security:**
- HTTPS enforcement
- Secure cookie configuration
- API key rotation
- Input sanitization
- Rate limiting

**Performance:**
- CDN for frontend assets
- Redis clustering for sessions
- Load balancing for API servers
- Database connection pooling
- Response compression

**Monitoring:**
- Application performance monitoring
- Error tracking and alerting
- Cache performance metrics
- API usage analytics
- Session analytics

This specification provides a comprehensive guide for integrating the frontend and backend components, ensuring reliable communication, proper error handling, and optimal performance across the entire application stack. 

## 9. Authentication & Security

### 9.1 Session Security

**Cookie Configuration:**
```javascript
app.use(session({
  name: 'vibe.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 1 * 60 * 60 * 1000, // 1 hours
    sameSite: 'lax'
  },
  store: new RedisStore({ client: redisClient })
}));
```

**API Key Security:**
- Never logged or persisted on server
- Stored only in session memory
- Transmitted over HTTPS only
- Client-side storage in sessionStorage (temporary)


## 10. Testing Strategy

### 10.1 Overview

The backend testing strategy ensures reliability, performance, and security across all REST API endpoints and LLM integrations. The testing approach follows a pyramid structure with comprehensive unit tests, focused integration tests, and essential end-to-end tests.

#### 10.1.1 **LLM Integration Layer Testing**
- **OpenAI Provider**: Tests prompt formatting, API rate limit handling, and error responses
- **Gemini Provider**: Tests API key validation and safety filter responses
- Focuses on ensuring proper integration with different AI providers

#### 10.1.2. **Session Management Testing**
- Tests workflow state persistence using Redis
- Handles session expiration scenarios
- Ensures data consistency across user sessions

#### 10.1.3. **REST API Integration Testing**
- **Endpoint Testing**: Validates API endpoints like `/api/config/llm`, `/api/analyze/company`
- **Session Persistence**: Tests maintaining state across multiple API requests
- Includes field validation and error handling

#### 10.1.4. **LLM Integration Testing**
- **Provider Mocking**: Sophisticated mocking strategies for OpenAI and Gemini APIs
- **Template Variable Processing**: Tests dynamic prompt generation with variables like `{{company_url}}`
- **Provider Failover**: Tests retry logic and fallback mechanisms between providers

#### 10.1.5. **Performance Testing**
- **Load Testing**: Configured for different arrival rates and scenarios
- **Cache Performance**: Ensures cached responses serve within 50ms
- Uses Artillery for load testing configuration

#### 10.1.6. **Security Testing**
- **Input Validation**: Prevents SQL injection and XSS attacks
- **Session Security**: Tests against session manipulation and ensures proper expiration
- Validates API key handling and authentication

#### 10.1.7. **Test Data Management**
- **Mock Data Structure**: Standardized mock objects for companies, support queues, and AI interventions
- **Test Database**: Redis-based test environment with proper setup/teardown

#### 10.1.8. **Continuous Integration**
- **CI Pipeline**: GitHub Actions workflow for automated testing
- **Test Scripts**: Organized npm scripts for different testing types (unit, integration, security, performance)
- **Coverage Reporting**: Integration with codecov for test coverage tracking

### 10.1.9 Key Features
- **Multi-provider LLM support** (OpenAI, Gemini)
- **Comprehensive mocking strategies** for external APIs
- **Performance benchmarks** (sub-50ms cache responses)
- **Security-first approach** with extensive validation testing
- **Full CI/CD integration** with automated test execution


### 10.2 Testing Framework and Tools

**Core Testing Stack:**
- **Jest**: Primary testing framework for unit and integration tests
- **Supertest**: HTTP assertion library for REST API testing
- **MSW (Mock Service Worker)**: LLM provider API mocking
- **Redis Memory Server**: In-memory Redis for testing
- **Artillery**: Load testing and performance benchmarking
- **OWASP ZAP**: Security testing automation

**Test Configuration:**
```javascript
// jest.config.js
module.exports = {
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  testMatch: ['**/__tests__/**/*.test.js', '**/?(*.)+(spec|test).js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/**/*.d.ts',
    '!src/tests/**'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};
```


#### 10.3 Test Scripts Configuration
```json
{
  "scripts": {
    "test": "jest",
    "test:unit": "jest tests/unit",
    "test:integration": "jest tests/integration",
    "test:security": "jest tests/security",
    "test:performance": "artillery run tests/performance/load-test.yml",
    "test:coverage": "jest --coverage",
    "test:watch": "jest --watch"
  }
}
```

### 10.4 Test Coverage Requirements

**Minimum Coverage Targets:**
- **Unit Tests**: 90% line coverage, 85% branch coverage
- **Integration Tests**: 80% endpoint coverage
- **LLM Integration**: 100% provider method coverage
- **Error Handling**: 90% error path coverage

**Critical Path Testing:**
- All REST API endpoints must have integration tests
- LLM provider switching and failover scenarios
- Session management and persistence
- Template variable processing
- Cache invalidation and performance
- Security validation and sanitization

This comprehensive testing strategy ensures robust backend services with reliable REST APIs, resilient LLM integrations, and secure session management throughout the APEX application.