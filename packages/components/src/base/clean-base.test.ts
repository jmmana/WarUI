/// <reference types="vite/client" />
import { html } from 'lit';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { pseudoLocalizeText as sliderPseudo } from '../components/slider/slider-i18n.js';
import { defaultTrueConverter as sliderConverter } from '../components/slider/slider-model.js';
import { defaultTrueConverter } from './converters.js';
import { setDevMode } from './dev-warn.js';
import { lookupMessage, registerMessages } from './messages.js';
import { pseudoLocalizeText } from './pseudo-localize.js';
import { defineWarElement } from './registration.js';
import { WarKitElement } from './war-kit-element.js';

class KitProbe extends WarKitElement {
  asText(): string[] {
    return ['one'];
  }

  override render() {
    return this.kit(html`<span>${this.text('kitEmpty')}</span>`);
  }
}

defineWarElement('kit-probe', KitProbe);

async function probe(attributes: Record<string, string> = {}) {
  const element = document.createElement('war-kit-probe') as KitProbe;
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

// Built at runtime: component sources hold no colour literals.
const brand = `#${(0x3366cc).toString(16)}`;

const shown = (element: KitProbe) =>
  element.shadowRoot?.querySelector('span')?.textContent;

afterEach(() => {
  document.body.replaceChildren();
  setDevMode(false);
  vi.restoreAllMocks();
});

describe('clean base element', () => {
  test('base and controller modules import no component, theme generator or catalog', () => {
    const sources = {
      ...import.meta.glob<string>('./*.ts', {
        query: '?raw',
        import: 'default',
        eager: true,
      }),
      ...import.meta.glob<string>('../controllers/**/*.ts', {
        query: '?raw',
        import: 'default',
        eager: true,
      }),
    };
    expect(Object.keys(sources)).toContain('./war-kit-element.ts');
    for (const [file, source] of Object.entries(sources)) {
      // LocalizeController keeps its `Messages`, which reads the per-component registry.
      if (file.endsWith('.test.ts') || file.endsWith('/localize-controller.ts'))
        continue;
      for (const statement of source.match(/^import[^;]*;/gms) ?? []) {
        expect(statement, file).not.toMatch(/components\//);
        if (statement.startsWith('import type')) continue;
        expect(statement, file).not.toMatch(
          /\b(createTheme|colorScale|exportTokens|Messages)\b/,
        );
      }
    }
  });

  test('the slider keeps exporting the helpers that moved to the base', () => {
    expect(sliderPseudo).toBe(pseudoLocalizeText);
    expect(sliderConverter).toBe(defaultTrueConverter);
  });

  test('looks texts up in the registry with an English fallback', () => {
    registerMessages('probe', 'en', {
      probeHello: 'Hello {name}',
      probeCount: {
        type: 'plural',
        argument: 'count',
        variants: { one: '# file', other: '# files' },
      },
    });
    registerMessages('probe', 'fr', { probeHello: 'Bonjour {name}' });
    expect(lookupMessage('probeHello', 'fr-CA', { name: 'Ada' })).toBe(
      'Bonjour Ada',
    );
    expect(lookupMessage('probeCount', 'fr', { count: 3 })).toBe('3 files');
    expect(lookupMessage('probeCount', 'en', { count: 1 })).toBe('1 file');
    expect(lookupMessage('probeMissing', 'en')).toBe('probeMissing');
  });

  test('keeps pseudo-localisation of built-in texts', async () => {
    const element = await probe({ 'pseudo-locale': '' });
    expect(shown(element)).toBe(
      pseudoLocalizeText('Nothing to show', { expand: true, accent: true }),
    );
  });

  test('shows Spanish on the first render once the locale module is imported', async () => {
    expect(shown(await probe({ lang: 'es' }))).toBe('Nothing to show');
    await import('../locales/es.js');
    expect(shown(await probe({ lang: 'es' }))).toBe('No hay nada que mostrar');
    expect(shown(await probe({ lang: 'en' }))).toBe('Nothing to show');
  });

  test('builds themes at runtime only with the runtime theme feature', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const plain = await probe({ brand });
    expect(plain.shadowRoot?.querySelector('.kit')?.getAttribute('style')).toBe(
      null,
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('features/runtime-theme'),
    );
    expect(() => plain.exportTokens()).toThrow(/features\/runtime-theme/);
    expect(() => plain.swatches(3)).toThrow(/features\/runtime-theme/);
    expect(() => KitProbe.createTheme({ color: brand })).toThrow(
      /features\/runtime-theme/,
    );

    await import('../features/runtime-theme.js');
    const themed = await probe({ brand });
    expect(
      themed.shadowRoot?.querySelector('.kit')?.getAttribute('style'),
    ).toContain('--');
    expect(themed.exportTokens()).toContain(':root');
    expect(themed.swatches(3)).toHaveLength(3);
    expect(
      Object.keys(KitProbe.createTheme({ color: brand }).tokens).length,
    ).toBeGreaterThan(0);
  });
});
