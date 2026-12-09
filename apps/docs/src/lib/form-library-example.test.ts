import { afterEach, expect, it } from 'vitest';
import type { Example } from './examples.js';
import { formBindings } from './form-bindings.js';
import { libraries } from './form-library-example.js';

const modules = import.meta.glob<{ default: Example }>(
  [
    '../examples/list-box/LIST-A10-F06.ts',
    '../examples/range-slider/RANG-A10-F06.ts',
    '../examples/input-group/INPU-A10-F06.ts',
    '../examples/lightbox/LIGH-A10-F06.ts',
    '../examples/timeline/TIMEL-A10-F06.ts',
    '../examples/tour/TOUR-A10-F06.ts',
  ],
  { eager: true },
);

afterEach(() => document.body.replaceChildren());

for (const { default: example } of Object.values(modules)) {
  const binding =
    formBindings[
      example.element!.replace('war-', '') as keyof typeof formBindings
    ];
  for (const library of Object.keys(libraries))
    it(`${example.featureId} keeps ${library} and the element in step`, async () => {
      const target = document.body.appendChild(document.createElement('div'));
      await example.render(target, { library });
      const element = target.querySelector<
        HTMLElement & Record<string, unknown>
      >(example.element!)!;
      const state = () =>
        target.querySelector('[data-form-state]')!.textContent;
      const shows = (value: unknown, dirty: boolean) =>
        expect
          .poll(state)
          .toContain(`value ${JSON.stringify(value)}\ndirty ${dirty}`);
      const holds = (value: unknown) =>
        expect.poll(() => element[binding.prop]).toEqual(value);
      const [outside, reset] = target.querySelectorAll(':scope > button');

      await shows(binding.initial, false);
      await holds(binding.initial);

      // A change made in the component reaches the library.
      element[binding.prop] = binding.external;
      element.dispatchEvent(
        new CustomEvent(binding.event, {
          detail:
            binding.event === 'war-value-change'
              ? binding.external
              : { value: binding.external },
          bubbles: true,
        }),
      );
      await shows(binding.external, true);

      (reset as HTMLButtonElement).click();
      await shows(binding.initial, false);
      await holds(binding.initial);

      (outside as HTMLButtonElement).click();
      await shows(binding.external, true);
      await holds(binding.external);
    });
}
