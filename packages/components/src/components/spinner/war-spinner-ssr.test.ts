// @vitest-environment node

import { describe, expect, test } from 'vitest';
import {
  WarSpinner,
  defineWarSpinner,
  renderSpinnerToString,
} from './exports.js';

describe('SPIN-A08-F08 Node/Edge SSR safety', () => {
  test('evaluates cleanly in Node without window or document and registers idempotently', () => {
    expect(typeof (globalThis as { window?: unknown }).window).toBe('undefined');
    expect(typeof (globalThis as { document?: unknown }).document).toBe(
      'undefined',
    );
    expect(typeof WarSpinner).toBe('function');
    expect(defineWarSpinner('edge-ssr-spinner')).toBe('edge-ssr-spinner');
  });

  test('renderSpinnerToString emits Declarative Shadow DOM with exact preset dimensions and ARIA', () => {
    const lg = renderSpinnerToString({
      size: 'lg',
      variant: 'ring' as never,
      label: 'Loading feed...',
    });
    expect(lg).toContain('<template shadowrootmode="open">');
    expect(lg).toContain('--war-spinner-size:3rem');
    expect(lg).toContain('inline-size:3rem;block-size:3rem');
    expect(lg).toContain('prefers-reduced-motion: reduce');
    expect(lg).toContain('role="status"');
    expect(lg).toContain('aria-label="Loading feed..."');

    const progress = renderSpinnerToString({
      size: 'xs',
      determinate: true,
      value: 75,
      locale: 'es',
    });
    expect(progress).toContain('--war-spinner-size:1rem');
    expect(progress).toContain('role="progressbar"');
    expect(progress).toContain('aria-valuenow="75"');
    expect(progress).toContain('aria-label="Progreso"');
    expect(progress).toContain('stroke-dasharray:75 100');
  });
});
