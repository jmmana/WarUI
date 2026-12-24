'use client';

import {
  createElement,
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from 'react';
import type { WarSpinnerProps as GeneratedWarSpinnerProps } from './generated/WarSpinner.js';
import { useWarUIConfig } from './war-ui-config.js';

export interface WarSpinnerProps
  extends Omit<GeneratedWarSpinnerProps, 'label'> {
  /** Text label or JSX content projected into `slot="label"`. */
  label?: string | ReactNode;
  /** Custom JSX indicator projected into `slot="indicator"`. */
  indicator?: ReactNode;
  children?: ReactNode;
  [dataAttr: `data-${string}`]: unknown;
}

type SpinnerNativeElement = HTMLElement & {
  [key: string]: unknown;
  label?: string;
};

const EVENT_PAIRS = [
  ['war-cancel', 'onCancel'],
  ['war-countchange', 'onCountchange'],
  ['war-show', 'onShow'],
  ['war-hide', 'onHide'],
  ['war-timeout', 'onTimeout'],
  ['war-modechange', 'onModechange'],
  ['war-settle', 'onSettle'],
  ['war-escalate', 'onEscalate'],
  ['war-stagechange', 'onStagechange'],
  ['war-retry', 'onRetry'],
  ['war-taskchange', 'onTaskchange'],
  ['war-restore', 'onRestore'],
  ['war-spinner-message-change', 'onSpinnerMessageChange'],
  ['war-spinner-stall', 'onSpinnerStall'],
  ['war-spinner-diagnostics', 'onSpinnerDiagnostics'],
] as const;

const EVENT_KEYS = new Set<string>(EVENT_PAIRS.map(([, cb]) => cb));

/**
 * React 18/19 `<WarSpinner>` wrapper supporting JSX `label` and `indicator` slots,
 * typed `onCancel` callbacks, `StrictMode` safety, and `WarUIConfigProvider` tag routing.
 */
export const WarSpinner = forwardRef<HTMLElement, WarSpinnerProps>(
  function WarSpinner(props, ref) {
    const {
      label,
      indicator,
      children,
      onCancel,
      onCountchange,
      onShow,
      onHide,
      onTimeout,
      onModechange,
      onSettle,
      onEscalate,
      onStagechange,
      onRetry,
      onTaskchange,
      onRestore,
      onSpinnerMessageChange,
      onSpinnerStall,
      onSpinnerDiagnostics,
      ...rest
    } = props;
    const config = useWarUIConfig();
    const elementRef = useRef<SpinnerNativeElement>(null);
    useImperativeHandle(ref, () => elementRef.current as HTMLElement, []);

    const isStringLabel = typeof label === 'string';
    const tagPrefix = config.tagPrefix?.trim();
    const tagName =
      tagPrefix && tagPrefix !== 'war' ? `${tagPrefix}-spinner` : 'war-spinner';

    const domProps: Record<string, unknown> = {};
    const componentProps: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(rest)) {
      if (EVENT_KEYS.has(key) || value === undefined) continue;
      // Pass standard HTML/DOM attributes down to createElement; sync component props via ref.
      if (
        key === 'className' ||
        key === 'style' ||
        key === 'id' ||
        key === 'role' ||
        key === 'tabIndex' ||
        key === 'hidden' ||
        key === 'dir' ||
        key === 'lang' ||
        key === 'title' ||
        key.startsWith('data-') ||
        key.startsWith('aria-')
      ) {
        domProps[key] = value;
      } else {
        componentProps[key] = value;
      }
    }
    if (isStringLabel) {
      componentProps.label = label;
    }

    const callbacks: Record<string, ((event: CustomEvent<unknown>) => void) | undefined> = {
      onCancel,
      onCountchange,
      onShow,
      onHide,
      onTimeout,
      onModechange,
      onSettle,
      onEscalate,
      onStagechange,
      onRetry,
      onTaskchange,
      onRestore,
      onSpinnerMessageChange,
      onSpinnerStall,
      onSpinnerDiagnostics,
    };

    useLayoutEffect(() => {
      const node = elementRef.current;
      if (!node) return;
      for (const [key, value] of Object.entries(componentProps)) {
        node[key] = value;
      }
      const cleanups = EVENT_PAIRS.map(([eventName, callbackName]) => {
        const handler = (event: Event): void => {
          callbacks[callbackName]?.(event as CustomEvent<unknown>);
        };
        node.addEventListener(eventName, handler);
        return () => node.removeEventListener(eventName, handler);
      });
      return () => {
        for (const cleanup of cleanups) cleanup();
      };
    });

    const slottedChildren: ReactNode[] = [];
    if (indicator !== undefined && indicator !== null) {
      slottedChildren.push(
        createElement(
          'span',
          { key: 'war-spinner-indicator', slot: 'indicator', style: { display: 'contents' } },
          indicator,
        ),
      );
    }
    if (!isStringLabel && label !== undefined && label !== null) {
      slottedChildren.push(
        createElement(
          'span',
          { key: 'war-spinner-label', slot: 'label', style: { display: 'contents' } },
          label,
        ),
      );
    }
    if (children !== undefined && children !== null) {
      slottedChildren.push(children);
    }

    return createElement(
      tagName,
      { ...domProps, ref: elementRef },
      ...slottedChildren,
    );
  },
);
