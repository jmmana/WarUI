import type { Example } from '../../lib/examples.js';
import { acquireScrollLock } from '../../../../../packages/components/src/controllers/palette/scroll-lock.js';
import { make, makeButton, panelStyle } from './_shared/dom.js';

const teardown = new WeakMap<HTMLElement, () => void>();

const example: Example = {
  featureId: 'COMM-A01-F13',
  title: 'Background Scroll Lock',
  description:
    'Prevents the page behind the palette from scrolling while it is open, with optional scrollbar-gutter compensation. Scrolling inside the result list keeps working.',
  expectedBehavior:
    'With the lock on, wheel and touch scrolling does not move the page, and page content does not shift horizontally. The lock is released on close.',
  status: 'experimental',
  api: [
    {
      kind: 'property',
      name: 'lockScroll',
      type: 'boolean',
      description: 'Locks background scrolling while the palette is open.',
    },
    {
      kind: 'property',
      name: 'scrollLockTarget',
      type: 'HTMLElement',
      description:
        'Scroll container to lock instead of the document root. Locks on the same target are reference-counted.',
    },
    {
      kind: 'option',
      name: 'compensateGutter',
      type: 'boolean',
      description:
        'Pads the locked target by the scrollbar width so content does not shift. Defaults to true.',
    },
  ],
  controls: [
    { name: 'lockScroll', label: 'lockScroll', type: 'checkbox', default: true },
    {
      name: 'compensateGutter',
      label: 'Compensate scrollbar gutter',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: {
    html: `import { acquireScrollLock } from '@warlockcode/warui';

const release = acquireScrollLock(document, {
  scrollLockTarget: page, // omit to lock the document root
  compensateGutter: true,
});
// later, when the palette closes
release();`,
    react: `useEffect(() => {
  if (!open) return;
  return acquireScrollLock(document, {
    scrollLockTarget: pageRef.current ?? undefined,
    compensateGutter: true,
  });
}, [open]);`,
    angular: `constructor() {
  effect((onCleanup) => {
    if (!this.open()) return;
    onCleanup(
      acquireScrollLock(document, {
        scrollLockTarget: this.page().nativeElement,
        compensateGutter: true,
      }),
    );
  });
}`,
    vue: `watch(open, (value, _old, onCleanup) => {
  if (!value) return;
  onCleanup(
    acquireScrollLock(document, {
      scrollLockTarget: page.value,
      compensateGutter: true,
    }),
  );
});`,
    blazor: `@* The helper is framework-agnostic. Call it from a JS module via IJSRuntime;
   a dedicated WarUI.Blazor binding is not available yet. *@
<div @ref="page" id="page">...</div>`,
  },
  render(target, values) {
    teardown.get(target)?.();

    const stage = make('div', 'position:relative;');
    const page = make(
      'div',
      'height:260px;overflow:auto;padding:12px;border:1px solid var(--war-color-border,#ccc);border-radius:8px;',
    );
    for (let i = 1; i <= 24; i++)
      page.append(
        make(
          'p',
          'margin:0 0 12px;',
          `Article paragraph ${i}. Scroll this page, then open the palette and try again.`,
        ),
      );

    const overlay = make(
      'div',
      'position:absolute;inset:0;display:none;align-items:flex-start;justify-content:center;padding-top:20px;background:rgb(0 0 0 / 0.3);border-radius:8px;',
    );
    const palette = make('div', `${panelStyle}padding:8px;inline-size:70%;`);
    palette.setAttribute('role', 'dialog');
    palette.setAttribute('aria-label', 'Demo palette');
    const list = make(
      'ul',
      'list-style:none;margin:8px 0;padding:0;max-height:120px;overflow:auto;overscroll-behavior:contain;',
    );
    for (let i = 1; i <= 30; i++) list.append(make('li', 'padding:4px;', `Result ${i}`));

    const status = make('p', 'margin:8px 0 0;font-family:monospace;font-size:12px;');
    status.setAttribute('aria-live', 'polite');

    let release: (() => void) | undefined;
    let open = false;
    const update = (): void => {
      status.textContent = `locked: ${release ? 'yes' : 'no'} | page scrollTop: ${Math.round(page.scrollTop)} | page content width: ${page.clientWidth - 24}px`;
    };
    const show = (): void => {
      if (open) return;
      open = true;
      release =
        values['lockScroll'] === true
          ? acquireScrollLock(document, {
              scrollLockTarget: page,
              compensateGutter: values['compensateGutter'] === true,
            })
          : undefined;
      overlay.style.display = 'flex';
      update();
    };
    const hide = (): void => {
      if (!open) return;
      open = false;
      release?.();
      release = undefined;
      overlay.style.display = 'none';
      update();
    };

    const bar = make('div', 'display:flex;gap:8px;');
    palette.append(makeButton('Close palette', hide), list);
    overlay.append(palette);
    overlay.addEventListener('pointerdown', (event) => {
      if (event.target === overlay) hide();
    });
    page.addEventListener('scroll', update);
    bar.append(makeButton('Open palette', show));
    stage.append(page, overlay);
    update();
    target.replaceChildren(bar, stage, status);
    teardown.set(target, hide);
  },
};

export default example;