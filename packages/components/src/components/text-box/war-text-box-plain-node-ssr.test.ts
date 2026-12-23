// @vitest-environment node
/** The server render runs in plain Node, which cannot look up referenced ids. */
import { describe, expect, it, vi } from 'vitest';
import '../../ssr.js';
import './war-text-box.js';
import { renderToString } from '../../test-support/ssr-test.js';

describe('war-text-box server render with referenced ids', () => {
  it.each(['aria-labelledby', 'aria-describedby'])(
    'renders with %s and does not warn',
    async (attribute) => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const markup = await renderToString({
        tag: 'war-text-box',
        attributes: { [attribute]: 'x', label: 'Amount' },
        properties: {},
      });
      expect(markup).toContain('<input');
      expect(warn).not.toHaveBeenCalled();
      warn.mockRestore();
    },
  );
});
