// @vitest-environment happy-dom
/// <reference types="vite/client" />
/**
 * The Blazor interop writes `value` on every render. A render can reach the
 * browser after the next keystroke; the test hands the renders over itself.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import published from '../../../../dotnet/src/WarUI.Blazor/wwwroot/warui-interop.js?raw';

type Field = HTMLElement & { value: string };
interface Interop {
  attach(element: Field, receiver: object, events: Record<string, string>, models?: Record<string, string>): void;
  setProperties(element: Field, properties: Record<string, unknown>): void;
}

/** The interop as published, without the bundle it imports on a page. */
function loadInterop(): Interop {
  const source = published.replace(/^import '.\/warui.mjs';$/m, '').replace(/^export /gm, '');
  // eslint-disable-next-line @typescript-eslint/no-implied-eval, @typescript-eslint/no-unsafe-call -- test only: runs the published module without its bundle import
  return new Function(`${source}\nreturn { attach, setProperties };`)() as Interop;
}

const FIELDS = [
  { tag: 'war-text-area', event: 'war-change', isModel: false },
  { tag: 'war-pin-input', event: 'war-change', isModel: false },
  // The code editor's event reaches both the callback and the binding.
  { tag: 'war-code-editor', event: 'war-input', isModel: true },
];

beforeAll(() => {
  for (const { tag } of FIELDS) customElements.define(tag, class extends HTMLElement { value = ''; });
});

describe.each(FIELDS)('$tag in Blazor', ({ tag, event, isModel }) => {
  function open() {
    const interop = loadInterop();
    const field = document.createElement(tag) as Field;
    document.body.append(field);
    const receiver = { invokeMethodAsync: () => Promise.resolve() };
    interop.attach(field, receiver, { [event]: 'Receive' }, isModel ? { [event]: 'ReceiveModel' } : {});
    const render = (value: string): void => interop.setProperties(field, { value });
    const type = (value: string): void => {
      field.value = value;
      field.dispatchEvent(new CustomEvent(event, { detail: { value }, bubbles: true }));
    };
    render('ab');
    return { field, render, type };
  }

  test('keeps what was typed when older renders arrive between keystrokes', () => {
    const { field, render, type } = open();
    type('abc');
    type('abcd');
    render('abc');
    expect(field.value).toBe('abcd');
    type('abcde');
    render('abcd');
    render('abcde');
    expect(field.value).toBe('abcde');
  });

  test.each([
    ['a refused text', 'ab'],
    ['an uppercased text', 'ABC'],
    ['a reset', ''],
  ])('still writes %s', (_what, next) => {
    const { field, render, type } = open();
    type('abc');
    render(next);
    expect(field.value).toBe(next);
  });

  test('writes a text typed before, once the app has answered', () => {
    const { field, render, type } = open();
    type('abc');
    type('abcd');
    render('abcd');
    render('abc');
    expect(field.value).toBe('abc');
  });
});
