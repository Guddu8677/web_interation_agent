///<reference lib="dom" />

import { Page } from 'puppeteer';
import {
  PageState,
  DOMAnalysis,
  InteractiveElement,
  FormElement,
  LinkElement,
  PageStructure,
  PageMetrics,
} from '../types/Agent.types';
import { Logger } from '../utils/Logger';

export class PageAnalyzer {
  private logger = new Logger('PageAnalyzer');

  async analyze(page: Page, screenshot: Buffer | null): Promise<PageState> {
    this.logger.info('Starting page analysis...');

    try {
      const result = await page.evaluate(() => {
        const getText = (el: any) =>
          el?.textContent ? el.textContent.trim() : '';

        const interactiveElements: InteractiveElement[] = Array.from(
          document.querySelectorAll('button, input, textarea, select, a')
        ).map((el: any) => ({
          type: el.tagName.toLowerCase(),
          text: getText(el),
          selector: '',
          visible: !!el.offsetParent,
          clickable: el.tagName === 'A' || el.tagName === 'BUTTON',
          attributes: {},
          position: { x: 0, y: 0, width: 0, height: 0 },
        }));

        const forms: FormElement[] = Array.from(
          document.querySelectorAll('form')
        ).map((form: any) => ({
          selector: '',
          action: form.getAttribute('action') || '',
          method: form.getAttribute('method') || 'get',
          fields: Array.from(
            form.querySelectorAll('input, textarea, select')
          ).map((field: any) => ({
            name: field.getAttribute('name') || '',
            type: field.getAttribute('type') || 'text',
            required: field.hasAttribute('required'),
            placeholder: field.getAttribute('placeholder') || '',
            selector: '',
          })),
        }));

        const links: LinkElement[] = Array.from(
          document.querySelectorAll('a[href]')
        ).map((a: any) => ({
          href: a.getAttribute('href') || '',
          text: getText(a),
          selector: '',
          external:
            a.href.startsWith('http') &&
            !a.href.includes(location.hostname),
        }));

        const headings = Array.from(
          document.querySelectorAll('h1,h2,h3,h4,h5,h6')
        ).map((h: any) => ({
          level: Number(h.tagName[1]),
          text: getText(h),
          selector: '',
        }));

        const structure: PageStructure = {
          headings,
          navigation: [],
          mainContent:
            document.body?.innerText?.slice(0, 500) || '',
        };

        const metrics: PageMetrics = {
          loadTime: performance.now(),
          domContentLoaded: 0,
          firstContentfulPaint: 0,
          totalElements: document.querySelectorAll('*').length,
          jsErrors: [],
          consoleWarnings: [],
        };

        const dom: DOMAnalysis = {
          interactiveElements,
          forms,
          links,
          images: [],
          structure,
        };

        return {
          url: location.href,
          title: document.title,
          html: document.documentElement.outerHTML,
          dom,
          metrics,
          timestamp: Date.now(),
        };
      });

      return {
        ...result,
        screenshot: screenshot ? screenshot.toString('base64') : '',
      };
    } catch (err) {
      // ✅ NEVER CRASH HERE
      this.logger.warn('Page changed during analysis, returning fallback state');

      return {
        url: page.url(),
        title: '',
        html: '',
        dom: {
          interactiveElements: [],
          forms: [],
          links: [],
          images: [],
          structure: {
            headings: [],
            navigation: [],
            mainContent: '',
          },
        },
        metrics: {
          loadTime: 0,
          domContentLoaded: 0,
          firstContentfulPaint: 0,
          totalElements: 0,
          jsErrors: [],
          consoleWarnings: [],
        },
        timestamp: Date.now(),
        screenshot: screenshot ? screenshot.toString('base64') : '',
      };
    }
  }
}
