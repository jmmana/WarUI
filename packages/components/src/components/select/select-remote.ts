/** Selection of "everything except" a set, so Select all needs no full load. */
export class AllExceptSelection {
  private except = new Set<unknown>();
  all = false;

  selectAll(): void {
    this.all = true;
    this.except.clear();
  }

  clear(): void {
    this.all = false;
    this.except.clear();
  }

  /** Toggles one value; with all selected this records an exception. */
  toggle(value: unknown): void {
    if (this.all) {
      if (this.except.has(value)) this.except.delete(value);
      else this.except.add(value);
    } else if (this.except.has(value)) this.except.delete(value);
    else this.except.add(value);
  }

  has(value: unknown): boolean {
    return this.all ? !this.except.has(value) : this.except.has(value);
  }

  /** How many are selected given the server total. */
  count(total: number): number {
    return this.all ? total - this.except.size : this.except.size;
  }

  /** Describes the selection for the server. */
  toQuery(): { mode: 'all-except' | 'only'; ids: unknown[] } {
    return { mode: this.all ? 'all-except' : 'only', ids: [...this.except] };
  }
}

/** Resolves unknown ids in batches of `size`, in order. */
export async function resolveInBatches<T>(
  ids: readonly unknown[],
  size: number,
  resolve: (batch: unknown[]) => Promise<T[]>,
): Promise<T[]> {
  const result: T[] = [];
  for (let i = 0; i < ids.length; i += Math.max(1, size))
    result.push(...(await resolve(ids.slice(i, i + Math.max(1, size)))));
  return result;
}

/** Rows to request for a scroll position when the server supports offsets. */
export function remoteWindow(
  scrollTop: number,
  viewport: number,
  rowHeight: number,
  total: number,
  overscan = 5,
): { offset: number; limit: number; height: number } {
  const first = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const last = Math.min(
    total,
    Math.ceil((scrollTop + viewport) / rowHeight) + overscan,
  );
  return {
    offset: first,
    limit: Math.max(0, last - first),
    height: total * rowHeight,
  };
}

export interface AuditFinding {
  rule: string;
  ok: boolean;
  detail: string;
}

/** Local accessibility checks on a rendered select; nothing leaves the device. */
export function auditSelectAccessibility(root: ParentNode): AuditFinding[] {
  const trigger = root.querySelector('[part~=trigger]');
  const list = root.querySelector('[role=listbox]');
  const named = (el: Element | null) =>
    !!el &&
    !!(
      el.getAttribute('aria-label') ||
      el.getAttribute('aria-labelledby') ||
      el.textContent?.trim()
    );
  return [
    {
      rule: 'trigger-has-role',
      ok: !!trigger?.getAttribute('role'),
      detail: 'The trigger exposes a role.',
    },
    {
      rule: 'trigger-has-name',
      ok: named(trigger),
      detail: 'The trigger has an accessible name.',
    },
    {
      rule: 'expanded-state',
      ok: trigger?.hasAttribute('aria-expanded') ?? false,
      detail: 'aria-expanded is present.',
    },
    {
      rule: 'listbox-name',
      ok: !list || named(list),
      detail: 'An open listbox is named.',
    },
  ];
}
