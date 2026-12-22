/** The iframe code arrives after mount and replays `src` and `sandbox`: one frame only. */
import { afterEach, expect, it, vi } from 'vitest';
import './war-window.js';
import type { WarWindow } from './war-window.js';

afterEach(() => document.body.replaceChildren());

function attach(props: Partial<WarWindow>): WarWindow {
  const window_ = document.createElement('war-window');
  Object.assign(window_, { open: true, ...props });
  document.body.append(window_);
  return window_;
}

// First in the file, so the iframe code is not loaded yet.
it('creates the frame and sets its source once when the feature replays src and sandbox', async () => {
  const window_ = attach({ src: 'about:blank', sandbox: 'allow-scripts' });
  const frames: Node[] = [];
  const sources: string[] = [];
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'attributes') sources.push((record.target as Element).getAttribute('src')!);
      for (const node of record.addedNodes) if (node.nodeName === 'IFRAME') frames.push(node);
    }
  });
  observer.observe(window_.shadowRoot!, { subtree: true, childList: true, attributeFilter: ['src'] });
  // happy-dom disables frame pages, so the frame may already have turned into its error.
  await vi.waitFor(() => expect(frames.length).toBeGreaterThan(0));
  window_.requestUpdate('src', undefined);
  window_.requestUpdate('sandbox', undefined);
  await window_.updateComplete;
  observer.disconnect();
  expect(frames).toHaveLength(1);
  expect(sources.length).toBeLessThanOrEqual(1);
});
