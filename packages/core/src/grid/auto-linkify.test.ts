import { describe, expect, it } from 'vitest';
import { linkifyGridText } from './auto-linkify.js';

describe('auto linkify', () => {
  it('links urls and trims trailing punctuation', () => {
    expect(linkifyGridText('see https://a.test/x.')).toEqual([
      { text: 'see ' },
      { text: 'https://a.test/x', href: 'https://a.test/x' },
      { text: '.' },
    ]);
  });
  it('honours domain allow list and email flag', () => {
    expect(
      linkifyGridText('https://evil.test', { domains: ['a.test'] }),
    ).toEqual([{ text: 'https://evil.test' }]);
    expect(linkifyGridText('me@a.test')).toEqual([{ text: 'me@a.test' }]);
    expect(linkifyGridText('me@a.test', { email: true })[0]?.href).toBe(
      'mailto:me@a.test',
    );
  });
});
