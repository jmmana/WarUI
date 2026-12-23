import { afterEach, expect, it, vi } from 'vitest';
import { WarResizableBox } from './war-resizable-box.js';

afterEach(() => document.body.replaceChildren());

async function make(parent: Element): Promise<WarResizableBox> {
  const box = new WarResizableBox();
  parent.append(box);
  await box.updateComplete;
  return box;
}

it('loads the config element only for a box inside one', async () => {
  const load = vi.spyOn(WarResizableBox.features.provider, 'load');
  await make(document.body);
  expect(load).not.toHaveBeenCalled();
  expect(customElements.get('war-ui-config')).toBeUndefined();
});

it('follows a change of the config made after the load', async () => {
  const config = document.createElement('war-ui-config');
  config.setAttribute('density', 'compact');
  document.body.append(config);
  const box = await make(config);
  expect(customElements.get('war-ui-config')).toBeDefined();
  expect(box.density).toBe('compact');
  config.setAttribute('density', 'spacious');
  expect(box.density).toBe('spacious');
});
