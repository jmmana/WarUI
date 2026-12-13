import { expect, it } from 'vitest';
import {
  createRichTextCell,
  htmlToMarkdown,
  markdownToHtml,
  sanitizeRichText,
} from './rich-text-cell.js';

it('removes scripts, handlers and javascript links', () => {
  const out = sanitizeRichText(
    '<p onclick="x()">Hi</p><script>alert(1)</script><a href="javascript:alert(1)">bad</a><a href="https://a.test">ok</a>',
  );
  expect(out).not.toMatch(/script|onclick|javascript/);
  expect(out).toContain(
    '<a href="https://a.test" rel="noopener noreferrer">ok</a>',
  );
});
it('stores the configured format and round-trips formatting', () => {
  const md = createRichTextCell('', 'markdown');
  expect(md.save('<p><strong>Bold</strong> and <em>it</em></p>')).toBe(
    '**Bold** and *it*',
  );
  expect(markdownToHtml('**Bold** and *it*')).toBe(
    '<p><strong>Bold</strong> and <em>it</em></p>',
  );
  expect(htmlToMarkdown(markdownToHtml('# Title\n\n- one\n- two'))).toBe(
    '# Title\n\n- one\n- two',
  );
});
it('keeps the original on cancel and exposes plain text', () => {
  const cell = createRichTextCell('<p>Old</p>');
  expect(cell.cancel()).toBe('<p>Old</p>');
  cell.save('<h1>New</h1><ul><li>a</li></ul>');
  expect(cell.plain()).toBe('New a');
});
