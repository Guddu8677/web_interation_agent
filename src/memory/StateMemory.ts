import { PageState } from '../types/Agent.types';
import { Logger } from '../utils/Logger';

/**
 * StateMemory - Caches page states for comparison and change detection
 * 
 * Features:
 * - Store historical page states
 * - Detect page changes
 * - Find similar past states
 * - Track state evolution
 */
export class StateMemory {
  private states: Map<string, PageState[]> = new Map();
  private logger: Logger;
  private maxStatesPerUrl: number = 10;

  constructor() {
    this.logger = new Logger('StateMemory');
  }

  /**
   * Store a page state
   */
  store(state: PageState): void {
    const url = this.normalizeUrl(state.url);
    
    if (!this.states.has(url)) {
      this.states.set(url, []);
    }

    const urlStates = this.states.get(url)!;
    urlStates.push(state);

    // Keep only recent states to prevent memory bloat
    if (urlStates.length > this.maxStatesPerUrl) {
      urlStates.shift(); // Remove oldest
    }

    this.logger.debug(`Stored state for ${url}. Total states: ${urlStates.length}`);
  }

  /**
   * Get most recent state for a URL
   */
  getLatest(url: string): PageState | null {
    const normalized = this.normalizeUrl(url);
    const urlStates = this.states.get(normalized);
    
    if (!urlStates || urlStates.length === 0) {
      return null;
    }

    return urlStates[urlStates.length - 1];
  }

  /**
   * Get all states for a URL
   */
  getAllForUrl(url: string): PageState[] {
    const normalized = this.normalizeUrl(url);
    return this.states.get(normalized) || [];
  }

  /**
   * Detect if page has changed since last visit
   */
  hasChanged(currentState: PageState): boolean {
    const previousState = this.getLatest(currentState.url);
    
    if (!previousState) {
      return true; // First visit
    }

    // Compare key aspects
    const titleChanged = currentState.title !== previousState.title;
    const elementCountChanged = 
      currentState.dom.interactiveElements.length !== 
      previousState.dom.interactiveElements.length;
    
    const contentChanged = 
      currentState.dom.structure.mainContent !== 
      previousState.dom.structure.mainContent;

    return titleChanged || elementCountChanged || contentChanged;
  }

  /**
   * Get change summary
   */
  getChangeSummary(currentState: PageState): string[] {
    const changes: string[] = [];
    const previousState = this.getLatest(currentState.url);

    if (!previousState) {
      return ['First visit to this URL'];
    }

    if (currentState.title !== previousState.title) {
      changes.push(`Title changed: "${previousState.title}" → "${currentState.title}"`);
    }

    const prevElements = previousState.dom.interactiveElements.length;
    const currElements = currentState.dom.interactiveElements.length;
    if (prevElements !== currElements) {
      changes.push(`Interactive elements: ${prevElements} → ${currElements}`);
    }

    const prevForms = previousState.dom.forms.length;
    const currForms = currentState.dom.forms.length;
    if (prevForms !== currForms) {
      changes.push(`Forms: ${prevForms} → ${currForms}`);
    }

    return changes.length > 0 ? changes : ['No significant changes detected'];
  }

  /**
   * Find similar states (for pattern recognition)
   */
  findSimilar(state: PageState, threshold: number = 0.7): PageState[] {
    const similar: PageState[] = [];

    this.states.forEach((urlStates) => {
      urlStates.forEach((savedState) => {
        const similarity = this.calculateSimilarity(state, savedState);
        if (similarity >= threshold) {
          similar.push(savedState);
        }
      });
    });

    return similar;
  }

  /**
   * Calculate similarity between two states (0-1)
   */
  private calculateSimilarity(state1: PageState, state2: PageState): number {
    let score = 0;
    let maxScore = 0;

    // Title similarity
    if (state1.title === state2.title) score += 2;
    maxScore += 2;

    // Element count similarity
    const elementRatio = Math.min(
      state1.dom.interactiveElements.length,
      state2.dom.interactiveElements.length
    ) / Math.max(
      state1.dom.interactiveElements.length,
      state2.dom.interactiveElements.length
    );
    score += elementRatio;
    maxScore += 1;

    // Form count similarity
    if (state1.dom.forms.length === state2.dom.forms.length) score += 1;
    maxScore += 1;

    return maxScore > 0 ? score / maxScore : 0;
  }

  /**
   * Clear all cached states
   */
  clear(): void {
    this.states.clear();
    this.logger.info('State memory cleared');
  }

  /**
   * Get memory statistics
   */
  getStats(): {
    totalUrls: number;
    totalStates: number;
    avgStatesPerUrl: number;
  } {
    const totalUrls = this.states.size;
    let totalStates = 0;

    this.states.forEach((states) => {
      totalStates += states.length;
    });

    return {
      totalUrls,
      totalStates,
      avgStatesPerUrl: totalUrls > 0 ? totalStates / totalUrls : 0,
    };
  }

  /**
   * Normalize URL for consistent storage
   */
  private normalizeUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      return `${urlObj.origin}${urlObj.pathname}`;
    } catch {
      return url;
    }
  }
}