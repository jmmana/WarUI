// @vitest-environment jsdom
import { describe, expect, test, vi } from 'vitest';
import {
  getChildIds,
  createMap,
  getItem,
  emitKey,
  setTestLayout,
} from './mind-map-testing.js';

setTestLayout();

describe('war-mind-map at work', () => {
  test('Tab moves on until the user works in the map', async () => {
    const map = await createMap();
    getItem(map, 'r').focus();
    expect((await emitKey(map, 'r', 'Tab')).defaultPrevented).toBe(false);
    expect(getChildIds(map)).toEqual(['a', 'b', 'c']);
    for (const key of ['ArrowDown', 'Enter', 'F2']) {
      await emitKey(map, 'r', 'Escape');
      await emitKey(map, 'a', key);
      map.shadowRoot!.querySelector('input')?.blur();
      await map.updateComplete;
      expect((await emitKey(map, 'a', 'Tab')).defaultPrevented).toBe(true);
      map.shadowRoot!.querySelector('input')?.blur();
      await map.updateComplete;
    }
  });

  test('a click or an edit starts the work, and leaving ends it', async () => {
    const map = await createMap();
    map.shadowRoot!.querySelector<HTMLElement>('.topic[data-id="b"]')!.click();
    await map.updateComplete;
    expect((await emitKey(map, 'b', 'Tab')).defaultPrevented).toBe(true);
    map.shadowRoot!.querySelector('input')!.blur();
    const outside = document.body.appendChild(document.createElement('button'));
    getItem(map, 'b').focus();
    outside.focus();
    await new Promise((resolve) => setTimeout(resolve, 10));
    getItem(map, 'b').focus();
    expect((await emitKey(map, 'b', 'Tab')).defaultPrevented).toBe(false);
  });

  test('lets Tab leave after Escape, and always with Shift', async () => {
    const map = await createMap();
    expect(
      (await emitKey(map, 'a', 'Tab', { shiftKey: true })).defaultPrevented,
    ).toBe(false);
    await emitKey(map, 'a', 'Escape');
    expect((await emitKey(map, 'a', 'Tab')).defaultPrevented).toBe(false);
    expect(map.value.children![0]!.children).toHaveLength(1);
  });

  test('edits note, link, icon and colour in the panel, with undo', async () => {
    const map = await createMap({ selectedIds: ['b'] });
    await map.toggleDetails();
    await map.updateComplete;
    const panel = () => map.shadowRoot!.querySelector('.details')!;
    const type = async (selector: string, value: string) => {
      const field = panel().querySelector<HTMLInputElement>(selector)!;
      field.value = value;
      field.dispatchEvent(new Event('change'));
      await map.updateComplete;
    };
    await type('textarea', 'Note');
    await type('.icon-field', '★');
    await type('.link', 'javascript:alert(2)');
    expect(panel().querySelector('[role="alert"]')).toBeTruthy();
    await type('.link', 'mailto:a@b.co');
    panel().querySelectorAll<HTMLInputElement>('[type="radio"]')[2]!.click();
    await map.updateComplete;
    expect(map.value.children![1]).toMatchObject({
      note: 'Note',
      icon: '★',
      link: 'mailto:a@b.co',
      color: 'var(--war-color-success)',
    });
    await map.undo();
    expect(map.value.children![1]!.color).toBeUndefined();
    map.addEventListener('war-change', (event) => event.preventDefault());
    await type('textarea', 'Refused');
    await map.updateComplete;
    expect(panel().querySelector('textarea')!.value).toBe('Note');
  });

  test('has no details panel when read-only', async () => {
    const map = await createMap({ readOnly: true, selectedIds: ['b'] });
    await map.toggleDetails();
    await map.updateComplete;
    expect(map.shadowRoot!.querySelector('.details')).toBeNull();
    expect(map.shadowRoot!.querySelector('[aria-label="Details"]')).toBeNull();
  });

  test('draws note and link marks and fold counts in the image', async () => {
    const map = await createMap({ layout: 'right' });
    map.setCollapsed('a', true);
    await map.updateComplete;
    const image = await map.exportImage();
    const source = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsText(image);
    });
    expect(source).toContain('<title>A note</title>≡');
    expect(source).toContain('↗');
    expect(source).toMatch(/<circle[^>]+\/><text[^>]+>1<\/text>/);
  });

  test('one finger picks a topic up only after a long press', async () => {
    const map = await createMap();
    const topic = () =>
      map.shadowRoot!.querySelector<HTMLElement>('.topic[data-id="b"]')!;
    const down = new MouseEvent('pointerdown', { bubbles: true });
    Object.defineProperties(down, {
      pointerType: { value: 'touch' },
      pointerId: { value: 7 },
    });
    topic().dispatchEvent(down);
    expect(topic().classList.contains('dragging')).toBe(false);
    await vi.waitFor(
      () => expect(topic().classList.contains('dragging')).toBe(true),
      { timeout: 3000 },
    );
    window.dispatchEvent(new MouseEvent('pointerup'));
    expect(topic().classList.contains('dragging')).toBe(false);
  });
});
