import { config } from './config/environment';
import { app } from './api/server';

const PORT = parseInt(config.PORT) || 3000;

const startServer = async () => {
  try {
    // Validate environment configuration
    if (!config.GOOGLE_AI_API_KEY) {
      throw new Error('GOOGLE_AI_API_KEY environment variable is required');
    }

    // Start the server
    app.listen(PORT, () => {
      console.log(`🚀 Customer Support AI Analysis Pipeline started`);
      console.log(`📡 Server running on port ${PORT}`);
      console.log(`🌐 API Documentation: http://localhost:${PORT}/api-docs`);
      console.log(`❤️  Health Check: http://localhost:${PORT}/health`);
      console.log(`🔧 Environment: ${config.NODE_ENV}`);
      console.log(`🤖 Primary Model: ${config.GOOGLE_AI_MODEL}`);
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

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer(); 