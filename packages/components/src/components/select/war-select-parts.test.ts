import { afterEach, describe, expect, it } from 'vitest';
import { $, create, settle } from './select-test-kit.js';

afterEach(() => document.body.replaceChildren());

describe('WarSelect part overrides', () => {
  it('SELE-A17-F11 appends classes per part and removes old ones', async () => {
    const el = await create({ classNames: { trigger: 'mod-trigger' } });
    expect($(el, 'trigger').classList.contains('mod-trigger')).toBe(true);
    el.classNames = { trigger: 'other' };
    await settle(el);
    const trigger = $(el, 'trigger');
    expect(trigger.classList.contains('mod-trigger')).toBe(false);
    expect(trigger.classList.contains('other')).toBe(true);
  });

  it('SELE-A17-F12 sets styles per part through the CSSOM', async () => {
    const el = await create({
      partStyles: { trigger: { '--probe': '4px' } },
    });
    const trigger = $(el, 'trigger');
    expect(trigger.style.getPropertyValue('--probe')).toBe('4px');
    expect(trigger.hasAttribute('style')).toBe(true);
    el.partStyles = {};
    await settle(el);
    expect(trigger.style.getPropertyValue('--probe')).toBe('');
  });
});
