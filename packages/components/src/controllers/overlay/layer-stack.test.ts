import { afterEach, expect, test, vi } from 'vitest';
import {
  LayerStack,
  layerStackFor,
  type LayerStackOptions,
  type StackedLayer,
} from './layer-stack.js';

const stacks: LayerStack[] = [];

function createStack(options?: LayerStackOptions): LayerStack {
  const stack = new LayerStack(document, options);
  stacks.push(stack);
  return stack;
}

afterEach(() => {
  for (const stack of stacks.splice(0)) stack.closeAll();
  document.body.replaceChildren();
});

function makeLayer(
  name: string,
  log: string[] = [],
  opener?: HTMLElement,
): StackedLayer & { button: HTMLButtonElement } {
  const element = document.createElement('div');
  const button = document.createElement('button');
  element.append(button);
  document.body.append(element);
  return {
    element,
    button,
    opener,
    initialFocus: button,
    onClose: () => log.push(name),
  };
}

function pressEscape(): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key: 'Escape',
    cancelable: true,
    bubbles: true,
  });
  document.dispatchEvent(event);
  return event;
}

test('only the top layer is interactive and lower layers become inert again on close', () => {
  const stack = createStack();
  const first = makeLayer('first');
  const second = makeLayer('second');
  stack.open(first);
  expect(first.element.inert).toBe(false);
  stack.open(second);
  expect(first.element.inert).toBe(true);
  expect(second.element.inert).toBe(false);
  stack.close(second);
  expect(first.element.inert).toBe(false);
});

test('Escape closes only the top layer by default and can be vetoed', () => {
  const log: string[] = [];
  const onEscapeKeyDown = vi.fn((event: KeyboardEvent) => {
    if (onEscapeKeyDown.mock.calls.length === 1) event.preventDefault();
  });
  const stack = createStack({ onEscapeKeyDown });
  stack.open(makeLayer('first', log));
  stack.open(makeLayer('second', log));
  pressEscape();
  expect(stack.depth).toBe(2);
  pressEscape();
  expect(log).toEqual(['second']);
  expect(stack.depth).toBe(1);
});

test('the all escape behaviour closes every layer top first', () => {
  const log: string[] = [];
  const stack = createStack({ escape: 'all' });
  stack.open(makeLayer('first', log));
  stack.open(makeLayer('second', log));
  pressEscape();
  expect(log).toEqual(['second', 'first']);
  expect(stack.depth).toBe(0);
});

test('focus returns to the item that opened the nested layer', () => {
  const stack = createStack();
  const first = makeLayer('first');
  stack.open(first);
  const second = makeLayer('second', [], first.button);
  stack.open(second);
  expect(document.activeElement).toBe(second.button);
  pressEscape();
  expect(document.activeElement).toBe(first.button);
});

test('shared backdrop renders one backdrop and separate renders one per layer', () => {
  const stack = createStack();
  const first = makeLayer('first');
  const second = makeLayer('second');
  stack.open(first);
  stack.open(second);
  const visible = () =>
    document.querySelectorAll('[data-war-backdrop="visible"]').length;
  expect(visible()).toBe(1);
  expect(first.element.dataset.warBackdrop).toBe('visible');
  stack.configure({ backdrop: 'separate' });
  expect(visible()).toBe(2);
});

test('closing the parent closes the child first, in order', () => {
  const log: string[] = [];
  const stack = createStack();
  const first = makeLayer('first', log);
  stack.open(first);
  stack.open(makeLayer('second', log));
  stack.open(makeLayer('third', log));
  expect(stack.close(first)).toBe(true);
  expect(log).toEqual(['third', 'second', 'first']);
  expect(stack.depth).toBe(0);
});

test('exceeding the depth limit rejects the open call with a warning', () => {
  const warn = vi.fn();
  const stack = createStack({ depthLimit: 1, warn });
  stack.open(makeLayer('first'));
  expect(stack.open(makeLayer('second'))).toBe(false);
  expect(stack.depth).toBe(1);
  expect(warn).toHaveBeenCalledOnce();
});

test('incremental z-index places each layer above the previous one', () => {
  const stack = createStack({ baseZIndex: 100, zIndexStep: 5 });
  const first = makeLayer('first');
  const second = makeLayer('second');
  stack.open(first);
  stack.open(second);
  expect(first.element.style.zIndex).toBe('100');
  expect(second.element.style.zIndex).toBe('105');
  stack.configure({ zIndexStrategy: 'dom-order' });
  expect(second.element.style.zIndex).toBe('100');
  stack.close(second);
  expect(second.element.style.zIndex).toBe('');
});

test('layer groups are isolated per document', () => {
  const a = layerStackFor(document, 'group-a');
  expect(layerStackFor(document, 'group-a')).toBe(a);
  expect(layerStackFor(document, 'group-b')).not.toBe(a);
});