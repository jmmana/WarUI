import { describe, expect, it, vi } from 'vitest';
import { renderToString } from '../../test-support/ssr-test.js';
import './full.js';

describe('war-workflow-designer server rendering', () => {
  it('renders the outline on the server', async () => {
    const markup = await renderToString({
      tag: 'war-workflow-designer',
      properties: {
        view: 'outline',
        value: {
          steps: [{ id: 's', type: 'start', label: 'Order received' }],
          connections: [],
        },
      },
    });
    expect(markup).toContain('outline-step');
    expect(markup).toContain('Order received');
  });
});

describe('war-workflow-designer in a form', () => {
  it('submits the flow as JSON with its form and is invalid while required and broken', async () => {
    const form = document.createElement('form');
    document.body.append(form);
    const internals = { setValidity: vi.fn(), setFormValue: vi.fn() };
    const prototype = HTMLElement.prototype as { attachInternals?: unknown };
    const original = prototype.attachInternals;
    prototype.attachInternals = () => internals;
    const element = document.createElement('war-workflow-designer');
    prototype.attachInternals = original;
    const validity = internals.setValidity;
    element.name = 'flow';
    element.required = true;
    element.view = 'outline';
    element.value = { steps: [{ id: 's', type: 'start' }], connections: [] };
    form.append(element);
    await element.updateComplete;
    await element.updateComplete;
    expect(validity.mock.lastCall!.slice(0, 2)).toEqual([
      { customError: true },
      'The workflow has problems.',
    ]);
    element.value = {
      steps: [
        { id: 's', type: 'start' },
        { id: 'e', type: 'end' },
      ],
      connections: [{ id: 'a', from: 's', to: 'e' }],
    };
    await element.updateComplete;
    expect(validity.mock.lastCall![0]).toEqual({});
    expect(internals.setFormValue.mock.lastCall![0]).toContain('"from":"s"');
  });
});
