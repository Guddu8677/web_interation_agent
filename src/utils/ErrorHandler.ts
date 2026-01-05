import { Logger } from './Logger';
import { AgentAction } from '../types/Agent.types';

/**
 * ErrorHandler - Graceful error recovery and handling
 * 
 * Features:
 * - Categorize errors
 * - Suggest recovery actions
 * - Track error patterns
 * - Provide fallback strategies
 */
export class ErrorHandler {
  private logger: Logger;
  private errorCounts: Map<string, number> = new Map();

  constructor() {
    this.logger = new Logger('ErrorHandler');
  }

  /**
   * Handle error and suggest recovery
   */
  async handle(
    error: Error,
    context: ErrorContext
  ): Promise<RecoveryStrategy> {
    this.logger.error(`Error occurred: ${error.message}`, error);

    const errorType = this.categorizeError(error);
    this.trackError(errorType);

    const strategy = this.suggestRecovery(errorType, context);

    this.logger.info(`Recovery strategy: ${strategy.action}`);
    return strategy;
  }

  /**
   * Categorize error type
   */
  private categorizeError(error: Error): ErrorType {
    const message = error.message.toLowerCase();

    if (message.includes('timeout')) {
      return 'TIMEOUT';
    } else if (message.includes('element') || message.includes('selector')) {
      return 'ELEMENT_NOT_FOUND';
    } else if (message.includes('navigation') || message.includes('net::')) {
      return 'NAVIGATION_ERROR';
    } else if (message.includes('detached')) {
      return 'ELEMENT_DETACHED';
    } else if (message.includes('api') || message.includes('anthropic')) {
      return 'API_ERROR';
    } else {
      return 'UNKNOWN';
    }
  }

  /**
   * Track error occurrences
   */
  private trackError(errorType: ErrorType): void {
    const count = this.errorCounts.get(errorType) || 0;
    this.errorCounts.set(errorType, count + 1);
  }

  /**
   * Suggest recovery strategy based on error type
   */
  private suggestRecovery(
    errorType: ErrorType,
    context: ErrorContext
  ): RecoveryStrategy {
    switch (errorType) {
      case 'TIMEOUT':
        return {
          action: 'RETRY',
          reason: 'Operation timed out, will retry with longer timeout',
          waitMs: 2000,
          maxRetries: 2,
        };

      case 'ELEMENT_NOT_FOUND':
        return {
          action: 'FIND_ALTERNATIVE',
          reason: 'Element not found, will search for similar elements',
          fallbackAction: this.suggestAlternativeAction(context.action),
        };

      case 'ELEMENT_DETACHED':
        return {
          action: 'REFRESH_STATE',
          reason: 'Element detached from DOM, will refresh page state',
          waitMs: 1000,
        };

      case 'NAVIGATION_ERROR':
        return {
          action: 'RETRY',
          reason: 'Navigation failed, will retry',
          waitMs: 3000,
          maxRetries: 2,
        };

      case 'API_ERROR':
        return {
          action: 'USE_FALLBACK',
          reason: 'AI API error, will use fallback decision logic',
          fallbackAction: {
            type: 'analyze',
            reasoning: {
              goal: 'Recover from API error',
              observation: 'Using fallback analysis',
              alternativesConsidered: [],
              whyChosen: 'API unavailable',
              confidence: 0.5,
              expectedOutcome: 'Continue with basic analysis',
            },
          },
        };

      default:
        return {
          action: 'SKIP',
          reason: 'Unknown error, will skip and continue',
          waitMs: 1000,
        };
    }
  }

  /**
   * Suggest alternative action when original fails
   */
  private suggestAlternativeAction(originalAction?: AgentAction): AgentAction {
    if (!originalAction) {
      return {
        type: 'analyze',
        reasoning: {
          goal: 'Recover from error',
          observation: 'No original action available',
          alternativesConsidered: [],
          whyChosen: 'Default fallback',
          confidence: 0.5,
          expectedOutcome: 'Continue exploration',
        },
      };
    }

    // If original was click, try scroll or wait
    if (originalAction.type === 'click') {
      return {
        type: 'wait',
        target: '2000',
        reasoning: {
          goal: originalAction.reasoning.goal,
          observation: 'Click failed, waiting for page to load',
          alternativesConsidered: ['scroll', 'analyze'],
          whyChosen: 'Page might still be loading',
          confidence: 0.6,
          expectedOutcome: 'Element becomes available',
        },
      };
    }

    // Default to analyze
    return {
      type: 'analyze',
      reasoning: {
        goal: originalAction.reasoning.goal,
        observation: `${originalAction.type} failed, analyzing current state`,
        alternativesConsidered: ['wait', 'screenshot'],
        whyChosen: 'Gather more information before proceeding',
        confidence: 0.6,
        expectedOutcome: 'Better understanding of page state',
      },
    };
  }

  /**
   * Check if should abort based on error pattern
   */
  shouldAbort(): boolean {
    // Abort if too many of the same error
    for (const [errorType, count] of this.errorCounts.entries()) {
      if (count >= 5) {
        this.logger.warn(`Too many ${errorType} errors (${count}), suggesting abort`);
        return true;
      }
    }

    // Abort if too many total errors
    const totalErrors = Array.from(this.errorCounts.values()).reduce(
      (sum, count) => sum + count,
      0
    );
    if (totalErrors >= 10) {
      this.logger.warn(`Too many total errors (${totalErrors}), suggesting abort`);
      return true;
    }

    return false;
  }

  /**
   * Get error statistics
   */
  getStats(): ErrorStats {
    const stats: ErrorStats = {
      totalErrors: 0,
      byType: {},
    };

    this.errorCounts.forEach((count, type) => {
      stats.totalErrors += count;
      stats.byType[type] = count;
    });

    return stats;
  }

  /**
   * Reset error tracking
   */
  reset(): void {
    this.errorCounts.clear();
    this.logger.info('Error tracking reset');
  }
}

export type ErrorType =
  | 'TIMEOUT'
  | 'ELEMENT_NOT_FOUND'
  | 'ELEMENT_DETACHED'
  | 'NAVIGATION_ERROR'
  | 'API_ERROR'
  | 'UNKNOWN';

export interface ErrorContext {
  action?: AgentAction;
  url?: string;
  step?: number;
}

export interface RecoveryStrategy {
  action: 'RETRY' | 'FIND_ALTERNATIVE' | 'REFRESH_STATE' | 'USE_FALLBACK' | 'SKIP';
  reason: string;
  waitMs?: number;
  maxRetries?: number;
  fallbackAction?: AgentAction;
}

export interface ErrorStats {
  totalErrors: number;
  byType: Record<string, number>;
}