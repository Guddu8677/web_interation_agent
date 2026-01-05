import puppeteer, { Browser, Page } from 'puppeteer';

export class BrowserManager {
  private browser!: Browser;
  private page!: Page;

  async initialize(headless: boolean = true) {
    this.browser = await puppeteer.launch({
      headless,
      defaultViewport: null,
    });

    this.page = await this.browser.newPage();
  }

  async navigateTo(url: string) {
    if (!this.page) throw new Error('Page not initialized');

    await this.page.goto(url, {
      waitUntil: 'networkidle2',
      timeout: 60000,
    });

    // ✅ Stabilization delay (CRITICAL)
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  async screenshot(): Promise<Buffer | null> {
    try {
      if (!this.page || this.page.isClosed()) return null;

      await new Promise(resolve => setTimeout(resolve, 200));

      return (await this.page.screenshot({ fullPage: true })) as Buffer;
    } catch {
      return null;
    }
  }

  getPage(): Page {
    if (!this.page) throw new Error('Page not initialized');
    return this.page;
  }

  async close() {
    try {
      if (this.browser) await this.browser.close();
    } catch {
      // ignore
    }
  }
}
