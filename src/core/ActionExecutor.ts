import { Page } from 'puppeteer';

import { AgentAction, ActionResult } from '../types/Agent.types';
import { Logger } from '../utils/Logger';
import { BrowserManager } from './BrowserManager';
import { PageAnalyzer } from './PageAnalyzer';

export class ActionExecutor {
  private logger: Logger;
  private browserManager: BrowserManager;
  private pageAnalyzer: PageAnalyzer;

  constructor(browserManager: BrowserManager, pageAnalyzer: PageAnalyzer) {
    this.browserManager = browserManager;
    this.pageAnalyzer = pageAnalyzer;
    this.logger = new Logger('ActionExecutor');
  }

  async execute(action: AgentAction): Promise<ActionResult> {
    const startTime = Date.now();
    this.logger.info(`Executing action: ${action.type} ${action.target || ''}`);

    try {
      const page = this.browserManager.getPage();

      switch (action.type) {
        case 'navigate':
          await this.executeNavigate(action);
          break;
        case 'click':
          await this.executeClick(action, page);
          break;
        case 'type':
          await this.executeType(action, page);
          break;
        case 'select':
          await this.executeSelect(action, page);
          break;
        case 'scroll':
          await this.executeScroll(action, page);
          break;
        case 'wait':
          await this.executeWait(action, page);
          break;
        case 'screenshot':
        case 'analyze':
          break;
        case 'complete':
          this.logger.info('Goal marked as complete');
          break;
        default:
          throw new Error(`Unknown action type: ${action.type}`);
      }

      const screenshot = await this.browserManager.screenshot();
      const stateAfter = await this.pageAnalyzer.analyze(page, screenshot);

      return {
        success: true,
        action,
        stateAfter,
        duration: Date.now() - startTime,
      };
    } catch (error) {
      this.logger.error(`Action failed: ${action.type}`, error);

      const screenshot = await this.browserManager.screenshot();
      const page = this.browserManager.getPage();
      const stateAfter = await this.pageAnalyzer.analyze(page, screenshot);

      return {
        success: false,
        action,
        stateAfter,
        errors: [error instanceof Error ? error.message : String(error)],
        duration: Date.now() - startTime,
      };
    }
  }

  private async executeNavigate(action: AgentAction): Promise<void> {
    if (!action.target) throw new Error('Navigate action requires target URL');
    await this.browserManager.navigateTo(action.target);
    await this.sleep(1000);
  }

  private async executeClick(action: AgentAction, page: Page): Promise<void> {
    if (!action.target) throw new Error('Click action requires target');

    const element = await this.findElement(action.target, page);
    if (!element) throw new Error(`Element not found: ${action.target}`);

    await element.evaluate((el: any) => el.scrollIntoView());
    await this.sleep(300);

    await element.click();
    await this.sleep(500);
  }

  private async executeType(action: AgentAction, page: Page): Promise<void> {
    if (!action.target) throw new Error('Type action requires target');
    if (!action.value) throw new Error('Type action requires value');

    const element = await this.findElement(action.target, page);
    if (!element) throw new Error(`Element not found: ${action.target}`);

    await element.click({ clickCount: 3 });
    await page.keyboard.press('Backspace');

    await element.type(action.value, { delay: 50 });
    await this.sleep(300);
  }

  private async executeSelect(action: AgentAction, page: Page): Promise<void> {
    if (!action.target) throw new Error('Select action requires target');
    if (!action.value) throw new Error('Select action requires value');

    await page.select(action.target, action.value);
    await this.sleep(300);
  }

  private async executeScroll(action: AgentAction, page: Page): Promise<void> {
    const target = action.target || 'down';

    if (target === 'up') {
      await page.evaluate(() => window.scrollBy(0, -500));
    } else if (target === 'down') {
      await page.evaluate(() => window.scrollBy(0, 500));
    } else {
      const element = await this.findElement(target, page);
      if (element) {
        await element.evaluate((el: any) => el.scrollIntoView());
      }
    }

    await this.sleep(500);
  }

  private async executeWait(action: AgentAction, page: Page): Promise<void> {
    if (!action.target) {
      await this.sleep(1000);
      return;
    }

    const ms = parseInt(action.target);
    if (!isNaN(ms)) {
      await this.sleep(ms);
      return;
    }

    try {
      await page.waitForSelector(action.target, { timeout: 5000 });
    } catch {
      this.logger.warn(`Timeout waiting for selector: ${action.target}`);
    }
  }

  private async findElement(target: string, page: Page): Promise<any> {
    // Strategy 1: Direct selector
    try {
      const el = await page.$(target);
      if (el) return el;
    } catch {}

    // Strategy 2: Text search (no $x)
    try {
      const handle = await page.evaluateHandle((text) => {
        return Array.from(document.querySelectorAll('*'))
          .find(el => el.textContent?.toLowerCase().includes(text.toLowerCase())) || null;
      }, target);

      const element = handle.asElement();
      if (element) return element;
    } catch {}

    // Strategy 3: Input by placeholder or name
    try {
      const byPlaceholder = await page.$(`input[placeholder*="${target}" i]`);
      if (byPlaceholder) return byPlaceholder;

      const byName = await page.$(`input[name*="${target}" i]`);
      if (byName) return byName;
    } catch {}

    return null;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
