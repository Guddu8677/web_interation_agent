import { AgentConfig } from '../types/Agent.types';

/**
 * Default agent configuration
 */
export const DEFAULT_AGENT_CONFIG: AgentConfig = {
  maxSteps: 30,
  timeoutMs: 300000, // 5 minutes
  screenshotQuality: 80,
  enableVision: true,
  enableLearning: true,
  aggressiveness: 'balanced',
  focusAreas: ['usability', 'functionality', 'performance'],
};

/**
 * Conservative agent configuration (careful, thorough)
 */
export const CONSERVATIVE_CONFIG: AgentConfig = {
  maxSteps: 20,
  timeoutMs: 600000, // 10 minutes
  screenshotQuality: 90,
  enableVision: true,
  enableLearning: true,
  aggressiveness: 'conservative',
  focusAreas: ['accessibility', 'usability', 'functionality'],
};

/**
 * Aggressive agent configuration (fast, exploratory)
 */
export const AGGRESSIVE_CONFIG: AgentConfig = {
  maxSteps: 50,
  timeoutMs: 180000, // 3 minutes
  screenshotQuality: 60,
  enableVision: false, // Skip for speed
  enableLearning: true,
  aggressiveness: 'aggressive',
  focusAreas: ['functionality', 'performance'],
};

/**
 * Testing-focused configuration
 */
export const TESTING_CONFIG: AgentConfig = {
  maxSteps: 40,
  timeoutMs: 480000, // 8 minutes
  screenshotQuality: 85,
  enableVision: true,
  enableLearning: true,
  aggressiveness: 'balanced',
  focusAreas: ['functionality', 'usability', 'accessibility', 'performance'],
};

/**
 * Quick exploration configuration
 */
export const QUICK_CONFIG: AgentConfig = {
  maxSteps: 15,
  timeoutMs: 120000, // 2 minutes
  screenshotQuality: 70,
  enableVision: false,
  enableLearning: false,
  aggressiveness: 'aggressive',
  focusAreas: ['functionality'],
};

/**
 * Get configuration by name
 */
export function getConfigByName(name: string): AgentConfig {
  switch (name.toLowerCase()) {
    case 'conservative':
      return CONSERVATIVE_CONFIG;
    case 'aggressive':
      return AGGRESSIVE_CONFIG;
    case 'testing':
      return TESTING_CONFIG;
    case 'quick':
      return QUICK_CONFIG;
    default:
      return DEFAULT_AGENT_CONFIG;
  }
}

/**
 * Merge custom config with defaults
 */
export function mergeConfig(
  custom: Partial<AgentConfig>,
  base: AgentConfig = DEFAULT_AGENT_CONFIG
): AgentConfig {
  return {
    ...base,
    ...custom,
  };
}