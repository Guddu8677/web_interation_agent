import Anthropic from '@anthropic-ai/sdk';
import { AgentInsight, ConversationEntry } from '../types/Agent.types';
import { Logger } from '../utils/Logger';
import { INSIGHT_PROMPT } from '../config/prompts';

/**
 * InsightAgent - Generates insights and identifies issues
 * 
 * Analyzes execution history to find:
 * - Usability problems
 * - Performance issues
 * - Accessibility concerns
 * - Functional bugs
 * - Design problems
 */
export class InsightAgent {
  private client: Anthropic;
  private logger: Logger;
  private model: string = 'claude-sonnet-4-20250514';

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
    this.logger = new Logger('InsightAgent');
  }

  /**
   * Generate insights from execution history
   */
  async generateInsights(
    history: ConversationEntry[]
  ): Promise<AgentInsight[]> {
    this.logger.info('Generating insights from execution history...');

    if (history.length === 0) {
      return [];
    }

    try {
      const observations = this.buildObservations(history);

      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 2000,
        messages: [
          {
            role: 'user',
            content: INSIGHT_PROMPT(observations),
          },
        ],
      });

      const content = response.content[0];
      if (content.type === 'text') {
        const insights = this.parseInsights(content.text);
        this.logger.info(`Generated ${insights.length} insights`);
        return insights;
      }

      throw new Error('Unexpected response format');
    } catch (error) {
      this.logger.error('Insight generation failed', error);
      return this.getBasicInsights(history);
    }
  }

  /**
   * Build observations from history
   */
  private buildObservations(history: ConversationEntry[]): string {
    const observations: string[] = [];

    // Analyze actions and results
    history.forEach((entry, idx) => {
      observations.push(
        `Step ${idx + 1}: ${entry.action.type} - ${
          entry.result.success ? 'SUCCESS' : 'FAILED'
        }`
      );

      if (!entry.result.success && entry.result.errors) {
        observations.push(`  Error: ${entry.result.errors.join(', ')}`);
      }

      // Add page metrics
      if (entry.state.metrics.loadTime > 3000) {
        observations.push(`  Slow load time: ${entry.state.metrics.loadTime}ms`);
      }
    });

    // Calculate statistics
    const totalActions = history.length;
    const failedActions = history.filter((e) => !e.result.success).length;
    const avgLoadTime =
      history.reduce((sum, e) => sum + e.state.metrics.loadTime, 0) /
      totalActions;

    observations.push(`\nStatistics:`);
    observations.push(`- Total actions: ${totalActions}`);
    observations.push(`- Failed actions: ${failedActions}`);
    observations.push(`- Average load time: ${avgLoadTime.toFixed(0)}ms`);

    return observations.join('\n');
  }

  /**
   * Parse insights from AI response
   */
  private parseInsights(responseText: string): AgentInsight[] {
    try {
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed.map((insight: any) => ({
          type: insight.type || 'usability',
          severity: insight.severity || 'medium',
          title: insight.title || 'Issue detected',
          description: insight.description || '',
          evidence: insight.evidence || [],
          recommendation: insight.recommendation,
          timestamp: Date.now(),
        }));
      }
    } catch (error) {
      this.logger.warn('Failed to parse insights', error);
    }

    return [];
  }

  /**
   * Generate basic insights when AI fails
   */
  private getBasicInsights(history: ConversationEntry[]): AgentInsight[] {
    const insights: AgentInsight[] = [];

    // Check for repeated failures
    const failedActions = history.filter((e) => !e.result.success);
    if (failedActions.length > history.length * 0.3) {
      insights.push({
        type: 'functionality',
        severity: 'high',
        title: 'High failure rate detected',
        description: `${failedActions.length} out of ${history.length} actions failed`,
        evidence: failedActions.map((e) => e.action.type),
        recommendation: 'Review element selectors and page stability',
        timestamp: Date.now(),
      });
    }

    // Check for slow performance
    const slowPages = history.filter((e) => e.state.metrics.loadTime > 3000);
    if (slowPages.length > 0) {
      insights.push({
        type: 'performance',
        severity: 'medium',
        title: 'Slow page load times',
        description: `${slowPages.length} pages took over 3 seconds to load`,
        evidence: slowPages.map((e) => `${e.state.url}: ${e.state.metrics.loadTime}ms`),
        recommendation: 'Optimize page resources and loading strategy',
        timestamp: Date.now(),
      });
    }

    return insights;
  }
}