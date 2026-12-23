import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineFeatures } from '../../base/features.js';
import { WarSpinner } from './war-spinner.js';

type Load = typeof WarSpinner.features.diagnostics.load;

/** Defines a spinner whose diagnostics download when the test says so. */
function defineGated(tag: string, fails: boolean) {
  const original = WarSpinner.features.diagnostics;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  const load: Load = async () => {
    await gate;
    if (fails) throw new Error('chunk failed');
    return original.load();
  };
  customElements.define(
    tag,
    class extends WarSpinner {
      static override diagnosticsEnabled = true;
      static override features = defineFeatures({
        ...WarSpinner.features,
        diagnostics: { ...original, load },
      });
    },
  );
  return release;
}

/** A spinner with one mistake: `announce` on a decorative spinner. */
function add(tag: string, codes: string[]): WarSpinner {
  const spinner = document.createElement(tag) as WarSpinner;
  spinner.setAttribute('decorative', '');
  spinner.setAttribute('announce', '');
  spinner.addEventListener('war-spinner-diagnostics', (event) =>
    codes.push((event as CustomEvent<{ code: string }>).detail.code),
  );
  document.body.append(spinner);
  return spinner;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

describe('war-spinner before and without its diagnostics', () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it('reports a mistake once the code arrives', async () => {
    const release = defineGated('war-spinner-diag-late', false);
    const codes: string[] = [];
    const spinner = add('war-spinner-diag-late', codes);
    await settle();
    expect(codes).toEqual([]);
    release();
    await settle();
    await spinner.updateComplete;
    expect(codes).toContain('decorative-announce');
    expect(codes.length).toBe(new Set(codes).size);
  });

  it('keeps working when the code cannot be downloaded', async () => {
    const release = defineGated('war-spinner-diag-failed', true);
    const codes: string[] = [];
    const spinner = add('war-spinner-diag-failed', codes);
    release();
    await settle();
    await spinner.updateComplete;
    expect(codes).toEqual([]);
    expect(spinner.diagnostics().warnings).toEqual([]);
    expect(spinner.shadowRoot?.childElementCount).toBeGreaterThan(0);
  });

  it('reports nothing when removed while the code loads', async () => {
    const release = defineGated('war-spinner-diag-gone', false);
    const codes: string[] = [];
    const spinner = add('war-spinner-diag-gone', codes);
    await settle();
    spinner.remove();
    release();
    await settle();
    expect(codes).toEqual([]);
  });
});
