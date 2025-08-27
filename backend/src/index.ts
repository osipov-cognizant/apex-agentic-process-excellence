// Main entry point for the APEX Backend
// This starts the complete APEX backend with all features

import { config } from './llm/config/environment';
import { app } from './server';
import { PromptService } from './services/promptService';

const PORT = parseInt(config.PORT) || 3001;

const startServer = async () => {
  try {
    // Validate required environment variables
    if (!config.GOOGLE_AI_API_KEY && !config.OPENAI_API_KEY) {
      throw new Error('At least one LLM API key (GOOGLE_AI_API_KEY or OPENAI_API_KEY) is required');
    }

    // Initialize services
    console.log('🔧 Initializing services...');
    const promptService = new PromptService();
    await promptService.loadDefaultPrompts();
    console.log('✅ Prompt service initialized');

    // Start server
    const server = app.listen(PORT, () => {
      console.log('\n🚀 APEX Backend Server Started Successfully!');
      console.log('┌─────────────────────────────────────────────────────────────┐');
      console.log(`│ 📡 Server:        http://localhost:${PORT.toString().padEnd(8)} │`);
      console.log(`│ 🌐 Health Check:  http://localhost:${PORT}/health${' '.repeat(8)}│`);
      console.log(`│ 📚 API Docs:      http://localhost:${PORT}/api-docs${' '.repeat(6)}│`);
      console.log(`│ 🧪 LLM Testing:   http://localhost:${PORT}/llm${' '.repeat(11)}│`);
      console.log('├─────────────────────────────────────────────────────────────┤');
      console.log(`│ 🔧 Environment:   ${config.NODE_ENV.padEnd(8)} │`);
      console.log(`│ 🤖 Default LLM:   ${config.GOOGLE_AI_MODEL.padEnd(8)} │`);
      console.log(`│ 📦 Redis:         ${config.REDIS_URL.padEnd(8)} │`);
      console.log(`│ 🔒 CORS Origin:   ${config.CORS_ORIGIN.padEnd(8)} │`);
      console.log('└─────────────────────────────────────────────────────────────┘');
      console.log('\n🎯 Key Features:');
      console.log('   • Session-based workflow management');
      console.log('   • Redis caching and session storage');
      console.log('   • Custom prompt and template management');
      console.log('   • Complete 4-stage LLM analysis pipeline');
      console.log('   • Productivity matrix calculations');
      console.log('   • Rate limiting and security middleware');
      console.log('\n📖 Getting Started:');
      console.log('   1. Configure LLM: POST /api/config/llm');
      console.log('   2. Analyze company: POST /api/analyze/company');
      console.log('   3. View docs: GET /api-docs');
      console.log('\n⚡ Server ready to accept connections!');
    });

    // Graceful shutdown handling
    const gracefulShutdown = (signal: string) => {
      console.log(`\n${signal} received, initiating graceful shutdown...`);
      server.close(() => {
        console.log('✅ HTTP server closed');
        console.log('👋 APEX Backend shut down gracefully');
        process.exit(0);
      });

      // Force shutdown after 30 seconds
      setTimeout(() => {
        console.log('⚠️  Forced shutdown after 30 seconds');
        process.exit(1);
      }, 30000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      console.error('💥 Uncaught Exception:', error);
      console.error('Stack:', error.stack);
      process.exit(1);
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      console.error('💥 Unhandled Promise Rejection at:', promise);
      console.error('Reason:', reason);
      process.exit(1);
    });

  } catch (error) {
    console.error('💥 Failed to start APEX Backend server:', error);
    process.exit(1);
  }
};

// Start the server
startServer(); 