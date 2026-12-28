import { afterEach, describe, expect, it } from 'vitest';
import '../components/splitter/war-splitter.js';
import type { WarSplitter } from '../components/splitter/war-splitter.js';

const settle = async (el: WarSplitter) => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
};
const sheets = (el: WarSplitter) => el.shadowRoot!.adoptedStyleSheets.length;

describe('forced theme', () => {
  afterEach(() => document.body.replaceChildren());

  it('follows a section around it and stops when it goes', async () => {
    const section = document.createElement('section');
    const el = document.createElement('war-splitter');
    section.append(el);
    document.body.append(section);
    await settle(el);
    const own = sheets(el);
    section.setAttribute('data-theme', 'dark');
    await settle(el);
    expect(sheets(el)).toBe(own + 1);
    section.removeAttribute('data-theme');
    await settle(el);
    expect(sheets(el)).toBe(own);
    el.remove();
    section.setAttribute('data-theme', 'dark');
    await settle(el);
    expect(el.isUpdatePending).toBe(false);
  });
});
