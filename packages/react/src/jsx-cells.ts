import type { ReactNode } from 'react';
import type { CellRenderer } from '@warlockcode/warui-core';

/** The part of a React root these adapters use. */
export interface JsxRoot {
  render(children: ReactNode): void;
  unmount(): void;
}

/** Pass `createRoot` from `react-dom/client`. */
export type CreateJsxRoot = (container: HTMLElement) => JsxRoot;

/**
 * Renders a cell with JSX (GRID-A02-F06). The root is reused on refresh and
 * unmounted after the current React commit.
 */
export function createJsxCellRenderer<TRow extends object, TParams = unknown>(
  createRoot: CreateJsxRoot,
  render: (props: Parameters<CellRenderer<TRow, TParams>>[0]) => ReactNode,
): CellRenderer<TRow, TParams> {
  return (props, container) => {
    const host = container.appendChild(
      container.ownerDocument.createElement('span'),
    );
    const root = createRoot(host);
    root.render(render(props));
    return {
      refresh: (next) => root.render(render(next)),
      destroy: () => queueMicrotask(() => root.unmount()),
    };
  };
}

export interface JsxCellEditorProps {
  readonly value: string;
  /** Accessible name for the control. */
  readonly label: string;
  readonly commit: (value: string) => void;
  readonly cancel: () => void;
}

/**
 * Mounts a JSX editor in a container. Connect `commit` and `cancel` to
 * `createCellEditing` (`setEditorValue` and `stopEditing`). Returns the
 * function that unmounts it.
 */
export function createJsxCellEditor(
  createRoot: CreateJsxRoot,
  render: (props: JsxCellEditorProps) => ReactNode,
): (container: HTMLElement, props: JsxCellEditorProps) => () => void {
  return (container, props) => {
    const host = container.appendChild(
      container.ownerDocument.createElement('span'),
    );
    const root = createRoot(host);
    root.render(render(props));
    return () =>
      queueMicrotask(() => {
        root.unmount();
        host.remove();
      });
  };
}
