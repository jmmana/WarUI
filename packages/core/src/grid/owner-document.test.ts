import { describe, expect, it } from 'vitest';
import { createGridDocumentHost } from './owner-document.js';

describe('owner document', () => {
  it('moves listeners to the new document', () => {
    const moves: string[] = [];
    const h = createGridDocumentHost({ id: 'main' }, (f, t) =>
      moves.push(`${f.id}->${t.id}`),
    );
    h.attachListener('pointermove');
    h.attachListener('keydown');
    h.moveToDocument({ id: 'popout' });
    h.moveToDocument({ id: 'popout' });
    expect(h.listenersOn('main')).toEqual([]);
    expect(h.listenersOn('popout')).toEqual(['pointermove', 'keydown']);
    expect(moves).toEqual(['main->popout']);
    expect(h.ownerDocument.id).toBe('popout');
  });
});
