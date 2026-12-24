import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/video-player/*.ts',
  { eager: true },
);

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('video player examples', () => {
  for (const [path, { default: example }] of Object.entries(modules))
    it(`${example.featureId} renders a named player with controls`, async () => {
      // jsdom has no media stack.
      vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {});
      vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(
        () => {},
      );
      vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
      expect(path).toContain(example.featureId);
      const target = document.body.appendChild(document.createElement('div'));
      const values = Object.fromEntries(
        example.controls.map((control) => [control.name, control.default]),
      );
      await example.render(target, values);
      const player = target.querySelector('war-video-player')!;
      expect(
        player.shadowRoot!.querySelector('[role=region][aria-label]'),
      ).not.toBeNull();
      await vi.waitFor(
        () =>
          expect(
            player.shadowRoot!.querySelector('[part=controls]'),
          ).not.toBeNull(),
        { timeout: 5000 },
      );
    });
});
