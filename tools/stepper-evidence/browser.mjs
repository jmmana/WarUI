import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

// Serve the repository with Vite first. All checker code is injected locally.
const origin = process.env.WAR_STEPPER_ORIGIN ?? 'http://127.0.0.1:4173';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    reducedMotion: 'reduce',
    locale: 'en-US',
    deviceScaleFactor: 1,
  });
  await page.goto(`${origin}/tools/stepper-evidence/fixture.html`);
  const results = [];
  for (const orientation of ['horizontal', 'vertical']) {
    for (const linear of [false, true]) {
      await page.evaluate(
        async ({ orientation, linear }) => {
          const stepper = document.querySelector('war-stepper');
          stepper.orientation = orientation;
          stepper.linear = linear;
          await stepper.updateComplete;
          await document.fonts.ready;
        },
        { orientation, linear },
      );
      const audit = await new AxeBuilder({ page })
        .include('war-stepper')
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze();
      results.push({ orientation, linear, audit });
    }
  }
  await mkdir('tools/stepper-evidence/results', { recursive: true });
  await writeFile(
    'tools/stepper-evidence/results/audit.json',
    JSON.stringify(results, null, 2),
  );
  if (
    results.some(
      ({ audit }) => audit.violations.length || audit.incomplete.length,
    )
  ) {
    throw new Error(
      'Stepper audit has violations or unresolved manual checks; inspect results/audit.json.',
    );
  }
} finally {
  await browser.close();
}
