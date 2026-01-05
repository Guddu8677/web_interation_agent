import { PageState, AgentStrategy } from '../types/Agent.types';

export class StrategyAgent {
  constructor(_apiKey: string) {
    // apiKey intentionally unused for now
  }

  async createStrategy(
    goal: string,
    _state: PageState
  ): Promise<AgentStrategy> {
    return {
      goal,
      steps: [],
      alternativePaths: [],
      estimatedSteps: 0,
      complexity: 'simple',
    };
  }
}
