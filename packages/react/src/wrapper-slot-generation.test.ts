import { describe, expect, it } from 'vitest';
import { renderReact } from '../../../tools/wrapper-gen/react.ts';
import type { ElementModel } from '../../../tools/wrapper-gen/model.ts';

const model: ElementModel = {
  name: 'WarSpinner',
  tag: 'war-spinner',
  properties: [{ name: 'spinning', type: 'boolean' }],
  events: [],
  slots: ['label', 'indicator'],
  formAssociated: false,
};

describe('React wrapper named slots', () => {
  it('generates typed content props and forwards each value to its named slot', () => {
    const output = renderReact(model);

    expect(output).toContain('type ReactNode');
    expect(output).toContain('labelContent?: ReactNode;');
    expect(output).toContain('indicatorContent?: ReactNode;');
    expect(output).toContain('slot: "label"');
    expect(output).toContain('slot: "indicator"');
    expect(output).toContain("createElement('span'");
  });

  it('keeps generated wrappers without named slots unchanged', () => {
    const output = renderReact({ ...model, slots: [] });

    expect(output).not.toContain('ReactNode');
    expect(output).not.toContain('Content?:');
  });
});
