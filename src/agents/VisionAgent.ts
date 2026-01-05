import Anthropic from '@anthropic-ai/sdk';
import { Logger } from '../utils/Logger';
import { VISION_PROMPT } from '../config/prompts';

/**
 * VisionAgent - Analyzes screenshots to understand visual aspects of pages
 * 
 * Uses Claude's vision capabilities to:
 * - Identify visual layout issues
 * - Detect UI/UX problems
 * - Find visual elements not in DOM
 * - Assess design quality
 */
export class VisionAgent {
  private client: Anthropic;
  private logger: Logger;
  private model: string = 'claude-sonnet-4-20250514';

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
    this.logger = new Logger('VisionAgent');
  }

  /**
   * Analyze screenshot and provide visual insights
   */
  async analyzeScreenshot(
    screenshotBase64: string,
    goal: string
  ): Promise<VisionAnalysis> {
    this.logger.info('Analyzing screenshot with AI vision...');

    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 1500,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'image/png',
                  data: screenshotBase64,
                },
              },
              {
                type: 'text',
                text: VISION_PROMPT(goal),
              },
            ],
          },
        ],
      });

      const content = response.content[0];
      if (content.type === 'text') {
        return this.parseVisionResponse(content.text);
      }

      throw new Error('Unexpected response format');
    } catch (error) {
      this.logger.error('Vision analysis failed', error);
      return this.getFallbackAnalysis();
    }
  }

  /**
   * Parse AI vision response
   */
  private parseVisionResponse(responseText: string): VisionAnalysis {
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          pageType: parsed.pageType || 'unknown',
          keyElements: parsed.keyElements || [],
          visualIssues: parsed.visualIssues || [],
          suggestedAction: parsed.suggestedAction || 'Continue exploration',
          concerns: parsed.concerns || [],
        };
      }
    } catch (error) {
      this.logger.warn('Failed to parse vision response', error);
    }

    return this.getFallbackAnalysis();
  }

  /**
   * Fallback analysis when vision fails
   */
  private getFallbackAnalysis(): VisionAnalysis {
    return {
      pageType: 'unknown',
      keyElements: [],
      visualIssues: [],
      suggestedAction: 'Continue with DOM-based analysis',
      concerns: [],
    };
  }
}

export interface VisionAnalysis {
  pageType: string;
  keyElements: string[];
  visualIssues: string[];
  suggestedAction: string;
  concerns: string[];
}