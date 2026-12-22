import { expect, it } from 'vitest';
import './war-anchor.js';

it('resolves updateComplete only when a list that loaded late is drawn', async () => {
  const heading = document.createElement('h2');
  heading.id = 'alpha';
  const el = document.createElement('war-anchor');
  document.body.append(heading, el);
  await el.updateComplete;
  await new Promise((done) => setTimeout(done, 20));
  el.items = [{ id: 'alpha', label: 'Alpha' }];
  await el.updateComplete;
  expect(el.shadowRoot!.innerHTML).toContain('Alpha');
  document.body.replaceChildren();
});
