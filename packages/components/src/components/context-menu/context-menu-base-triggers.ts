import { getContextMenuHost } from './context-menu-host.js';
import { ContextMenuBaseState } from './context-menu-base-state.js';

/** Right click, long press, delegated and contrast triggers of the context menu.
 *
 * @fires {CustomEvent<{id: string}>} war-before-select - Cancel it to ignore the choice.
 * @fires {CustomEvent<{id: string, error: string}>} war-action-error - An item action threw.
 */
export abstract class ContextMenuBaseTriggers extends ContextMenuBaseState {
  /** Records where the menu was requested and which target owns it. */
  private pointAt(event: Event): void {
    const mouse = event as MouseEvent;
    const target = mouse.composedPath()[0] as Element;
    if (!this.has_('contextmenu') && !this.has_('longpress')) return;
    this.capture(target);
    // The context-menu key reports no position: open next to the target.
    this.anchorPoint =
      mouse.clientX || mouse.clientY
        ? { x: mouse.clientX, y: mouse.clientY }
        : undefined;
  }

  /** Listens for right click, long press and the context-menu key on the element. */
  private bindOwnTriggers(): void {
    const own = (event: Event) => {
      const path = event.composedPath();
      if (path.some((n) => n instanceof Element && n.matches('[part="panel"]')))
        return;
      if (!this.has_('contextmenu') && !this.has_('longpress')) return;
      this.pointAt(event);
      // A primary click on the target area dismisses an open menu.
      if (
        this.open &&
        event.type === 'pointerdown' &&
        (event as PointerEvent).button === 0
      )
        void this.hide('outside');
    };
    const key = (event: Event) => {
      const { key: name, shiftKey } = event as KeyboardEvent;
      if (name === 'ContextMenu' || (shiftKey && name === 'F10'))
        this.anchorPoint = undefined;
    };
    this.addEventListener('contextmenu', own, true);
    this.addEventListener('pointerdown', own, true);
    this.addEventListener('keydown', key, true);
    this.disposables.add(() => {
      this.removeEventListener('contextmenu', own, true);
      this.removeEventListener('pointerdown', own, true);
      this.removeEventListener('keydown', key, true);
    });
  }

  /** Opens the menu for any element of the page matching `targets`. */
  private bindDelegatedTrigger(): void {
    const host = getContextMenuHost(this);
    const doc = this.ownerDocument;
    const delegated = (event: Event) => {
      if (!host.targets || this.disabled) return;
      const target = (event.composedPath()[0] as Element).closest?.(
        host.targets,
      );
      if (!target) return;
      event.preventDefault();
      this.pointAt(event);
      void this.hide('group').then(async () => {
        this.anchor = target;
        await this.show('contextmenu');
      });
    };
    doc.addEventListener('contextmenu', delegated);
    this.disposables.add(() => doc.removeEventListener('contextmenu', delegated));
  }

  /** Warns once in development when the panel contrast is below WCAG AA. */
  private bindContrastWarning(): void {
    const host = getContextMenuHost(this);
    const warn = () => {
      const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } })
        .process?.env;
      const dev = env?.NODE_ENV !== 'production';
      if (!dev || host.contrastWarned) return;
      void host.contrastReport().then((rows) => {
        const failing = rows.filter((row) => !row.pass);
        if (!failing.length || host.contrastWarned) return;
        host.contrastWarned = true;
        console.warn(
          `war-context-menu: contrast below WCAG AA: ${failing
            .map(
              (row) => `${row.name} ${row.ratio}:1 (needs ${row.required}:1)`,
            )
            .join('; ')}`,
        );
      });
    };
    this.addEventListener('war-after-open', warn);
    this.disposables.add(() =>
      this.removeEventListener('war-after-open', warn),
    );
  }

  private has_(trigger: string): boolean {
    return this.trigger.split(/[\s|]+/).includes(trigger);
  }

  private capture(target: Element, data?: unknown): void {
    const host = getContextMenuHost(this);
    host.contextData = data ?? {
      ...target.closest<HTMLElement>('[data-context]')?.dataset,
    };
    if (host.contextItems) host.items = host.contextItems(host.contextData);
  }
}
