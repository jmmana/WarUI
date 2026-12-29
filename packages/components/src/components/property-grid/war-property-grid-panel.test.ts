import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid, getEditor, getRow } from './property-grid-test-utils.js';
import { formatShortText } from './description-focus.js';
import type { WarPropertyGrid } from './war-property-grid.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

const open = async (props: Partial<WarPropertyGrid> = {}) => {
  const grid = await createGrid({
    value: { width: 1, color: 'ink' },
    descriptors: { width: { description: 'How wide the stroke is.' } },
    ...props,
  });
  await grid.updateComplete;
  return grid;
};

const getPanel = (grid: WarPropertyGrid) =>
  grid.renderRoot.querySelector<HTMLElement>('[part="description"]');

const focus = async (grid: WarPropertyGrid, key: string) => {
  await grid.focusProperty(key);
  await grid.updateComplete;
};

describe('war-property-grid: description panel', () => {
  it('PROP-A18-F01 is a named region with a heading', async () => {
    const grid = await open();
    await focus(grid, 'width');
    const panel = getPanel(grid)!;
    expect(panel.getAttribute('role')).toBe('region');
    expect(panel.getAttribute('aria-label')).toBe('Property description');
    expect(panel.hasAttribute('aria-live')).toBe(false);
    expect(panel.querySelector('h3')!.textContent).toBe('Width');
    expect(panel.textContent).toContain('How wide the stroke is.');
  });

  it('PROP-A18-F01 takes a heading level and can be hidden', async () => {
    const grid = await open({ descriptionPanel: { headingLevel: 5 } });
    expect(getPanel(grid)!.querySelector('h5')).not.toBeNull();
    grid.descriptionPanel = { visible: false };
    await grid.updateComplete;
    expect(getPanel(grid)).toBeNull();
  });

  it('PROP-A18-F01 tells the focused property', async () => {
    const grid = await open();
    expect(grid.getFocusedProperty()).toBeUndefined();
    await focus(grid, 'width');
    expect(grid.getFocusedProperty()).toEqual({
      path: 'width',
      label: 'Width',
      description: 'How wide the stroke is.',
    });
  });

  it('PROP-A18-F02 shows a placeholder until a row has the focus', async () => {
    const grid = await open({
      descriptionPanel: {
        placeholderText: 'Pick one',
        emptyDescriptionText: 'Nothing to say',
      },
    });
    expect(getPanel(grid)!.textContent.trim()).toBe('Pick one');
    expect(getPanel(grid)!.querySelector('h3')).toBeNull();
    await focus(grid, 'color');
    expect(getPanel(grid)!.textContent).toContain('Nothing to say');
    await grid.clearFocus();
    await grid.updateComplete;
    expect(getPanel(grid)!.textContent.trim()).toBe('Pick one');
    expect(grid.getFocusedProperty()).toBeUndefined();
    grid.descriptionPanel = { placeholderText: '' };
    await grid.updateComplete;
    expect(getPanel(grid)!.textContent.trim()).toBe('');
  });

  it('PROP-A18-F02 keeps the hint after clearFocus without a text', async () => {
    const grid = await open();
    await focus(grid, 'width');
    await grid.clearFocus();
    await grid.updateComplete;
    expect(getPanel(grid)!.textContent).toContain('Select a property');
  });

  it('PROP-A18-F02 can leave the title of an empty one out', async () => {
    const grid = await open({
      descriptionPanel: { showTitleWhenEmpty: false },
    });
    await focus(grid, 'color');
    expect(getPanel(grid)!.querySelector('h3')).toBeNull();
  });

  it('PROP-A18-F20 describes the editor, also with no panel', async () => {
    const grid = await open({ descriptionPanel: { visible: false } });
    const id = getEditor(grid, 'width').getAttribute('aria-describedby')!;
    const text = grid.renderRoot.querySelector(`[id="${id.split(' ')[0]}"]`);
    expect(text!.textContent).toBe('How wide the stroke is.');
    grid.a11y = { describeEditors: false };
    await grid.updateComplete;
    expect(getEditor(grid, 'width').hasAttribute('aria-describedby')).toBe(
      false,
    );
    expect(getRow(grid, 'width')).toBeDefined();
  });

  it('PROP-A18-F20 says the focused description after 300 ms', async () => {
    const grid = await open({
      a11y: { announceDescriptions: true, descriptionMaxLength: 12 },
    });
    vi.useFakeTimers();
    const said = () =>
      document.querySelector('[data-war-live-region="polite"]')!.textContent;
    await focus(grid, 'width');
    await vi.advanceTimersByTimeAsync(200);
    expect(said()).toBe('');
    await vi.advanceTimersByTimeAsync(150);
    expect(said()).toBe('Width. How wide the…');
  });

  const listen = async (descriptors: WarPropertyGrid['descriptors']) => {
    const grid = await open({
      a11y: { announceDescriptions: true },
      descriptors,
    });
    vi.useFakeTimers();
    return grid;
  };
  const getSaid = () =>
    document.querySelector('[data-war-live-region="polite"]')!.textContent;
  const BOTH = { width: { description: 'Wide.' }, color: {} };

  it('PROP-A18-F20 drops what waits when the next one says nothing', async () => {
    const grid = await listen(BOTH);
    await focus(grid, 'width');
    await vi.advanceTimersByTimeAsync(100);
    await focus(grid, 'color');
    await vi.advanceTimersByTimeAsync(500);
    expect(getSaid()).toBe('');
  });

  it('PROP-A18-F20 says a description again after one without', async () => {
    const grid = await listen(BOTH);
    const region = () =>
      document.querySelector('[data-war-live-region="polite"]')!;
    await focus(grid, 'width');
    await vi.advanceTimersByTimeAsync(400);
    await focus(grid, 'color');
    region().textContent = '';
    await focus(grid, 'width');
    await vi.advanceTimersByTimeAsync(400);
    expect(getSaid()).toBe('Width. Wide.');
  });

  it('PROP-A18-F20 drops what waits on clearFocus', async () => {
    const grid = await listen(BOTH);
    await focus(grid, 'width');
    await grid.clearFocus();
    await vi.advanceTimersByTimeAsync(500);
    expect(getSaid()).toBe('');
  });

  it('PROP-A18-F20 flattens markdown for both readings', async () => {
    const grid = await listen({
      width: {
        description: '**Wide** in `px`, see [docs](https://a.test/)',
        descriptionFormat: 'markdown',
      },
    });
    await focus(grid, 'width');
    await vi.advanceTimersByTimeAsync(400);
    expect(getSaid()).toBe('Width. Wide in px, see docs (opens in new tab)');
    const id = getEditor(grid, 'width').getAttribute('aria-describedby')!;
    const hidden = grid.renderRoot.querySelector(`[id="${id.split(' ')[0]}"]`);
    expect(hidden!.textContent.trim()).toBe(
      'Wide in px, see docs (opens in new tab)',
    );
  });

  it('PROP-A18-F01 keeps the heading element between drawings', async () => {
    const grid = await open();
    await focus(grid, 'width');
    const heading = getPanel(grid)!.querySelector('h3');
    grid.requestUpdate();
    await grid.updateComplete;
    expect(getPanel(grid)!.querySelector('h3')).toBe(heading);
  });

  it('PROP-A18-F02 clears the panel when the focused property goes', async () => {
    const grid = await open();
    await focus(grid, 'width');
    grid.descriptors = {};
    grid.value = { color: 'ink' };
    await grid.updateComplete;
    await grid.updateComplete;
    expect(getPanel(grid)!.textContent).not.toContain('How wide');
  });

  it('PROP-A18-F20 cuts between words', () => {
    expect(formatShortText('one two three', 9)).toBe('one two…');
    expect(formatShortText('one two', 7)).toBe('one two');
    expect(formatShortText('unbroken', 3)).toBe('unb…');
  });
});
