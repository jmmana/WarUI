// @vitest-environment node
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import { expect, it } from 'vitest';
import './war-kanban.js';

it('renders columns and cards on the server without the board code', async () => {
  const columns = [{ id: 'todo', title: 'To Do' }];
  const cards = [{ id: 'a', title: 'Alpha', columnId: 'todo' }];
  const markup = await collectResult(
    render(
      html`<war-kanban .columns=${columns} .cards=${cards}></war-kanban>`,
    ),
  );
  expect(markup).toContain('data-column-id="todo"');
  expect(markup).toContain('data-card-id="a"');
  expect(markup).toContain('Alpha');
});
