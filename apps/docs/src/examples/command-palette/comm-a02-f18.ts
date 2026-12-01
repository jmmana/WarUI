import type { Example } from '../../lib/examples';
import {
  createResolvedModeNotifier,
  resolveMode,
  type PresentationMode,
  type ResolvedModeNotifier,
  type ResponsiveMode,
} from '../../../../../packages/core/src/command-palette/responsive-mode.js';

const MODE_MAP: ResponsiveMode = { base: 'sheet', md: 'drawer', lg: 'modal' };
const ITEMS = ['Open file', 'Save all', 'Toggle theme', 'Go to line', 'Reload window', 'Switch branch'];

/** State that survives a mode change, as the palette keeps it. */
let query = '';
let activeIndex = 0;
let scrollTop = 0;
let lastEvent = 'resolvedModeChange: none yet';
let notifier: ResolvedModeNotifier | undefined;
let paint: (() => void) | undefined;
let statusEl: HTMLElement | undefined;

const example: Example = {
  featureId: 'COMM-A02-F18',
  title: 'Responsive mode mapping',
  description:
    "Selects the presentation mode from breakpoints or pointer type with mode={{ base: 'sheet', md: 'drawer', lg: 'modal' }}.",
  expectedBehavior:
    'Resizing the frame across breakpoints changes the mode live (debounced). The open palette moves to the new mode while keeping the query, the active item and the scroll position, and focus stays in the search input. resolvedModeChange reports the mode now in use.',
  status: 'planned',
  element: 'war-command-palette',
  api: [
    { kind: 'property', name: 'mode', type: 'PresentationMode | Partial<Record<Breakpoint, PresentationMode>>', description: 'One mode, or a mobile-first map keyed by base, sm, md, lg and xl.' },
    { kind: 'property', name: 'breakpoints', type: 'Partial<Record<"sm" | "md" | "lg" | "xl", number>>', description: 'Minimum width in px for each breakpoint. Defaults: sm 640, md 768, lg 1024, xl 1280.' },
    { kind: 'event', name: 'war-resolved-mode-change', type: '{ mode: PresentationMode, previous: PresentationMode }', description: 'Emitted once per change, after the new mode has rendered.' },
  ],
  controls: [
    { name: 'frameWidth', label: 'Frame width (px)', type: 'number', default: 700, min: 280, max: 1100 },
    { name: 'mdBreakpoint', label: 'md breakpoint (px)', type: 'number', default: 500, min: 200, max: 1100 },
    { name: 'lgBreakpoint', label: 'lg breakpoint (px)', type: 'number', default: 800, min: 200, max: 1100 },
    {
      name: 'pointer',
      label: 'Pointer type (coarse maps to drawer)',
      type: 'select',
      default: 'fine',
      options: [
        { value: 'fine', label: 'fine' },
        { value: 'coarse', label: 'coarse' },
      ],
    },
  ],
  sources: {
    html: `<war-command-palette></war-command-palette>
<script>
  const palette = document.querySelector('war-command-palette');
  palette.mode = { base: 'sheet', md: 'drawer', lg: 'modal' };
  palette.breakpoints = { md: 768, lg: 1024 };
  palette.addEventListener('war-resolved-mode-change', (e) => console.log(e.detail.mode));
</script>`,
    react: `<WarCommandPalette
  mode={{ base: 'sheet', md: 'drawer', lg: 'modal' }}
  breakpoints={{ md: 768, lg: 1024 }}
  onResolvedModeChange={(e) => console.log(e.detail.mode)}
/>`,
    angular: `<war-command-palette
  [mode]="{ base: 'sheet', md: 'drawer', lg: 'modal' }"
  [breakpoints]="{ md: 768, lg: 1024 }"
  (resolvedModeChange)="onMode($event)"
></war-command-palette>`,
    vue: `<WarCommandPalette
  :mode="{ base: 'sheet', md: 'drawer', lg: 'modal' }"
  :breakpoints="{ md: 768, lg: 1024 }"
  @resolved-mode-change="onMode"
/>`,
    blazor: `<WarCommandPalette Mode="@(new ResponsiveMode { Base = "sheet", Md = "drawer", Lg = "modal" })"
                   Breakpoints="@(new BreakpointMap { Md = 768, Lg = 1024 })"
                   OnResolvedModeChange="OnMode" />`,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const width = Number(values.frameWidth);
    const candidate = resolveMode(MODE_MAP, {
      width,
      pointer: values.pointer === 'coarse' ? 'coarse' : 'fine',
      coarseMode: 'drawer',
      breakpoints: {
        md: Number(values.mdBreakpoint),
        lg: Number(values.lgBreakpoint),
      },
    });

    notifier ??= createResolvedModeNotifier(candidate, {
      debounceMs: 120,
      onChange: (mode: PresentationMode, previous: PresentationMode) => {
        paint?.();
        lastEvent = `resolvedModeChange: ${previous} → ${mode}`;
        if (statusEl) statusEl.textContent = lastEvent;
      },
    });
    const current = notifier;

    const make = <K extends keyof HTMLElementTagNameMap>(tag: K, css: string) => {
      const el = doc.createElement(tag);
      el.style.cssText = css;
      return el;
    };

    paint = () => {
      const active = doc.activeElement;
      const hadFocus = active instanceof HTMLInputElement && target.contains(active);
      const oldList = target.querySelector<HTMLElement>('[data-list]');
      if (oldList) scrollTop = oldList.scrollTop;

      const mode = current.current;
      const frame = make(
        'div',
        `position:relative;width:${width}px;max-width:100%;height:18rem;overflow:hidden;border:1px solid currentColor`,
      );
      const placement: Record<string, string> = {
        sheet: 'inset:0',
        drawer: 'top:0;bottom:0;right:0;width:60%',
      };
      const palette = make(
        'div',
        `position:absolute;display:flex;flex-direction:column;background:Canvas;border:1px solid currentColor;${
          placement[mode] ?? 'top:10%;left:20%;width:60%;max-height:80%'
        }`,
      );
      palette.setAttribute('role', 'dialog');
      palette.setAttribute('aria-label', 'Command palette');
      palette.setAttribute('aria-modal', String(mode === 'modal' || mode === 'sheet'));
      palette.dataset.mode = mode;

      const input = make('input', 'margin:0.5rem');
      input.setAttribute('aria-label', 'Search commands');
      input.value = query;
      const list = make('div', 'flex:1;min-height:0;overflow:auto');
      list.dataset.list = '';
      const shown = ITEMS.filter((item) => item.toLowerCase().includes(query.toLowerCase()));
      activeIndex = Math.min(activeIndex, Math.max(shown.length - 1, 0));
      shown.forEach((item, index) => {
        const row = make(
          'div',
          `height:32px;line-height:32px;padding-inline:0.5rem;${index === activeIndex ? 'font-weight:bold;text-decoration:underline' : ''}`,
        );
        row.textContent = item;
        row.setAttribute('aria-selected', String(index === activeIndex));
        list.append(row);
      });

      input.addEventListener('input', () => {
        query = input.value;
        activeIndex = 0;
        paint?.();
      });
      input.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        activeIndex = Math.min(
          Math.max(activeIndex + (event.key === 'ArrowDown' ? 1 : -1), 0),
          Math.max(shown.length - 1, 0),
        );
        paint?.();
      });

      palette.append(input, list);
      frame.append(palette);
      const modeLine = make('p', 'margin:0.5rem 0 0');
      modeLine.textContent = `Resolved mode: ${mode}`;
      const status = make('p', 'margin:0');
      status.setAttribute('aria-live', 'polite');
      status.textContent = lastEvent;
      statusEl = status;

      target.replaceChildren(frame, modeLine, status);
      list.scrollTop = scrollTop;
      if (hadFocus) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    };

    current.update(candidate);
    paint();
  },
};

export default example;