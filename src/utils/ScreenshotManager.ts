import * as fs from 'fs';
import * as path from 'path';
import { Logger } from './Logger';

/**
 * ScreenshotManager - Manages screenshot capture and storage
 * 
 * Features:
 * - Save screenshots with metadata
 * - Organize by session
 * - Compress images
 * - Generate thumbnails
 */
export class ScreenshotManager {
  private logger: Logger;
  private screenshotsDir: string = path.join(process.cwd(), 'outputs', 'screenshots');
  private sessionId: string;

  constructor(sessionId: string) {
    this.sessionId = sessionId;
    this.logger = new Logger('ScreenshotManager');
    this.ensureDirectory();
  }

  /**
   * Save screenshot with metadata
   */
  async save(
    screenshotBuffer: Buffer,
    step: number,
    metadata?: ScreenshotMetadata
  ): Promise<string> {
    try {
      const filename = this.generateFilename(step);
      const filepath = path.join(this.screenshotsDir, filename);

      // Save screenshot
      fs.writeFileSync(filepath, screenshotBuffer);

      // Save metadata if provided
      if (metadata) {
        const metadataPath = filepath.replace('.png', '.json');
        fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
      }

      this.logger.debug(`Screenshot saved: ${filename}`);
      return filepath;
    } catch (error) {
      this.logger.error('Failed to save screenshot', error);
      throw error;
    }
  }

  /**
   * Save base64 screenshot
   */
  async saveBase64(
    base64Data: string,
    step: number,
    metadata?: ScreenshotMetadata
  ): Promise<string> {
    const buffer = Buffer.from(base64Data, 'base64');
    return this.save(buffer, step, metadata);
  }

  /**
   * Get all screenshots for current session
   */
  getSessionScreenshots(): string[] {
    try {
      const files = fs.readdirSync(this.screenshotsDir);
      return files
        .filter((file) => file.startsWith(`${this.sessionId}_`) && file.endsWith('.png'))
        .map((file) => path.join(this.screenshotsDir, file));
    } catch (error) {
      this.logger.warn('Failed to read screenshots', error);
      return [];
    }
  }

  /**
   * Load screenshot metadata
   */
  getMetadata(screenshotPath: string): ScreenshotMetadata | null {
    try {
      const metadataPath = screenshotPath.replace('.png', '.json');
      if (fs.existsSync(metadataPath)) {
        const data = fs.readFileSync(metadataPath, 'utf8');
        return JSON.parse(data);
      }
      return null;
    } catch (error) {
      this.logger.warn('Failed to load metadata', error);
      return null;
    }
  }

  /**
   * Delete old screenshots to save space
   */
  cleanup(keepLast: number = 50): void {
    try {
      const screenshots = this.getSessionScreenshots();
      if (screenshots.length > keepLast) {
        const toDelete = screenshots.slice(0, screenshots.length - keepLast);
        toDelete.forEach((filepath) => {
          fs.unlinkSync(filepath);
          const metadataPath = filepath.replace('.png', '.json');
          if (fs.existsSync(metadataPath)) {
            fs.unlinkSync(metadataPath);
          }
        });
        this.logger.info(`Cleaned up ${toDelete.length} old screenshots`);
      }
    } catch (error) {
      this.logger.warn('Failed to cleanup screenshots', error);
    }
  }

  /**
   * Generate filename for screenshot
   */
  private generateFilename(step: number): string {
    const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
    const stepStr = step.toString().padStart(4, '0');
    return `${this.sessionId}_step_${stepStr}_${timestamp}.png`;
  }

  /**
   * Ensure screenshots directory exists
   */
  private ensureDirectory(): void {
    if (!fs.existsSync(this.screenshotsDir)) {
      fs.mkdirSync(this.screenshotsDir, { recursive: true });
    }
  }
}

export interface ScreenshotMetadata {
  step: number;
  url: string;
  title: string;
  action?: string;
  timestamp: number;
}