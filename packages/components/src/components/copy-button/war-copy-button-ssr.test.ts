// @vitest-environment node

import { describe, expect, test } from 'vitest';
import {
  WarCopyButton,
  defineWarCopyButton,
  renderCopyButtonToString,
} from './exports.js';

describe('COPY-A08-F07 Node/Edge SSR safety', () => {
  test('evaluates cleanly in Node without window or document and registers idempotently', () => {
    expect(typeof (globalThis as { window?: unknown }).window).toBe(
      'undefined',
    );
    expect(typeof (globalThis as { document?: unknown }).document).toBe(
      'undefined',
    );
    expect(typeof WarCopyButton).toBe('function');
    expect(defineWarCopyButton('edge-ssr-copy-button')).toBe(
      'edge-ssr-copy-button',
    );
  });

  test('renderCopyButtonToString emits Declarative Shadow DOM with localized accessible name', () => {
    const en = renderCopyButtonToString({
      value: 'hello',
      size: 'lg',
      variant: 'outlined',
      locale: 'en',
    });
    expect(en).toContain('<template shadowrootmode="open">');
    expect(en).toContain('value="hello"');
    expect(en).toContain('size="lg"');
    expect(en).toContain('variant="outlined"');
    expect(en).toContain('aria-label="Copy"');
    expect(en).toContain('dir="ltr"');

    const es = renderCopyButtonToString({
      value: 'hola',
      locale: 'es',
    });
    expect(es).toContain('aria-label="Copiar"');
    expect(es).toContain('<slot>Copiar</slot>');

    const ar = renderCopyButtonToString({
      value: 'مرحبا',
      locale: 'ar',
    });
    expect(ar).toContain('dir="rtl"');
    expect(ar).toContain('aria-label="نسخ"');
  });
});
