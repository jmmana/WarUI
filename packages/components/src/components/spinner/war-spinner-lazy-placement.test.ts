import { afterEach, describe, expect, it } from 'vitest';
import { defineFeatures } from '../../base/features.js';
import { WarSpinner } from './war-spinner.js';

type Load = typeof WarSpinner.features.placement.load;

/** Defines a spinner whose `placement` feature downloads when the test says so. */
function defineGated(tag: string, fails: boolean) {
  const original = WarSpinner.features.placement;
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
      static override features = defineFeatures({
        ...WarSpinner.features,
        placement: { ...original, load },
      });
    },
  );
  return release;
}

function add(tag: string, attributes: Record<string, string>): WarSpinner {
  const spinner = document.createElement(tag) as WarSpinner;
  for (const [name, value] of Object.entries(attributes))
    spinner.setAttribute(name, value);
  document.body.append(spinner);
  return spinner;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 50));
const portal = () => document.body.querySelector('[data-war-spinner-portal]');
const card = () => {
  const target = document.createElement('div');
  target.id = 'card';
  document.body.append(target);
  return target;
};

describe('war-spinner before and without its placement feature', () => {
  afterEach(() => document.body.replaceChildren());

  it('moves to the portal and follows the anchor once the code arrives', async () => {
    const release = defineGated('war-spinner-late', false);
    card();
    const spinner = add('war-spinner-late', { anchor: '#card', portal: '' });
    await settle();
    expect(portal()).toBeNull();
    release();
    await spinner.updateComplete;
    expect(portal()?.shadowRoot?.querySelector('.anchored')).not.toBeNull();
    expect(spinner.getAttribute('aria-controls')).toBe('card');
    expect(spinner.style.getPropertyValue('--war-spinner-anchor-top')).not.toBe('');
  });

  it('draws in place when the code cannot be downloaded', async () => {
    const release = defineGated('war-spinner-failed', true);
    card();
    const spinner = add('war-spinner-failed', { anchor: '#card', portal: '' });
    release();
    await settle();
    await spinner.updateComplete;
    expect(portal()).toBeNull();
    expect(spinner.shadowRoot?.querySelector('.anchored')).not.toBeNull();
  });

  it('adds nothing to the page when removed while the code loads', async () => {
    const release = defineGated('war-spinner-gone', false);
    card();
    const spinner = add('war-spinner-gone', { anchor: '#card', portal: '' });
    await settle();
    spinner.remove();
    release();
    await settle();
    expect(portal()).toBeNull();
    expect(spinner.style.getPropertyValue('--war-spinner-anchor-top')).toBe('');
  });
});
