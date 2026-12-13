import { describe, expect, it } from 'vitest';
import { createGridDialog, sanitizeDialogHtml } from './grid-dialog.js';

const host = () => createGridDialog({ activeCell: () => 'r3:name' });
describe('GRID-A22-F26 in-grid dialog', () => {
  it('blocks the grid, remembers the active cell and resolves with the pressed button', async () => {
    const d = host();
    const result = d.open({
      title: 'Delete?',
      buttons: [
        { id: 'yes', label: 'Yes' },
        { id: 'no', label: 'No' },
      ],
    });
    expect(d.blocksGrid()).toBe(true);
    expect(d.returnFocusTo()).toBe('r3:name');
    d.close('yes');
    expect(await result).toBe('yes');
    expect(d.blocksGrid()).toBe(false);
    expect(() => host().close('x')).not.toThrow();
  });
  it('resolves null on dismissal and respects dismissible false', async () => {
    const d = host();
    const a = d.open({ title: 'A' });
    expect(d.dismiss()).toBe(true);
    expect(await a).toBeNull();
    const b = d.open({ title: 'B', dismissible: false });
    expect(d.dismiss()).toBe(false);
    d.close('ok');
    expect(await b).toBe('ok');
  });
  it('queues a second dialog and resolves everything on destroy', async () => {
    const d = host();
    const a = d.open({ title: 'A' });
    const b = d.open({ title: 'B' });
    expect(d.queued()).toBe(1);
    d.close('ok');
    await a;
    expect(d.active()?.title).toBe('B');
    d.destroy();
    expect(await b).toBeNull();
  });
  it('sanitizes HTML unless the developer opts out, and escapes plain text', () => {
    expect(
      sanitizeDialogHtml(
        '<b onclick="x()">Hi</b><script>1</script><img src=x onerror=y>',
      ),
    ).toBe('<b>Hi</b>');
    const d = host();
    void d.open({
      title: 'T',
      html: true,
      content: '<script>x</script><b>ok</b>',
    });
    expect(d.active()?.content).toBe('<b>ok</b>');
    d.destroy();
    const e = host();
    void e.open({
      title: 'T',
      html: true,
      allowHtml: true,
      content: '<u>raw</u>',
    });
    expect(e.active()?.content).toBe('<u>raw</u>');
    const f = host();
    void f.open({ title: 'T', content: '<b>' });
    expect(f.active()?.content).toBe('&#60;b&#62;');
  });
});
