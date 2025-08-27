import fs from 'fs/promises';
import path from 'path';

export interface LLMLogEntry {
  timestamp: string;
  sessionId: string;
  stage: string;
  provider: string;
  model: string;
  prompt: string;
  response: string;
  executionTime: number;
  success: boolean;
  error?: string;
}

export class LLMLoggerService {
  private logsDirectory: string;

  constructor() {
    // Create logs directory in the backend folder
    this.logsDirectory = path.join(process.cwd(), 'logs', 'llm-queries');
    this.ensureLogsDirectory();
  }

  private async ensureLogsDirectory(): Promise<void> {
    try {
      await fs.mkdir(this.logsDirectory, { recursive: true });
    } catch (error) {
      console.error('Failed to create logs directory:', error);
    }
  }

  /**
   * Log an LLM query and response to an HTML file linked to the session
   */
  async logLLMQuery(entry: LLMLogEntry): Promise<void> {
    try {
      const fileName = `session-${entry.sessionId}.html`;
      const filePath = path.join(this.logsDirectory, fileName);
      
      // Check if file exists, if not create with header
      let htmlContent = '';
      try {
        htmlContent = await fs.readFile(filePath, 'utf-8');
      } catch (error) {
        // File doesn't exist, create new one with header
        htmlContent = this.createHtmlHeader(entry.sessionId);
      }

      // Add the new log entry
      const logEntryHtml = this.createLogEntryHtml(entry);
      
      // Insert before closing body tag
      const insertionPoint = htmlContent.lastIndexOf('</body>');
      if (insertionPoint !== -1) {
        htmlContent = htmlContent.slice(0, insertionPoint) + logEntryHtml + htmlContent.slice(insertionPoint);
      } else {
        // If no closing body tag found, append to end
        htmlContent += logEntryHtml;
      }

      await fs.writeFile(filePath, htmlContent, 'utf-8');
      console.log(`✅ LLM query logged to: ${filePath}`);
    } catch (error) {
      console.error('Failed to log LLM query:', error);
    }
  }

  /**
   * Create HTML header for a new session log file
   */
  private createHtmlHeader(sessionId: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>LLM Query Log - Session ${sessionId}</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 10px;
            margin-bottom: 30px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 2.5em;
        }
        .header .session-info {
            margin-top: 10px;
            opacity: 0.9;
            font-size: 1.1em;
        }
        .log-entry {
            background: white;
            border-radius: 10px;
            margin-bottom: 30px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        .log-header {
            background: #f8f9fa;
            padding: 20px;
            border-bottom: 2px solid #e9ecef;
        }
        .log-header h3 {
            margin: 0 0 10px 0;
            color: #495057;
            font-size: 1.4em;
        }
        .log-meta {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 15px;
            margin-top: 15px;
        }
        .meta-item {
            display: flex;
            flex-direction: column;
        }
        .meta-label {
            font-weight: 600;
            color: #6c757d;
            font-size: 0.85em;
            text-transform: uppercase;
            margin-bottom: 5px;
        }
        .meta-value {
            font-family: 'Monaco', 'Menlo', monospace;
            background: #f1f3f4;
            padding: 5px 8px;
            border-radius: 4px;
            font-size: 0.9em;
        }
        .success {
            color: #28a745;
            font-weight: bold;
        }
        .error {
            color: #dc3545;
            font-weight: bold;
        }
        .content-section {
            padding: 25px;
        }
        .content-title {
            font-weight: 600;
            color: #495057;
            margin: 0 0 15px 0;
            font-size: 1.1em;
            border-bottom: 2px solid #e9ecef;
            padding-bottom: 8px;
        }
        .prompt, .response {
            background: #f8f9fa;
            border: 1px solid #e9ecef;
            border-radius: 6px;
            padding: 20px;
            margin-bottom: 20px;
            font-family: 'Monaco', 'Menlo', monospace;
            font-size: 0.9em;
            line-height: 1.5;
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        .prompt {
            border-left: 4px solid #007bff;
        }
        .response {
            border-left: 4px solid #28a745;
        }
        .error-content {
            border-left: 4px solid #dc3545;
            background: #f8d7da;
            color: #721c24;
        }
        .timestamp {
            color: #6c757d;
            font-size: 0.9em;
        }
        .stats {
            background: white;
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 30px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        .stats h2 {
            margin: 0 0 15px 0;
            color: #495057;
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
        }
        .stat-item {
            text-align: center;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 6px;
        }
        .stat-value {
            font-size: 2em;
            font-weight: bold;
            color: #007bff;
        }
        .stat-label {
            color: #6c757d;
            margin-top: 5px;
        }
        @media (max-width: 768px) {
            body {
                padding: 10px;
            }
            .log-meta {
                grid-template-columns: 1fr;
            }
            .stats-grid {
                grid-template-columns: 1fr;
            }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🤖 LLM Query Log</h1>
        <div class="session-info">Session ID: ${sessionId}</div>
        <div class="session-info">Generated: ${new Date().toLocaleString()}</div>
    </div>

    <div class="stats" id="stats">
        <h2>📊 Session Statistics</h2>
        <div class="stats-grid">
            <div class="stat-item">
                <div class="stat-value" id="total-queries">0</div>
                <div class="stat-label">Total Queries</div>
            </div>
            <div class="stat-item">
                <div class="stat-value" id="successful-queries">0</div>
                <div class="stat-label">Successful</div>
            </div>
            <div class="stat-item">
                <div class="stat-value" id="failed-queries">0</div>
                <div class="stat-label">Failed</div>
            </div>
            <div class="stat-item">
                <div class="stat-value" id="avg-time">0ms</div>
                <div class="stat-label">Avg Response Time</div>
            </div>
        </div>
    </div>

</body>
</html>`;
  }

  /**
   * Create HTML for a single log entry
   */
  private createLogEntryHtml(entry: LLMLogEntry): string {
    const statusClass = entry.success ? 'success' : 'error';
    const statusText = entry.success ? '✅ Success' : '❌ Failed';
    
    return `
    <div class="log-entry">
        <div class="log-header">
            <h3>🔍 ${entry.stage} Stage</h3>
            <div class="log-meta">
                <div class="meta-item">
                    <div class="meta-label">Timestamp</div>
                    <div class="meta-value timestamp">${entry.timestamp}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">Provider</div>
                    <div class="meta-value">${entry.provider}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">Model</div>
                    <div class="meta-value">${entry.model}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">Status</div>
                    <div class="meta-value ${statusClass}">${statusText}</div>
                </div>
                <div class="meta-item">
                    <div class="meta-label">Execution Time</div>
                    <div class="meta-value">${entry.executionTime}ms</div>
                </div>
            </div>
        </div>
        
        <div class="content-section">
            <h4 class="content-title">📝 Prompt</h4>
            <div class="prompt">${this.escapeHtml(entry.prompt)}</div>
            
            ${entry.success ? `
            <h4 class="content-title">💬 Response</h4>
            <div class="response">${this.escapeHtml(entry.response)}</div>
            ` : `
            <h4 class="content-title">⚠️ Error</h4>
            <div class="prompt error-content">${this.escapeHtml(entry.error || 'Unknown error')}</div>
            `}
        </div>
    </div>

    <script>
        // Update statistics
        (function() {
            const totalElement = document.getElementById('total-queries');
            const successElement = document.getElementById('successful-queries');
            const failedElement = document.getElementById('failed-queries');
            const avgTimeElement = document.getElementById('avg-time');
            
            const logEntries = document.querySelectorAll('.log-entry');
            const total = logEntries.length;
            
            let successful = 0;
            let totalTime = 0;
            
            logEntries.forEach(entry => {
                const status = entry.querySelector('.success, .error');
                if (status && status.classList.contains('success')) {
                    successful++;
                }
                
                const timeElement = entry.querySelector('.meta-value:last-child');
                if (timeElement) {
                    const time = parseInt(timeElement.textContent.replace('ms', ''));
                    if (!isNaN(time)) {
                        totalTime += time;
                    }
                }
            });
            
            const failed = total - successful;
            const avgTime = total > 0 ? Math.round(totalTime / total) : 0;
            
            totalElement.textContent = total;
            successElement.textContent = successful;
            failedElement.textContent = failed;
            avgTimeElement.textContent = avgTime + 'ms';
        })();
    </script>
`;
  }

  /**
   * Escape HTML characters for safe display
   */
  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Get the path to a session's log file
   */
  getSessionLogPath(sessionId: string): string {
    return path.join(this.logsDirectory, `session-${sessionId}.html`);
  }

  /**
   * Check if a session log file exists
   */
  async sessionLogExists(sessionId: string): Promise<boolean> {
    try {
      await fs.access(this.getSessionLogPath(sessionId));
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get all session log files
   */
  async getAllSessionLogs(): Promise<string[]> {
    try {
      const files = await fs.readdir(this.logsDirectory);
      return files
        .filter(file => file.startsWith('session-') && file.endsWith('.html'))
        .map(file => file.replace('session-', '').replace('.html', ''));
    } catch {
      return [];
    }
  }

  /**
   * Delete a session log file
   */
  async deleteSessionLog(sessionId: string): Promise<void> {
    try {
      await fs.unlink(this.getSessionLogPath(sessionId));
    } catch (error) {
      console.error(`Failed to delete session log for ${sessionId}:`, error);
    }
  }
}

// Export singleton instance
export const llmLogger = new LLMLoggerService();
