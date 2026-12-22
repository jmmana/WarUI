import type { Page } from '@playwright/test';

/** WebKit logs this on slow machines when a preloaded file is used late; it says nothing about the page. */
const PRELOAD_NOTICE = 'was preloaded using link preload but not used within';

/** Collects the console errors, console warnings and uncaught exceptions of a page. */
export function watchPageErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    const isProblem = message.type() === 'error' || message.type() === 'warning';
    if (isProblem && !message.text().includes(PRELOAD_NOTICE))
      errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  return errors;
}
