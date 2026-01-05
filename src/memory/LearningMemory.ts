import { AgentAction, ActionResult, LearningEntry } from '../types/Agent.types';
import { Logger } from '../utils/Logger';
import * as fs from 'fs';
import * as path from 'path';

/**
 * LearningMemory - Learns from successful and failed actions
 * 
 * Features:
 * - Record action outcomes
 * - Identify patterns
 * - Suggest actions based on past experience
 * - Avoid repeating mistakes
 */
export class LearningMemory {
  private entries: LearningEntry[] = [];
  private logger: Logger;
  private learningDir: string = path.join(process.cwd(), 'outputs', 'learning');
  private maxEntries: number = 1000;

  constructor() {
    this.logger = new Logger('LearningMemory');
    this.ensureLearningDirectory();
    this.loadPreviousLearnings();
  }

  /**
   * Record an action and its outcome
   */
  record(
    action: AgentAction,
    result: ActionResult,
    scenario: string
  ): void {
    const entry: LearningEntry = {
      scenario,
      action,
      success: result.success,
      reason: result.success 
        ? 'Action completed successfully'
        : result.errors?.join(', ') || 'Unknown error',
      timestamp: Date.now(),
    };

    this.entries.push(entry);

    // Trim if too many entries
    if (this.entries.length > this.maxEntries) {
      this.entries.shift();
    }

    this.logger.debug(
      `Recorded ${result.success ? 'success' : 'failure'}: ${action.type} in ${scenario}`
    );

    // Periodically persist learnings
    if (this.entries.length % 10 === 0) {
      this.persist();
    }
  }

  /**
   * Get suggested actions based on past successes
   */
  getSuggestions(scenario: string, limit: number = 3): AgentAction[] {
    const relevantEntries = this.entries.filter(
      (entry) =>
        entry.success &&
        this.scenarioSimilarity(entry.scenario, scenario) > 0.5
    );

    // Sort by recency (newer first)
    relevantEntries.sort((a, b) => b.timestamp - a.timestamp);

    // Get unique action types
    const suggestions: AgentAction[] = [];
    const seenTypes = new Set<string>();

    for (const entry of relevantEntries) {
      const actionKey = `${entry.action.type}-${entry.action.target}`;
      if (!seenTypes.has(actionKey) && suggestions.length < limit) {
        suggestions.push(entry.action);
        seenTypes.add(actionKey);
      }
    }

    return suggestions;
  }

  /**
   * Check if action should be avoided based on past failures
   */
  shouldAvoid(action: AgentAction, scenario: string): boolean {
    const recentFailures = this.entries.filter(
      (entry) =>
        !entry.success &&
        entry.action.type === action.type &&
        entry.action.target === action.target &&
        this.scenarioSimilarity(entry.scenario, scenario) > 0.7 &&
        Date.now() - entry.timestamp < 3600000 // Within last hour
    );

    return recentFailures.length >= 2; // Avoid if failed 2+ times recently
  }

  /**
   * Get learning statistics
   */
  getStats(): {
    totalEntries: number;
    successRate: number;
    topSuccessfulActions: Array<{ type: string; count: number }>;
    topFailedActions: Array<{ type: string; count: number }>;
  } {
    const successful = this.entries.filter((e) => e.success).length;
    const successRate = this.entries.length > 0 
      ? successful / this.entries.length 
      : 0;

    // Count action types
    const successCounts = new Map<string, number>();
    const failureCounts = new Map<string, number>();

    this.entries.forEach((entry) => {
      const map = entry.success ? successCounts : failureCounts;
      const count = map.get(entry.action.type) || 0;
      map.set(entry.action.type, count + 1);
    });

    const topSuccessful = Array.from(successCounts.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const topFailed = Array.from(failureCounts.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalEntries: this.entries.length,
      successRate,
      topSuccessfulActions: topSuccessful,
      topFailedActions: topFailed,
    };
  }

  /**
   * Get failure patterns
   */
  getFailurePatterns(): Array<{ action: string; scenario: string; count: number }> {
    const patterns = new Map<string, { scenario: string; count: number }>();

    this.entries
      .filter((e) => !e.success)
      .forEach((entry) => {
        const key = `${entry.action.type}-${entry.scenario}`;
        const existing = patterns.get(key);
        if (existing) {
          existing.count++;
        } else {
          patterns.set(key, { scenario: entry.scenario, count: 1 });
        }
      });

    return Array.from(patterns.entries())
      .map(([action, data]) => ({ action, ...data }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  /**
   * Calculate similarity between two scenarios (0-1)
   */
  private scenarioSimilarity(scenario1: string, scenario2: string): number {
    const words1 = scenario1.toLowerCase().split(/\s+/);
    const words2 = scenario2.toLowerCase().split(/\s+/);

    const commonWords = words1.filter((word) => words2.includes(word));
    const totalWords = new Set([...words1, ...words2]).size;

    return totalWords > 0 ? commonWords.length / totalWords : 0;
  }

  /**
   * Persist learnings to disk
   */
  private persist(): void {
    try {
      const filepath = path.join(this.learningDir, 'learnings.json');
      fs.writeFileSync(filepath, JSON.stringify(this.entries, null, 2));
      this.logger.debug('Learnings persisted to disk');
    } catch (error) {
      this.logger.warn('Failed to persist learnings', error);
    }
  }

  /**
   * Load previous learnings from disk
   */
  private loadPreviousLearnings(): void {
    try {
      const filepath = path.join(this.learningDir, 'learnings.json');
      if (fs.existsSync(filepath)) {
        const data = fs.readFileSync(filepath, 'utf8');
        this.entries = JSON.parse(data);
        this.logger.info(`Loaded ${this.entries.length} previous learnings`);
      }
    } catch (error) {
      this.logger.warn('Failed to load previous learnings', error);
    }
  }

  /**
   * Ensure learning directory exists
   */
  private ensureLearningDirectory(): void {
    if (!fs.existsSync(this.learningDir)) {
      fs.mkdirSync(this.learningDir, { recursive: true });
    }
  }

  /**
   * Clear all learnings
   */
  clear(): void {
    this.entries = [];
    this.persist();
    this.logger.info('Learning memory cleared');
  }
}