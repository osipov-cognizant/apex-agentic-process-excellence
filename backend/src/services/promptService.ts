import { readFile } from 'fs/promises';
import { join } from 'path';

export class PromptService {
  private defaultPrompts: Record<string, string> = {};
  private defaultVariables: Record<string, string | (() => string)> = {
    current_datetime: () => new Date().toISOString(),
    current_date: () => new Date().toLocaleDateString(),
    current_time: () => new Date().toLocaleTimeString(),
    session_id: () => 'session-' + Date.now(),
    user_agent: () => 'APEX-Backend/1.0',
    timestamp: () => new Date().toISOString(),
    current_year: () => new Date().getFullYear().toString(),
    current_month: () => (new Date().getMonth() + 1).toString().padStart(2, '0'),
    current_day: () => new Date().getDate().toString().padStart(2, '0')
  };

  async loadDefaultPrompts() {
    try {
      // Load default prompts from the existing LLM stages
      this.defaultPrompts = {
        companyAnalysis: await this.extractPromptFromStage('discovery'),
        supportQueues: await this.extractPromptFromStage('queueIdentification'),
        aiInterventions: await this.extractPromptFromStage('aiIntervention'),
        impactAssessment: await this.extractPromptFromStage('impactMapping')
      };
    } catch (error) {
      console.error('Failed to load default prompts:', error);
      // Set fallback prompts
      this.setFallbackPrompts();
    }
  }

  private setFallbackPrompts() {
    this.defaultPrompts = {
      companyAnalysis: `
You are a business analyst specializing in customer support operations. 

Analyze the company website at: {{websiteUrl}}

Please provide a comprehensive analysis including:
1. Company overview and business model
2. Products or services offered
3. Target customer segments
4. Current customer support approach
5. Technology stack and digital presence
6. Potential customer pain points

Format your response as structured JSON with clear sections.
Current analysis date: {{current_datetime}}
`,
      supportQueues: `
You are a customer support operations expert.

Based on the following company analysis:
{{companyReport}}

Please identify and categorize the typical customer support queues this company would need:
1. Pre-sales inquiries
2. Technical support issues
3. Billing and account questions
4. Product/service complaints
5. Feature requests
6. General information requests

For each queue, provide:
- Queue name
- Description
- Typical volume (high/medium/low)
- Required expertise level
- Average resolution time

Analysis timestamp: {{current_datetime}}
`,
      aiInterventions: `
You are an AI implementation strategist for customer support.

Company: {{companyName}}
Support Queues: {{customerSupportQueues}}

Please suggest specific AI interventions for each support queue:
1. Copilot Agent (10% productivity gain) - AI assists human agents
2. Autonomous Agent (40% productivity gain) - AI handles requests independently
3. Robotic Process Automation (20% productivity gain) - Automates repetitive tasks

For each intervention, specify:
- Which queues it applies to
- Implementation complexity
- Expected impact
- Required technology/tools

Current analysis: {{current_datetime}}
`,
      impactAssessment: `
You are a business impact analyst specializing in AI implementations.

Company: {{companyName}}
AI Interventions: {{aiInterventions}}
Support Queues: {{customerSupportQueues}}

Please assess the impact of each AI intervention on each support queue:
1. Calculate percentage impact for each queue (0-100%)
2. Provide rationale for impact assessment
3. Consider implementation feasibility
4. Identify potential risks or challenges

Return structured data with impact percentages that can be used for ROI calculations.
Assessment date: {{current_datetime}}
`
    };
  }

  private async extractPromptFromStage(stageName: string): Promise<string> {
    try {
      // Read and extract prompts from existing stage files
      const stagePath = join(__dirname, `../llm/stages/${stageName}.ts`);
      const content = await readFile(stagePath, 'utf-8');
      
      // Extract prompt template from ChatPromptTemplate.fromTemplate()
      const match = content.match(/ChatPromptTemplate\.fromTemplate\(`([\s\S]*?)`\)/);
      if (match && match[1]) {
        return match[1].trim();
      }
      
      // Fallback: look for other prompt patterns
      const altMatch = content.match(/prompt.*?[`"']([\s\S]*?)[`"']/i);
      if (altMatch && altMatch[1]) {
        return altMatch[1].trim();
      }
      
      throw new Error(`No prompt found in ${stageName}`);
    } catch (error) {
      console.warn(`Could not extract prompt from ${stageName}:`, error);
      throw error;
    }
  }

  processTemplate(
    template: string, 
    variables: Record<string, string>, 
    sessionVariables?: Record<string, string>
  ): string {
    let processed = template;
    
    // Process default variables first
    Object.entries(this.defaultVariables).forEach(([key, valueFunc]) => {
      const placeholder = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      const value = typeof valueFunc === 'function' ? valueFunc() : valueFunc;
      processed = processed.replace(placeholder, value);
    });
    
    // Process session custom variables
    if (sessionVariables) {
      Object.entries(sessionVariables).forEach(([key, value]) => {
        const placeholder = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
        processed = processed.replace(placeholder, value);
      });
    }
    
    // Process provided variables
    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      processed = processed.replace(placeholder, value);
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

  getPrompt(category: string, customPrompts?: Record<string, string>): string {
    // Return custom prompt if available, otherwise default
    return (customPrompts && customPrompts[category]) || this.defaultPrompts[category] || '';
  }

  validatePromptCategory(category: string): boolean {
    const validCategories = ['companyAnalysis', 'supportQueues', 'aiInterventions', 'impactAssessment'];
    return validCategories.includes(category);
  }

  validateVariableName(name: string): boolean {
    // Alphanumeric and underscore only, must start with letter or underscore
    return /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name);
  }

  getAvailableVariables(sessionVariables?: Record<string, string>): string[] {
    const defaultVars = Object.keys(this.defaultVariables);
    const sessionVars = sessionVariables ? Object.keys(sessionVariables) : [];
    return [...defaultVars, ...sessionVars];
  }

  // Find unused variables in a template
  findUnusedVariables(template: string, availableVariables: string[]): string[] {
    const usedVariables: string[] = [];
    const variablePattern = /\{\{(\w+)\}\}/g;
    let match;
    
    while ((match = variablePattern.exec(template)) !== null) {
      if (!usedVariables.includes(match[1])) {
        usedVariables.push(match[1]);
      }
    }
    
    return availableVariables.filter(variable => !usedVariables.includes(variable));
  }

  // Find missing variables in a template
  findMissingVariables(template: string, availableVariables: string[]): string[] {
    const requiredVariables: string[] = [];
    const variablePattern = /\{\{(\w+)\}\}/g;
    let match;
    
    while ((match = variablePattern.exec(template)) !== null) {
      if (!requiredVariables.includes(match[1])) {
        requiredVariables.push(match[1]);
      }
    }
    
    return requiredVariables.filter(variable => !availableVariables.includes(variable));
  }
} 