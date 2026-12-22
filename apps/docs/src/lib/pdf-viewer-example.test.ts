import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/pdf-viewer/*.ts',
  { eager: true },
);

// pdf.js needs a real canvas and worker: the examples get a small stand-in.
vi.mock('./pdfjs-engine.js', () => ({
  createPdfjsEngine: () => ({
    open: async () => ({
      pageCount: 6,
      getPage: async () => ({
        width: 595,
        height: 842,
        render: async () => {},
      }),
      destroy: () => {},
    }),
  }),
}));
vi.mock('pdfjs-dist', () => ({ GlobalWorkerOptions: {} }));
vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', () => ({ default: '' }));

afterEach(() => {
  document.body.innerHTML = '';
});

describe('pdf viewer examples', () => {
  for (const [path, { default: example }] of Object.entries(modules))
    it(`${example.featureId} renders a named viewer with a toolbar`, async () => {
      expect(path).toContain(example.featureId);
      const target = document.body.appendChild(document.createElement('div'));
      const values = Object.fromEntries(
        example.controls.map((control) => [control.name, control.default]),
      );
      await example.render(target, values);
      const viewer = target.querySelector('war-pdf-viewer')!;
      expect(
        viewer.shadowRoot!.querySelector('[role=region][aria-label]'),
      ).not.toBeNull();
      await vi.waitFor(
        () =>
          expect(
            viewer.shadowRoot!.querySelector('[role=toolbar]'),
          ).not.toBeNull(),
        { timeout: 5000 },
      );
    });
});
