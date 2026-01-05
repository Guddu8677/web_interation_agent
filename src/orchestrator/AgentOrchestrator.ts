import { BrowserManager } from '../core/BrowserManager';
import { PageAnalyzer } from '../core/PageAnalyzer';
import { ActionExecutor } from '../core/ActionExecutor';
import { DecisionAgent } from '../agents/DecisionAgent';
import { StrategyAgent } from '../agents/StrategyAgent';
import { InsightAgent } from '../agents/InsightAgent';
import { ConversationMemory } from '../memory/ConversationMemory';
import { StateMemory } from '../memory/StateMemory';
import { LearningMemory } from '../memory/LearningMemory';
import { Logger } from '../utils/Logger';
import { ErrorHandler } from '../utils/ErrorHandler';
import { AgentConfig, ConversationEntry } from '../types/Agent.types';
import { DEFAULT_AGENT_CONFIG } from '../config/agent.config';

export class AgentOrchestrator {
  private browserManager = new BrowserManager();
  private pageAnalyzer = new PageAnalyzer();
  private actionExecutor = new ActionExecutor(
    this.browserManager,
    this.pageAnalyzer
  );

  private decisionAgent: DecisionAgent;
  private strategyAgent: StrategyAgent;
  private insightAgent: InsightAgent;

  private conversationMemory: ConversationMemory;
  private stateMemory = new StateMemory();
  private learningMemory = new LearningMemory();

  private errorHandler = new ErrorHandler();
  private logger = new Logger('Orchestrator');
  private config: AgentConfig;

  constructor(goal: string, apiKey: string, config: Partial<AgentConfig> = {}) {
    this.decisionAgent = new DecisionAgent(apiKey);
    this.strategyAgent = new StrategyAgent(apiKey);
    this.insightAgent = new InsightAgent(apiKey);

    this.conversationMemory = new ConversationMemory(goal);
    this.config = { ...DEFAULT_AGENT_CONFIG, ...config };
  }

  async run(startUrl: string, headless = false): Promise<void> {
    this.logger.info('Agent execution started');
    this.errorHandler.getStats();

    try {
      await this.browserManager.initialize(headless);
      await this.browserManager.navigateTo(startUrl);

      // ---- INITIAL STATE ----
      const initialScreenshot = await this.browserManager.screenshot();
      const initialState = await this.pageAnalyzer.analyze(
        this.browserManager.getPage(),
        initialScreenshot
      );

      this.stateMemory.store(initialState);

      const strategy = await this.strategyAgent.createStrategy(
        this.conversationMemory.getContext().goal,
        initialState
      );

      let stepCount = 0;

      while (stepCount < this.config.maxSteps) {
        await this.sleep(1000); // ✅ DOM stabilization

        const screenshot = await this.browserManager.screenshot();
        const state = await this.pageAnalyzer.analyze(
          this.browserManager.getPage(),
          screenshot
        );

        this.stateMemory.store(state);

        const action = await this.decisionAgent.decideNextAction(
          state,
          this.conversationMemory.getContext().goal,
          strategy,
          this.conversationMemory.getAllActions()
        );

        const result = await this.actionExecutor.execute(action);

        if (this.config.enableLearning) {
          this.learningMemory.record(action, result, state.url);
        }

        const entry: ConversationEntry = {
          timestamp: Date.now(),
          state,
          action,
          result,
          insights: [],
        };

        this.conversationMemory.addEntry(entry);

        if (action.type === 'complete') break;
        stepCount++;
      }

      const insights = await this.insightAgent.generateInsights(
        this.conversationMemory.getContext().history
      );

      await this.generateReport(insights);
    } finally {
      await this.browserManager.close();
    }
  }

  private async generateReport(_insights: any[]): Promise<void> {}

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
