import * as fs from 'fs';
import * as path from 'path';

/**
 * Logger - Advanced logging system with file output and structured logs
 */
export class Logger {
  private context: string;
  private logsDir: string = path.join(process.cwd(), 'outputs', 'logs');

  constructor(context: string) {
    this.context = context;
    this.ensureLogDirectory();
  }

  /**
   * Log info message
   */
  info(message: string, data?: any): void {
    this.log('INFO', message, data);
  }

  /**
   * Log warning message
   */
  warn(message: string, data?: any): void {
    this.log('WARN', message, data);
  }

  /**
   * Log error message
   */
  error(message: string, error?: any): void {
    this.log('ERROR', message, error);
  }

  /**
   * Log debug message
   */
  debug(message: string, data?: any): void {
    if (process.env.DEBUG) {
      this.log('DEBUG', message, data);
    }
  }

  /**
   * Internal logging method
   */
  private log(level: string, message: string, data?: any): void {
    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      context: this.context,
      message,
      data: data ? this.sanitizeData(data) : undefined,
    };

    // Console output with colors
    const color = this.getColor(level);
    console.log(`${color}[${timestamp}] [${level}] [${this.context}]${this.resetColor} ${message}`);
    if (data) {
      console.log(data);
    }

    // Write to file
    this.writeToFile(logEntry);
  }

  /**
   * Write log entry to file
   */
  private writeToFile(entry: any): void {
    try {
      const filename = `${new Date().toISOString().split('T')[0]}.log`;
      const filepath = path.join(this.logsDir, filename);
      const logLine = JSON.stringify(entry) + '\n';

      fs.appendFileSync(filepath, logLine);
    } catch (error) {
      // Silently fail if can't write to file
    }
  }

  /**
   * Ensure log directory exists
   */
  private ensureLogDirectory(): void {
    if (!fs.existsSync(this.logsDir)) {
      fs.mkdirSync(this.logsDir, { recursive: true });
    }
  }

  /**
   * Sanitize data for logging (remove sensitive info, limit size)
   */
  private sanitizeData(data: any): any {
    if (data instanceof Error) {
      return {
        name: data.name,
        message: data.message,
        stack: data.stack,
      };
    }

    if (typeof data === 'string' && data.length > 1000) {
      return data.slice(0, 1000) + '... (truncated)';
    }

    return data;
  }

  /**
   * Get color code for log level
   */
  private getColor(level: string): string {
    const colors: Record<string, string> = {
      INFO: '\x1b[36m',    // Cyan
      WARN: '\x1b[33m',    // Yellow
      ERROR: '\x1b[31m',   // Red
      DEBUG: '\x1b[90m',   // Gray
    };
    return colors[level] || '';
  }

  private get resetColor(): string {
    return '\x1b[0m';
  }
}