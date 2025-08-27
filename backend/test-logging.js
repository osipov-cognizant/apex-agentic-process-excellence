const { llmLogger } = require('./dist/services/llmLoggerService');
const fs = require('fs');
const path = require('path');

async function testLogging() {
  console.log('🧪 Testing LLM Logging Service...');
  
  // Test log entry
  const testEntry = {
    timestamp: new Date().toISOString(),
    sessionId: 'test-session-123',
    stage: 'discovery',
    provider: 'gemini',
    model: 'gemini-2.0-flash-exp',
    prompt: 'Analyze the company website: https://example.com\n\nPlease provide a detailed analysis of their business model.',
    response: `{
  "formalCompany": {
    "name": "Example Corp",
    "justification": "Based on the website analysis, the company is officially registered as Example Corp."
  },
  "companyReport": "Example Corp is a leading technology company that provides innovative solutions..."
}`,
    executionTime: 2500,
    success: true
  };
  
  try {
    // Test logging
    console.log('📝 Creating test log entry...');
    await llmLogger.logLLMQuery(testEntry);
    
    // Test file existence
    console.log('🔍 Checking if log file was created...');
    const logExists = await llmLogger.sessionLogExists('test-session-123');
    console.log(`Log file exists: ${logExists}`);
    
    if (logExists) {
      const logPath = llmLogger.getSessionLogPath('test-session-123');
      console.log(`📁 Log file location: ${logPath}`);
      
      // Check file size
      const stats = fs.statSync(logPath);
      console.log(`📊 Log file size: ${stats.size} bytes`);
    }
    
    // Test getting all session logs
    console.log('📋 Getting all session logs...');
    const sessionLogs = await llmLogger.getAllSessionLogs();
    console.log(`Found ${sessionLogs.length} session logs:`, sessionLogs);
    
    // Add another entry to test accumulation
    console.log('📝 Adding second test log entry...');
    const testEntry2 = {
      ...testEntry,
      timestamp: new Date().toISOString(),
      stage: 'queue-identification',
      prompt: 'Based on the company analysis, generate customer support queues...',
      response: `{
  "customerSupportQueues": [
    {"name": "Technical Support", "description": "Help with technical issues and troubleshooting"},
    {"name": "Billing Support", "description": "Assistance with billing and payment questions"}
  ]
}`,
      executionTime: 1800
    };
    
    await llmLogger.logLLMQuery(testEntry2);
    
    if (logExists) {
      const logPath = llmLogger.getSessionLogPath('test-session-123');
      const stats = fs.statSync(logPath);
      console.log(`📊 Updated log file size: ${stats.size} bytes`);
    }
    
    console.log('✅ Logging test completed successfully!');
    console.log(`🌐 You can view the log at: http://localhost:3000/api/workflow/logs/llm/test-session-123`);
    
  } catch (error) {
    console.error('❌ Logging test failed:', error);
  }
}

// Run the test
testLogging();
