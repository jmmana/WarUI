import { expect, it, vi } from 'vitest';
import { createGridNaming } from './accessible-name.js';
import { GridConfigError } from './create-grid.js';

const stage = () => {
  const host = document.createElement('div');
  const root = document.createElement('div');
  root.setAttribute('role', 'grid');
  host.append(root);
  document.body.append(host);
  return { host, root };
};

it('computes the name for each strategy', () => {
  const { host, root } = stage();
  const heading = document.createElement('h2');
  heading.id = 'h-test';
  heading.textContent = 'Paid invoices';
  host.append(heading);
  const label = createGridNaming(root, { ariaLabel: 'Open', devWarnings: false });
  expect(label.getStrategy()).toBe('ariaLabel');
  expect(root.getAttribute('aria-label')).toBe('Open');
  const caption = createGridNaming(stage().root, {
    caption: 'Cap',
    devWarnings: false,
  });
  expect(caption.getAccessibleName()).toBe('Cap');
  expect(caption.getCaptionElement()?.textContent).toBe('Cap');
  label.update({ ariaLabelledBy: 'h-test' });
  expect(label.getAccessibleName()).toBe('Paid invoices');
  expect(root.getAttribute('aria-labelledby')).toBe('h-test');
  host.remove();
});

it('prefers ariaLabelledBy and falls back when ids are missing', () => {
  const { host, root } = stage();
  const h = document.createElement('h2');
  h.id = 'h-two';
  h.textContent = 'By id';
  host.append(h);
  const n = createGridNaming(root, {
    ariaLabel: 'Label',
    ariaLabelledBy: ['nope', 'h-two'],
    devWarnings: false,
  });
  expect(n.getAccessibleName()).toBe('By id');
  n.update({ ariaLabelledBy: 'missing' });
  expect(n.getAccessibleName()).toBe('Label');
  expect(root.hasAttribute('aria-labelledby')).toBe(false);
});

it('hides the caption visually but keeps it in the tree', () => {
  const { root } = stage();
  const n = createGridNaming(root, {
    caption: 'Hidden <a>x</a>',
    captionVisible: false,
    devWarnings: false,
  });
  const el = n.getCaptionElement();
  expect(el?.style.position).toBe('absolute');
  expect(el?.hasAttribute('hidden')).toBe(false);
  expect(el?.children).toHaveLength(0);
  expect(root.getAttribute('aria-labelledby')).toBe(el?.id);
  n.update({ captionVisible: true });
  expect(n.getCaptionElement()?.style.position).toBe('');
});

it('warns exactly once for an unnamed grid and supports runtime changes', () => {
  const { root } = stage();
  const warn = vi.fn();
  const n = createGridNaming(root, { devWarnings: true, onWarning: warn });
  n.update({ ariaDescribedBy: 'none-here' });
  expect(warn).toHaveBeenCalledOnce();
  expect(n.getStrategy()).toBe('none');
  n.update({ ariaLabel: 'Now named' });
  expect(n.getAccessibleName()).toBe('Now named');
  const quiet = vi.fn();
  createGridNaming(stage().root, { devWarnings: false, onWarning: quiet });
  expect(quiet).not.toHaveBeenCalled();
  expect(() => createGridNaming(root, { ariaLabel: 5 as never })).toThrow(
    GridConfigError,
  );
});

it('links a long description by id', () => {
  const { host, root } = stage();
  const d = document.createElement('p');
  d.id = 'd-long';
  d.textContent = 'x'.repeat(300);
  host.append(d);
  createGridNaming(root, {
    ariaLabel: 'A',
    ariaDescribedBy: 'd-long',
    devWarnings: false,
  });
  expect(root.getAttribute('aria-describedby')).toBe('d-long');
});
