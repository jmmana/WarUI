import { devWarn } from '../../base/dev-warn.js';
import type { WarAccordionCore } from './accordion-core.js';

type Handler<E> = (event: E) => void;
export interface WarAccordionTriggerProps {
  id: string;
  type: 'button';
  'aria-expanded': boolean;
  'aria-controls': string;
  'aria-disabled'?: true;
  'data-war-trigger': string;
  className?: string;
  ref?: (element: HTMLElement | null) => void;
  onClick: Handler<Event>;
  onKeyDown: Handler<KeyboardEvent>;
  [custom: string]: unknown;
}
export interface WarAccordionPanelProps {
  id: string;
  role: 'region';
  'aria-labelledby': string;
  hidden: boolean;
  'data-war-panel': string;
  className?: string;
  [custom: string]: unknown;
}

const join = (...names: Array<string | undefined>): string | undefined =>
  names.filter(Boolean).join(' ') || undefined;

/** Headless prop getters over the DOM-free core; user props are composed, never replaced. */
export function createAccordionHeadless(
  core: WarAccordionCore,
  options: { idPrefix?: string } = {},
) {
  const prefix = options.idPrefix ?? 'war-headless';
  const triggerId = (id: string) => `${prefix}-${id}-trigger`;
  const panelId = (id: string) => `${prefix}-${id}-panel`;
  return {
    state: {
      get value() {
        return core.getState().value;
      },
      isExpanded: (id: string) => core.getState().expanded.includes(id),
    },
    actions: {
      toggle: (id: string) => core.toggle(id, 'user'),
      expand: (id: string) => core.expand(id, 'user'),
      collapse: (id: string) => core.collapse(id, 'user'),
    },
    getRootProps(user: { className?: string } = {}) {
      return {
        'data-war-root': '',
        ...user,
        className: join('war-accordion', user.className),
      };
    },
    getItemProps(id: string, user: { className?: string } = {}) {
      core.registerItem(id);
      return {
        'data-war-item': id,
        'data-state': core.getState().expanded.includes(id) ? 'open' : 'closed',
        ...user,
        className: join('war-accordion-item', user.className),
      };
    },
    getTriggerProps(
      id: string,
      user: Partial<WarAccordionTriggerProps> = {},
    ): WarAccordionTriggerProps {
      const state = core.getState();
      const userRef = user.ref;
      return {
        ...user,
        id: triggerId(id),
        type: 'button',
        'aria-expanded': state.expanded.includes(id),
        'aria-controls': panelId(id),
        'aria-disabled': state.disabled.includes(id) ? true : undefined,
        'data-war-trigger': id,
        className: join('war-accordion-trigger', user.className),
        ref: (element) => userRef?.(element),
        onClick: (event) => {
          user.onClick?.(event);
          if (!event.defaultPrevented) core.toggle(id, 'user');
        },
        onKeyDown: (event) => {
          user.onKeyDown?.(event);
          if (event.defaultPrevented) return;
          const triggers = [
            ...((event.currentTarget as HTMLElement | null)
              ?.closest('[data-war-root]')
              ?.querySelectorAll<HTMLElement>('[data-war-trigger]') ?? []),
          ];
          const at = triggers.indexOf(event.currentTarget as HTMLElement);
          const target =
            event.key === 'ArrowDown'
              ? triggers[(at + 1) % triggers.length]
              : event.key === 'ArrowUp'
                ? triggers[(at - 1 + triggers.length) % triggers.length]
                : event.key === 'Home'
                  ? triggers[0]
                  : event.key === 'End'
                    ? triggers[triggers.length - 1]
                    : undefined;
          if (target) {
            event.preventDefault();
            target.focus();
          }
        },
      };
    },
    getPanelProps(
      id: string,
      user: Partial<WarAccordionPanelProps> = {},
    ): WarAccordionPanelProps {
      return {
        ...user,
        id: panelId(id),
        role: 'region',
        'aria-labelledby': triggerId(id),
        hidden: !core.getState().expanded.includes(id),
        'data-war-panel': id,
        className: join('war-accordion-panel', user.className),
      };
    },
    /** Dev aid: warns for every registered item whose trigger props were not spread. */
    audit(root: ParentNode): string[] {
      const missing = core
        .getState()
        .items.filter(
          (id) => !root.querySelector(`[data-war-trigger="${CSS.escape(id)}"]`),
        );
      for (const id of missing)
        devWarn(
          'war-accordion-headless',
          `Item "${id}" is missing getTriggerProps(); spread it on the trigger element.`,
        );
      return missing;
    },
  };
}
