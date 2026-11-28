/**
 * Playwright Screen Recorder for 9:16 Cinematic Clips
 * Records: Hero Scroll, Projects Browse, Talent Browse, Pro Activation
 * Output: /promo-generator/assets/clips/*.webm
 */

import { chromium, Browser, Page, BrowserContext } from 'playwright';
import * as fs from 'fs-extra';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface SceneRecordingConfig {
  name: string;
  url: string;
  viewport: { width: number; height: number };
  duration: number; // seconds
  scrollDistance?: number;
  scrollDuration?: number;
  interactions?: Array<{
    type: 'hover' | 'click' | 'scroll' | 'wait';
    selector?: string;
    x?: number;
    y?: number;
    duration?: number;
    delay?: number;
  }>;
  outputFile: string;
}

interface RecordingOptions {
  headless: boolean;
  fps: number;
  codec: string;
  bitrate: string;
  outputDir: string;
}

const DEFAULT_OPTIONS: RecordingOptions = {
  headless: true,
  fps: 30,
  codec: 'vp9',
  bitrate: '8M',
  outputDir: path.join(__dirname, '../assets/clips')
};

// Scene configurations for recording
const SCENES: SceneRecordingConfig[] = [
  {
    name: 'hero-scroll',
    url: 'http://localhost:3000', // Main landing page
    viewport: { width: 1080, height: 1920 },
    duration: 8,
    scrollDistance: 800,
    scrollDuration: 5000,
    interactions: [
      { type: 'wait', delay: 1000 },
      { type: 'hover', selector: '[data-testid="hero-cta-primary"]', duration: 500 },
      { type: 'hover', selector: '[data-testid="hero-cta-secondary"]', duration: 500 },
      { type: 'scroll', selector: 'body', x: 0, y: 800, duration: 5000 },
    ],
    outputFile: 'hero-scroll.webm'
  },
  {
    name: 'projects-browse',
    url: 'http://localhost:3000/projects',
    viewport: { width: 1080, height: 1920 },
    duration: 10,
    scrollDistance: 1200,
    scrollDuration: 7000,
    interactions: [
      { type: 'wait', delay: 1000 },
      { type: 'hover', selector: '[data-testid="filter-web"]', duration: 300 },
      { type: 'hover', selector: '[data-testid="filter-mobile"]', duration: 300 },
      { type: 'hover', selector: '[data-testid="filter-ai"]', duration: 300 },
      { type: 'scroll', selector: 'main', x: 0, y: 1200, duration: 7000 },
      { type: 'hover', selector: '[data-testid="project-card-0"]', duration: 800 },
      { type: 'hover', selector: '[data-testid="project-card-2"]', duration: 800 },
    ],
    outputFile: 'projects-browse.webm'
  },
  {
    name: 'talent-browse',
    url: 'http://localhost:3000/talent',
    viewport: { width: 1080, height: 1920 },
    duration: 12,
    scrollDistance: 0, // Horizontal scroll
    scrollDuration: 8000,
    interactions: [
      { type: 'wait', delay: 1000 },
      { type: 'hover', selector: '[data-testid="filter-frontend"]', duration: 300 },
      { type: 'hover', selector: '[data-testid="filter-backend"]', duration: 300 },
      { type: 'hover', selector: '[data-testid="filter-design"]', duration: 300 },
      // Horizontal scroll through talent cards
      { type: 'scroll', selector: '[data-testid="talent-carousel"]', x: 2400, y: 0, duration: 8000 },
      { type: 'hover', selector: '[data-testid="talent-card-0"]', duration: 1000 },
      { type: 'hover', selector: '[data-testid="talent-card-2"]', duration: 1000 },
      { type: 'hover', selector: '[data-testid="talent-card-5"]', duration: 1000 },
    ],
    outputFile: 'talent-browse.webm'
  },
  {
    name: 'pro-activation',
    url: 'http://localhost:3000/pro',
    viewport: { width: 1080, height: 1920 },
    duration: 15,
    scrollDistance: 1500,
    scrollDuration: 10000,
    interactions: [
      { type: 'wait', delay: 1500 },
      { type: 'hover', selector: '[data-testid="countdown-timer"]', duration: 2000 },
      { type: 'scroll', selector: 'body', x: 0, y: 500, duration: 3000 },
      { type: 'hover', selector: '[data-testid="benefit-0"]', duration: 800 },
      { type: 'hover', selector: '[data-testid="benefit-3"]', duration: 800 },
      { type: 'scroll', selector: 'body', x: 0, y: 1000, duration: 4000 },
      { type: 'hover', selector: '[data-testid="cta-button"]', duration: 1500 },
      { type: 'hover', selector: '[data-testid="testimonial-0"]', duration: 800 },
    ],
    outputFile: 'pro-activation.webm'
  }
];

/**
 * Initialize browser with optimal settings for recording
 */
async function launchBrowser(options: RecordingOptions): Promise<{ browser: Browser; context: BrowserContext }> {
  const browser = await chromium.launch({
    headless: options.headless,
    args: [
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--disable-setuid-sandbox',
      '--no-sandbox',
      '--disable-web-security',
      '--disable-features=IsolateOrigins,site-per-process',
      '--force-color-profile=srgb',
      '--disable-background-timer-throttling',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
      `--window-size=${options.viewport?.width || 1080},${options.viewport?.height || 1920}`
    ]
  });

  const context = await browser.newContext({
    viewport: { width: 1080, height: 1920 },
    deviceScaleFactor: 1,
    isMobile: false,
    hasTouch: false,
    recordVideo: {
      dir: options.outputDir,
      size: { width: 1080, height: 1920 }
    }
  });

  // Enable CDP for better control
  const cdpSession = await context.newCDPSession(await context.newPage());
  await cdpSession.send('Animation.setPlaybackRate', { playbackRate: 1 });

  return { browser, context };
}

/**
 * Perform smooth Lenis-compatible scroll
 */
async function smoothScroll(page: Page, selector: string, x: number, y: number, duration: number): Promise<void> {
  await page.evaluate(
    async ({ selector, x, y, duration }) => {
      const element = selector ? document.querySelector(selector) : window;
      if (!element) return;

      const startX = 'scrollLeft' in element ? element.scrollLeft : window.scrollX;
      const startY = 'scrollTop' in element ? element.scrollTop : window.scrollY;
      const targetX = startX + x;
      const targetY = startY + y;
      const startTime = performance.now();

      function easeOutCubic(t: number): number {
        return 1 - Math.pow(1 - t, 3);
      }

      function animate(currentTime: number) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeOutCubic(progress);

        const currentX = startX + (targetX - startX) * eased;
        const currentY = startY + (targetY - startY) * eased;

        if ('scrollLeft' in element) {
          element.scrollLeft = currentX;
          element.scrollTop = currentY;
        } else {
          window.scrollTo(currentX, currentY);
        }

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      }

      requestAnimationFrame(animate);
    },
    { selector, x, y, duration }
  );

  // Wait for scroll to complete
  await page.waitForTimeout(duration + 100);
}

/**
 * Perform hover with smooth movement
 */
async function smoothHover(page: Page, selector: string, duration: number): Promise<void> {
  const element = await page.$(selector);
  if (!element) {
    console.warn(`Element not found for hover: ${selector}`);
    return;
  }

  const box = await element.boundingBox();
  if (!box) return;

  // Move mouse smoothly to element center
  await page.mouse.move(
    box.x + box.width / 2,
    box.y + box.height / 2,
    { steps: 20 }
  );

  await page.waitForTimeout(duration);
}

/**
 * Record a single scene
 */
async function recordScene(
  context: BrowserContext,
  scene: SceneRecordingConfig,
  options: RecordingOptions
): Promise<string> {
  console.log(`\n🎬 Recording scene: ${scene.name}`);
  console.log(`   URL: ${scene.url}`);
  console.log(`   Duration: ${scene.duration}s`);
  console.log(`   Output: ${scene.outputFile}`);

  const page = await context.newPage();

  // Set up console/error listeners
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.warn(`   Console error: ${msg.text()}`);
    }
  });

  page.on('pageerror', error => {
    console.warn(`   Page error: ${error.message}`);
  });

  try {
    // Navigate to page
    await page.goto(scene.url, {
      waitUntil: 'networkidle',
      timeout: 30000
    });

    // Wait for initial render
    await page.waitForTimeout(1000);

    // Scroll to top
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);

    // Execute interactions
    for (const interaction of scene.interactions || []) {
      switch (interaction.type) {
        case 'wait':
          await page.waitForTimeout(interaction.delay || 1000);
          break;
        case 'hover':
          if (interaction.selector) {
            await smoothHover(page, interaction.selector, interaction.duration || 500);
          }
          break;
        case 'click':
          if (interaction.selector) {
            await page.click(interaction.selector, { delay: 100 });
            await page.waitForTimeout(interaction.delay || 500);
          }
          break;
        case 'scroll':
          await smoothScroll(
            page,
            interaction.selector || 'body',
            interaction.x || 0,
            interaction.y || 0,
            interaction.duration || 3000
          );
          break;
      }
    }

    // Wait for remaining duration
    const totalInteractionTime = (scene.interactions || []).reduce((sum, i) => sum + (i.duration || i.delay || 0), 0);
    const remainingTime = Math.max(0, scene.duration * 1000 - totalInteractionTime);
    if (remainingTime > 0) {
      await page.waitForTimeout(remainingTime);
    }

    // Close page to finalize video
    await page.close();

    // Find the recorded video file
    const outputPath = path.join(options.outputDir, scene.outputFile);
    const tempFiles = await fs.readdir(options.outputDir);
    const webmFile = tempFiles.find(f => f.endsWith('.webm') && f.includes(scene.name));

    if (webmFile) {
      const srcPath = path.join(options.outputDir, webmFile);
      await fs.move(srcPath, outputPath, { overwrite: true });
      console.log(`   ✅ Saved: ${outputPath}`);
      return outputPath;
    } else {
      throw new Error(`No video file found for scene: ${scene.name}`);
    }

  } catch (error) {
    await page.close();
    throw error;
  }
}

/**
 * Record all scenes
 */
export async function recordAllScenes(options: Partial<RecordingOptions> = {}): Promise<string[]> {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // Ensure output directory exists
  await fs.ensureDir(opts.outputDir);

  console.log('🚀 Starting Playwright screen recording session');
  console.log(`   Viewport: 1080x1920 (9:16)`);
  console.log(`   FPS: ${opts.fps}`);
  console.log(`   Codec: ${opts.codec}`);
  console.log(`   Output: ${opts.outputDir}`);

  const { browser, context } = await launchBrowser(opts);
  const recordedFiles: string[] = [];

  try {
    for (const scene of SCENES) {
      const file = await recordScene(context, scene, opts);
      recordedFiles.push(file);
    }

    console.log('\n✅ All scenes recorded successfully!');
    console.log(`   Files: ${recordedFiles.length}`);
    recordedFiles.forEach(f => console.log(`   - ${path.basename(f)}`));

    return recordedFiles;

  } finally {
    await context.close();
    await browser.close();
  }
}

/**
 * Main CLI entry point
 */
async function main() {
  const args = process.argv.slice(2);
  const headless = !args.includes('--headed');
  const sceneName = args.find(a => a.startsWith('--scene='))?.split('=')[1];

  try {
    if (sceneName) {
      const scene = SCENES.find(s => s.name === sceneName);
      if (!scene) {
        console.error(`Scene not found: ${sceneName}`);
        console.error(`Available scenes: ${SCENES.map(s => s.name).join(', ')}`);
        process.exit(1);
      }

      const { browser, context } = await launchBrowser({ ...DEFAULT_OPTIONS, headless });
      try {
        await recordScene(context, scene, { ...DEFAULT_OPTIONS, headless });
      } finally {
        await context.close();
        await browser.close();
      }
    } else {
      await recordAllScenes({ headless });
    }
  } catch (error) {
    console.error('❌ Recording failed:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { SCENES, DEFAULT_OPTIONS, RecordingOptions, SceneRecordingConfig };