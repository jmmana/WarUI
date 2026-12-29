// @vitest-environment node
import '../../ssr.js';
import { html } from 'lit';
import { expect, it } from 'vitest';
import { renderToString } from '../../test-support/ssr-test.js';
import './war-dashboard-layout.js';

const items = [
  { id: 'locked', x: 0, y: 0, w: 3, h: 2, locked: true },
  { id: 'fixed', x: 3, y: 0, w: 3, h: 2, static: true },
  { id: 'free', x: 6, y: 0, w: 3, h: 2 },
];

/** The opening tag of one panel in the server markup. */
const tile = (markup: string, id: string): string =>
  new RegExp(`<section[^>]*data-id="${id}"[^>]*>`).exec(markup)![0];

it('renders locked and static panels on the server', async () => {
  const markup = await renderToString(
    html`<war-dashboard-layout .items=${items}></war-dashboard-layout>`,
  );
  for (const id of ['locked', 'fixed']) {
    expect(tile(markup, id)).toContain('data-locked');
    expect(tile(markup, id)).toContain('aria-disabled="true"');
  }
  for (const state of ['data-locked', 'aria-disabled', 'data-editing'])
    expect(tile(markup, 'free')).not.toContain(state);
  for (const state of ['data-editing', 'data-selected', 'data-dragging'])
    expect(tile(markup, 'locked')).not.toContain(state);
  expect(markup).not.toContain('data-edit-mode');
});

it('renders the editing states of an editable dashboard on the server', async () => {
  const markup = await renderToString(
    html`<war-dashboard-layout
      editable
      .items=${items}
    ></war-dashboard-layout>`,
  );
  expect(markup).toMatch(/<div[^>]*class="grid war-dash"[^>]*data-edit-mode/);
  expect(tile(markup, 'free')).toContain('data-editing');
  expect(tile(markup, 'locked')).not.toContain('data-editing');
  expect(tile(markup, 'fixed')).not.toContain('data-editing');
});
