// @vitest-environment node
import '../../ssr.js';
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import './full.js';

const events = [
  { id: 'a', title: 'Check-up', start: '2026-03-03T09:00:00Z' },
];

describe('war-scheduler server rendering', () => {
  it('renders each view with its events and without a document', async () => {
    for (const view of ['week', 'month', 'agenda']) {
      const markup = await collectResult(
        render(
          html`<war-scheduler
            .view=${view}
            .date=${'2026-03-03'}
            .timeZone=${'UTC'}
            .events=${events}
          ></war-scheduler>`,
        ),
      );
      expect(markup).toContain('shadowrootmode');
      expect(markup).toContain('data-key="a"');
    }
  });
});
