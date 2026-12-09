import {
  createElement,
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type HTMLAttributes,
} from 'react';
import type { WarDiagram as WarDiagramElement } from '@warlockcode/warui';
import type {
  DiagramConnector,
  DiagramLayoutOptions,
  DiagramLayoutType,
  DiagramModel,
  DiagramNodeInput,
} from '@warlockcode/warui-core';
import '@warlockcode/warui/components/diagram/war-diagram';

/** The imperative handle of `<WarDiagram>`; the ref is `null` after unmount. */
export interface WarDiagramHandle {
  /** Fits the whole diagram in view. */
  fitView(): void;
  /** The native `<war-diagram>` element, for anything the props do not cover. */
  getInstance(): WarDiagramElement | null;
  /** Moves keyboard focus into the diagram. */
  focus(): void;
}

type Callbacks = {
  /** `war-node-select`: a node was selected. */
  onNodeSelect?: (event: CustomEvent<{ id: string; ids: string[] }>) => void;
  /** `war-change`: the diagram data was changed by the user. */
  onChange?: (event: CustomEvent<{ type: string; detail: unknown }>) => void;
  /** `war-selection-change`. */
  onSelectionChange?: (
    event: CustomEvent<{ ids: string[]; connectorIds: string[] }>,
  ) => void;
  /** `war-viewport-change`. */
  onViewportChange?: (event: CustomEvent<Record<string, unknown>>) => void;
  /** `war-search-results`. */
  onSearchResults?: (
    event: CustomEvent<{ query: string; ids: string[]; total: number }>,
  ) => void;
  /** Any other `war-*` event: `onFooBar` listens to `war-foo-bar`. */
  [handler: `on${string}`]: ((event: CustomEvent<never>) => void) | undefined;
};

export type WarDiagramProps = Omit<
  HTMLAttributes<HTMLElement>,
  'onChange' | 'onSelect' | `on${string}`
> &
  Callbacks & {
    nodes?: readonly DiagramNodeInput[];
    edges?: readonly DiagramConnector[];
    model?: DiagramModel;
    /** A preset name (attribute) or an options object (property). */
    layout?: DiagramLayoutType | 'manual' | DiagramLayoutOptions;
    readOnly?: boolean;
    /** Any other element property, for example `theme`, `a11yEnabled` or `virtualizationEnabled`. */
    [property: string]: unknown;
  };

/** Props that React passes to the element as attributes, not as properties. */
const ATTRIBUTE_PROPS = new Set([
  'className',
  'style',
  'id',
  'title',
  'role',
  'slot',
  'lang',
  'dir',
  'hidden',
  'tabIndex',
  'children',
]);
const isAttributeProp = (key: string) =>
  ATTRIBUTE_PROPS.has(key) || key.startsWith('aria-') || key.startsWith('data-');
const isHandler = (key: string, value: unknown) =>
  /^on[A-Z]/.test(key) && typeof value === 'function';
const eventName = (handler: string) =>
  `war-${handler.slice(2).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()}`;

/**
 * React wrapper for `<war-diagram>`. Props are copied to the element only when
 * they change (arrays by identity: replace them, do not mutate them), every
 * `onXxx` prop listens to `war-xxx` through one stable listener that calls the
 * latest callback, and the ref is a typed handle.
 */
export const WarDiagram = forwardRef<WarDiagramHandle, WarDiagramProps>(
  function WarDiagram(props, ref) {
    const element = useRef<WarDiagramElement | null>(null);
    const latest = useRef(props);
    latest.current = props;
    const applied = useRef(new Map<string, unknown>());

    useImperativeHandle(
      ref,
      () => ({
        fitView: () => element.current?.fitView(),
        getInstance: () => element.current,
        focus: () => element.current?.focus(),
      }),
      [],
    );

    // Copy changed props to the element: no re-creation, no work for equal values.
    useLayoutEffect(() => {
      const target = element.current as unknown as Record<string, unknown> | null;
      if (!target) return;
      for (const [key, value] of Object.entries(props)) {
        if (isAttributeProp(key) || isHandler(key, value)) continue;
        if (applied.current.has(key) && Object.is(applied.current.get(key), value))
          continue;
        applied.current.set(key, value);
        // A string `layout` is the element's attribute; an options object is a property.
        if (key === 'layout' && typeof value === 'string')
          element.current?.setAttribute('layout', value);
        else if (key === 'layout' && element.current?.hasAttribute('layout')) {
          element.current.removeAttribute('layout');
          target[key] = value;
        } else if (value !== undefined) target[key] = value;
      }
    });

    // One listener per event name, however often the callbacks change.
    const names = Object.entries(props)
      .filter(([key, value]) => isHandler(key, value))
      .map(([key]) => key)
      .sort()
      .join(',');
    useLayoutEffect(() => {
      const target = element.current;
      if (!target || !names) return;
      const disposers = names.split(',').map((handler) => {
        const listener = (event: Event) => {
          const callback = (latest.current as Record<string, unknown>)[handler];
          if (typeof callback === 'function')
            (callback as (e: Event) => void)(event);
        };
        const type = eventName(handler);
        target.addEventListener(type, listener);
        return () => target.removeEventListener(type, listener);
      });
      return () => disposers.forEach((dispose) => dispose());
    }, [names]);

    const attributes: Record<string, unknown> = { ref: element };
    for (const [key, value] of Object.entries(props))
      if (isAttributeProp(key)) attributes[key === 'className' ? 'class' : key] = value;
    return createElement('war-diagram', attributes);
  },
);
