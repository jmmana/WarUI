/** Built-in toolbar: declarative layout, view switcher, custom buttons, Today/limit state. */

/** `prev`, `next`, `today`, `title`, `views`, or the id of a custom button. */
export type CalendarToolbarToken = string;

export interface CalendarToolbarLayout {
  start?: readonly CalendarToolbarToken[];
  center?: readonly CalendarToolbarToken[];
  end?: readonly CalendarToolbarToken[];
}

export interface CalendarToolbarButton {
  id: string;
  label: string;
  hint?: string;
  onClick: () => void;
  disabled?: () => boolean;
  active?: () => boolean;
}

export interface CalendarToolbarSelect {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
}

export interface CalendarToolbarSlotContext {
  title: string;
  range: { start: Date; end: Date };
  view: string;
  views: readonly string[];
  canPrev: boolean;
  canNext: boolean;
  isTodayVisible: boolean;
  prev: () => void;
  next: () => void;
  today: () => void;
  gotoDate: (date: Date | string) => void;
  changeView: (view: string) => void;
}

export type CalendarToolbarSlot = (context: CalendarToolbarSlotContext) => Node | string | null | undefined;

export interface CalendarToolbarSlots {
  start?: CalendarToolbarSlot;
  center?: CalendarToolbarSlot;
  end?: CalendarToolbarSlot;
  title?: CalendarToolbarSlot;
  prevButton?: CalendarToolbarSlot;
  nextButton?: CalendarToolbarSlot;
}

export interface CalendarToolbarContext {
  slots?: CalendarToolbarSlots;
  /** Mirrors the arrow hints of the previous and next buttons. */
  rtl?: boolean;
  slotContext?: CalendarToolbarSlotContext;
  layout: CalendarToolbarLayout;
  title: string;
  views: readonly string[];
  activeView: string;
  viewMode: 'buttons' | 'select';
  canPrev: boolean;
  canNext: boolean;
  todayVisible: boolean;
  buttons: readonly CalendarToolbarButton[];
  labels: { prev: string; next: string; today: string; views: string };
  titleAsButton: boolean;
  monthSelect?: CalendarToolbarSelect;
  yearSelect?: CalendarToolbarSelect;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onView: (view: string) => void;
  onTitle: () => void;
}

export const CALENDAR_DEFAULT_TOOLBAR: Required<CalendarToolbarLayout> = {
  start: ['prev', 'next', 'today'],
  center: ['title'],
  end: ['views'],
};

const el = (doc: Document, tag: string, cls: string): HTMLElement => {
  const e = doc.createElement(tag);
  e.className = cls;
  return e;
};

function button(doc: Document, cls: string, text: string, onClick: () => void, disabled = false): HTMLButtonElement {
  const b = doc.createElement('button');
  b.type = 'button';
  b.className = `war-calendar__btn ${cls}`;
  b.textContent = text;
  b.disabled = disabled;
  b.addEventListener('click', onClick);
  return b;
}

/** Marks which way the arrow of a step button points (a hook for icons and styles). */
function arrow(b: HTMLButtonElement, side: 'left' | 'right'): HTMLButtonElement {
  b.dataset.arrow = side;
  return b;
}

/** Collapses tokens to a compact set for narrow widths: Today and views drop first. */
export function calendarCollapseTokens(layout: CalendarToolbarLayout, drop: readonly string[]): CalendarToolbarLayout {
  const keep = (list?: readonly string[]) => (list ?? []).filter((t) => !drop.includes(t));
  return { start: keep(layout.start), center: keep(layout.center), end: keep(layout.end) };
}

/** Picks the layout for a width from `[minWidth, layout]` pairs; the largest matching minWidth wins. */
export function calendarToolbarLayoutForWidth(
  width: number,
  layouts: readonly { minWidth: number; layout: CalendarToolbarLayout }[],
  fallback: CalendarToolbarLayout,
): CalendarToolbarLayout {
  let best: { minWidth: number; layout: CalendarToolbarLayout } | undefined;
  for (const l of layouts) if (width >= l.minWidth && (!best || l.minWidth > best.minWidth)) best = l;
  return best ? best.layout : fallback;
}

export function buildToolbarContent(doc: Document, ctx: CalendarToolbarContext): DocumentFragment {
  const frag = doc.createDocumentFragment();
  for (const region of ['start', 'center', 'end'] as const) {
    const group = el(doc, 'div', `war-calendar__toolbar-${region}`);
    group.dataset.region = region;
    const whole = ctx.slots?.[region] && ctx.slotContext ? ctx.slots[region]?.(ctx.slotContext) : null;
    if (whole != null) {
      group.append(typeof whole === 'string' ? doc.createTextNode(whole) : whole);
      frag.append(group);
      continue;
    }
    const part = (name: 'title' | 'prevButton' | 'nextButton'): boolean => {
      const out = ctx.slots?.[name] && ctx.slotContext ? ctx.slots[name]?.(ctx.slotContext) : null;
      if (out == null) return false;
      group.append(typeof out === 'string' ? doc.createTextNode(out) : out);
      return true;
    };
    for (const token of ctx.layout[region] ?? []) {
      switch (token) {
        case 'prev':
          if (part('prevButton')) break;
          group.append(arrow(button(doc, 'war-calendar__prev', ctx.labels.prev, ctx.onPrev, !ctx.canPrev), ctx.rtl ? 'right' : 'left'));
          break;
        case 'next':
          if (part('nextButton')) break;
          group.append(arrow(button(doc, 'war-calendar__next', ctx.labels.next, ctx.onNext, !ctx.canNext), ctx.rtl ? 'left' : 'right'));
          break;
        case 'today':
          group.append(button(doc, 'war-calendar__today', ctx.labels.today, ctx.onToday, ctx.todayVisible));
          break;
        case 'title': {
          if (part('title')) break;
          if (ctx.titleAsButton) {
            const t = button(doc, 'war-calendar__title-button', ctx.title, ctx.onTitle);
            t.setAttribute('aria-haspopup', 'dialog');
            group.append(t);
          } else {
            const t = el(doc, 'span', 'war-calendar__toolbar-title');
            t.textContent = ctx.title;
            group.append(t);
          }
          break;
        }
        case 'monthSelect':
        case 'yearSelect': {
          const cfg = token === 'monthSelect' ? ctx.monthSelect : ctx.yearSelect;
          if (!cfg) break;
          const s = doc.createElement('select');
          s.className = `war-calendar__${token === 'monthSelect' ? 'month' : 'year'}-select`;
          s.setAttribute('aria-label', cfg.label);
          s.disabled = cfg.options.length <= 1;
          for (const opt of cfg.options) {
            const o = doc.createElement('option');
            o.value = opt.value;
            o.textContent = opt.label;
            s.append(o);
          }
          s.value = cfg.value;
          s.addEventListener('change', () => cfg.onChange(s.value));
          group.append(s);
          break;
        }
        case 'views': {
          if (ctx.viewMode === 'select') {
            const s = doc.createElement('select');
            s.className = 'war-calendar__view-select';
            s.setAttribute('aria-label', ctx.labels.views);
            for (const v of ctx.views) {
              const o = doc.createElement('option');
              o.value = v;
              o.textContent = v;
              o.selected = v === ctx.activeView;
              s.append(o);
            }
            s.addEventListener('change', () => ctx.onView(s.value));
            group.append(s);
          } else {
            const g = el(doc, 'div', 'war-calendar__view-group');
            g.setAttribute('role', 'group');
            g.setAttribute('aria-label', ctx.labels.views);
            for (const v of ctx.views) {
              const b = button(doc, 'war-calendar__view-btn', v, () => ctx.onView(v));
              b.dataset.view = v;
              b.setAttribute('aria-pressed', String(v === ctx.activeView));
              g.append(b);
            }
            group.append(g);
          }
          break;
        }
        default: {
          const custom = ctx.buttons.find((b) => b.id === token);
          if (!custom) break;
          const b = button(doc, 'war-calendar__custom', custom.label, custom.onClick, custom.disabled?.() ?? false);
          b.dataset.buttonId = custom.id;
          if (custom.hint) b.title = custom.hint;
          if (custom.active?.()) b.setAttribute('aria-pressed', 'true');
          group.append(b);
        }
      }
    }
    frag.append(group);
  }
  return frag;
}
