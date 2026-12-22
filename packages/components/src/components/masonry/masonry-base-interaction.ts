import { getMasonryHost } from './masonry-host.js';
import { MasonryBaseReorder } from './masonry-base-reorder.js';

/** Roving focus, keyboard and pointer handling of the masonry. */
export abstract class MasonryBaseInteraction extends MasonryBaseReorder {
  // ----------------------------------------------------------- keyboard

  /** Update roving, run by the default mount. @exception default-path */
  private updateRoving(sequence: HTMLElement[]): void {
    const host = getMasonryHost(this);
    host.active = Math.min(host.active, Math.max(0, sequence.length - 1));
    sequence.forEach((element, index) => {
      if (host.keyboardNavigation)
        element.tabIndex = index === host.active ? 0 : -1;
    });
  }


  /** On focus in, run by the default mount. @exception default-path */
  private readonly onFocusIn = (event: FocusEvent): void => {
    const host = getMasonryHost(this);
    const list = host.sequence();
    const index = list.findIndex((element) =>
      element.contains(event.target as Node),
    );
    if (index >= 0 && index !== host.active) {
      host.active = index;
      this.updateRoving(list);
    }
  };


  private neighbour(from: HTMLElement, key: string): HTMLElement | undefined {
    const host = getMasonryHost(this);
    const here = host.geometry.get(from);
    if (!here) return undefined;
    const rtl = this.direction === 'rtl';
    const vector: Record<string, [number, number]> = {
      ArrowRight: [rtl ? -1 : 1, 0],
      ArrowLeft: [rtl ? 1 : -1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1],
    };
    const [dx, dy] = vector[key] ?? [0, 0];
    let best: HTMLElement | undefined;
    let score = Infinity;
    for (const [element, g] of host.geometry) {
      if (element === from) continue;
      const mx = g.x + g.width / 2 - (here.x + here.width / 2);
      const my = g.y + g.height / 2 - (here.y + here.height / 2);
      const along = mx * dx + my * dy;
      if (along <= 0) continue;
      const across = Math.abs(dx ? my : mx);
      const value = along + across * 2;
      if (value < score) {
        score = value;
        best = element;
      }
    }
    return best;
  }


  private readonly onKey = (event: KeyboardEvent): void => {
    const host = getMasonryHost(this);
    if (!host.keyboardNavigation) return;
    const list = host.sequence();
    const from = list.findIndex((element) =>
      element.contains(event.target as Node),
    );
    if (from < 0) return;
    const current = list[from]!;
    const arrows = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'];
    if (
      host.reorderable &&
      (event.key === ' ' || event.key === 'Enter') &&
      event.target === current
    ) {
      event.preventDefault();
      this.toggleGrab(current, from);
      return;
    }
    if (host.grabbed && event.key === 'Escape') {
      event.preventDefault();
      const now = host.everyItem().indexOf(host.grabbed);
      this.reorder(now, host.grabbedFrom, 'keyboard');
      this.drop(host.grabbed);
      return;
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      list[event.key === 'Home' ? 0 : list.length - 1]?.focus();
      return;
    }
    if (!arrows.includes(event.key)) return;
    event.preventDefault();
    if (host.grabbed === current || (host.reorderable && event.ctrlKey)) {
      this.moveByKey(list, from, event.key);
      return;
    }
    const next = this.neighbour(current, event.key);
    if (next) next.focus();
  };


  private toggleGrab(current: HTMLElement, from: number): void {
    const host = getMasonryHost(this);
    if (host.grabbed === current) this.drop(current);
    else {
      host.grabbed = current;
      host.grabbedFrom = host.everyItem().indexOf(current);
      current.setAttribute('data-grabbed', '');
      current.setAttribute('aria-pressed', 'true');
      this.speak(this.text('masonryGrabbed', { position: from + 1 }));
    }
  }

  private moveByKey(list: HTMLElement[], from: number, key: string): void {
    const host = getMasonryHost(this);
    const current = list[from]!;
    const step = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1;
    const target = list[from + step];
    if (!target) return;
    const all = host.everyItem();
    this.reorder(all.indexOf(current), all.indexOf(target), 'keyboard');
    void this.updateComplete.then(() => current.focus());
  }

  private drop(element: HTMLElement): void {
    const host = getMasonryHost(this);
    element.removeAttribute('data-grabbed');
    element.removeAttribute('aria-pressed');
    host.grabbed = null;
    this.speak(
      this.text('masonryDropped', {
        position: host.sequence().indexOf(element) + 1,
      }),
    );
  }


  // ----------------------------------------------------------- pointer

  private readonly onPointerDown = (event: PointerEvent): void => {
    const host = getMasonryHost(this);
    if (!host.reorderable || event.button !== 0) return;
    const element = host.sequence().find((item) =>
      item.contains(event.target as Node),
    );
    if (!element) return;
    const start = { x: event.clientX, y: event.clientY };
    const base = host.positions.get(element) ?? { x: 0, y: 0 };
    let moved = false;
    const move = (e: PointerEvent) => {
      const dx = (e.clientX - start.x) * host.dragElasticity;
      const dy = (e.clientY - start.y) * host.dragElasticity;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true;
      element.setAttribute('data-grabbed', '');
      if (host.followPointer)
        element.style.transform = `translate(${base.x + dx}px, ${base.y + dy}px)`;
    };
    const up = (e: PointerEvent) => {
      this.ownerDocument.removeEventListener('pointermove', move);
      this.ownerDocument.removeEventListener('pointerup', up);
      element.removeAttribute('data-grabbed');
      if (moved) {
        const box = this.getBoundingClientRect();
        const px = e.clientX - box.left;
        const py = e.clientY - box.top;
        const target = [...host.geometry].find(
          ([other, g]) =>
            other !== element &&
            px >= g.x &&
            px <= g.x + g.width &&
            py >= g.y &&
            py <= g.y + g.height,
        )?.[0];
        const all = host.everyItem();
        if (target)
          this.reorder(all.indexOf(element), all.indexOf(target), 'pointer');
      }
      this.layout();
    };
    this.ownerDocument.addEventListener('pointermove', move);
    this.ownerDocument.addEventListener('pointerup', up);
  };
}
