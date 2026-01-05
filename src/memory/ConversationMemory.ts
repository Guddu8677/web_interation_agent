import { ConversationContext, ConversationEntry } from '../types/Agent.types';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';

/**
 * ConversationMemory - Stores complete interaction history
 * 
 * Features:
 * - Session-based memory
 * - Persists to disk
 * - Provides context for AI decisions
 * - Enables learning and improvement
 */
export class ConversationMemory {
  private context: ConversationContext;
  private memoryDir: string = path.join(process.cwd(), 'outputs', 'memory');

  constructor(goal: string) {
    this.context = {
      sessionId: uuidv4(),
      goal,
      history: [],
      totalActions: 0,
      startTime: Date.now(),
    };

    this.ensureMemoryDirectory();
  }

  /**
   * Add entry to conversation history
   */
  addEntry(entry: ConversationEntry): void {
    this.context.history.push(entry);
    this.context.totalActions++;
    this.persist();
  }

  /**
   * Get recent history (last N entries)
   */
  getRecentHistory(count: number = 5): ConversationEntry[] {
    return this.context.history.slice(-count);
  }

  /**
   * Get full context
   */
  getContext(): ConversationContext {
    return this.context;
  }

  /**
   * Get all actions taken
   */
  getAllActions(): any[] {
    return this.context.history.map(entry => entry.action);
  }

  /**
   * Get actions by type
   */
  getActionsByType(type: string): any[] {
    return this.context.history
      .filter(entry => entry.action.type === type)
      .map(entry => entry.action);
  }

  /**
   * Find similar past states
   */
  findSimilarStates(currentUrl: string): ConversationEntry[] {
    return this.context.history.filter(entry => 
      entry.state.url === currentUrl
    );
  }

  /**
   * Get session summary
   */
  getSummary(): {
    sessionId: string;
    goal: string;
    duration: number;
    totalActions: number;
    successRate: number;
    pagesVisited: string[];
  } {
    const duration = Date.now() - this.context.startTime;
    const successfulActions = this.context.history.filter(e => e.result.success).length;
    const successRate = this.context.totalActions > 0 
      ? successfulActions / this.context.totalActions 
      : 0;

    const pagesVisited = Array.from(new Set(
      this.context.history.map(entry => entry.state.url)
    ));

    return {
      sessionId: this.context.sessionId,
      goal: this.context.goal,
      duration,
      totalActions: this.context.totalActions,
      successRate,
      pagesVisited,
    };
  }

  /**
   * Persist memory to disk
   */
  private persist(): void {
    try {
      const filename = `session_${this.context.sessionId}.json`;
      const filepath = path.join(this.memoryDir, filename);
      
      // Don't save full screenshots to avoid huge files
      const lightContext = {
        ...this.context,
        history: this.context.history.map(entry => ({
          ...entry,
          state: {
            ...entry.state,
            screenshot: '[removed for storage]',
            html: entry.state.html.slice(0, 500) + '...',
          },
        })),
      };

      fs.writeFileSync(filepath, JSON.stringify(lightContext, null, 2));
    } catch (error) {
      console.error('Failed to persist memory:', error);
    }
  }

  /**
   * Ensure memory directory exists
   */
  private ensureMemoryDirectory(): void {
    if (!fs.existsSync(this.memoryDir)) {
      fs.mkdirSync(this.memoryDir, { recursive: true });
    }
  }

  /**
   * Load previous session (if exists)
   */
  static loadSession(sessionId: string): ConversationMemory | null {
    try {
      const memoryDir = path.join(process.cwd(), 'outputs', 'memory');
      const filepath = path.join(memoryDir, `session_${sessionId}.json`);
      
      if (!fs.existsSync(filepath)) return null;

      const data = JSON.parse(fs.readFileSync(filepath, 'utf8'));
      const memory = new ConversationMemory(data.goal);
      memory.context = data;
      
      return memory;
    } catch {
      return null;
    }
  }
}