import { afterEach, describe, expect, it } from 'vitest';
import { renderQueryBuilder } from './query-builder-example.js';

const modules = import.meta.glob<{
  default: import('./examples.js').Example;
}>('../examples/query-builder/*.ts', { eager: true });

afterEach(() => (document.body.innerHTML = ''));

describe('query builder examples', () => {
  it('shows the query under the builder and after a change', async () => {
    const target = document.body.appendChild(document.createElement('div'));
    const builder = await renderQueryBuilder(target, {});
    builder.clear();
    expect(target.querySelector('pre')!.textContent).toContain('"items": []');
  });

  it.each(Object.entries(modules))('renders %s', async (path, module) => {
    const example = module.default;
    expect(path).toContain(example.featureId);
    const target = document.body.appendChild(document.createElement('div'));
    const values = Object.fromEntries(
      example.controls.map((control) => [control.name, control.default]),
    );
    await example.render(target, values);
    expect(target.querySelector('war-query-builder')).not.toBeNull();
  });
});
