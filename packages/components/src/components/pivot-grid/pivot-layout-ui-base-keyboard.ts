import { type WarPivotGridArea, PIVOT_AREAS } from './pivot-layout.js';
import type { GrabState } from './pivot-layout-aliases.js';
import { getReorderKey, getReorderIndex } from './pivot-a11.js';
import { PivotLayoutMoveBase } from './pivot-layout-ui-base-move.js';

/** Holds the chip keyboard handling and the move menu actions of the field list controller. */
export abstract class PivotLayoutKeyboardBase extends PivotLayoutMoveBase {
  protected keyboardMode(): 'menu' | 'grab' | 'both' {
    return this.host.fieldList?.keyboardMoveMode ?? 'both';
  }


  onChipKey(
    event: KeyboardEvent,
    id: string,
    area: WarPivotGridArea | undefined,
  ): void {
    const sc = this.host.fieldList?.shortcuts ?? {};
    const mode = this.keyboardMode();
    const g = this.grab;
    if (!g && this.reorderByKey(event, id)) return;
    if (g) return this.onGrabKey(event, g, area);
    if (
      (mode === 'grab' || mode === 'both') &&
      event.key === (sc.grab ?? ' ')
    ) {
      this.startGrab(event, id);
      return;
    }
    if (
      (mode === 'menu' || mode === 'both') &&
      event.key === (sc.menu ?? 'Enter')
    ) {
      this.openMoveMenu(event, id);
      return;
    }
    if (event.key === 'Delete') {
      event.preventDefault();
      this.model.removeField(id, 'keyboard');
    }
  }


  protected onGrabKey(event: KeyboardEvent, g: GrabState, area: WarPivotGridArea | undefined): void {
    const sc = this.host.fieldList?.shortcuts ?? {};
    const areas = PIVOT_AREAS;
    let { area: ta, index } = g;
    const count = (a: WarPivotGridArea) => this.model.areaIds(a).length;
    if (event.key === 'Escape') {
      event.preventDefault();
      this.grab = undefined;
      this.announce(this.t('grab.canceled'));
      return this.host.requestUpdate();
    }
    if (event.key === 'Enter' || event.key === (sc.grab ?? ' ')) {
      this.dropGrab(event, g);
      return;
    }
    if (event.key === 'ArrowUp') index = Math.max(0, index - 1);
    else if (event.key === 'ArrowDown')
      index = Math.min(count(ta), index + 1);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const i = areas.indexOf(ta) + (event.key === 'ArrowRight' ? 1 : -1);
      ta = areas[(i + areas.length) % areas.length] as WarPivotGridArea;
      index = count(ta);
    } else return;
    event.preventDefault();
    this.grab = { id: g.id, area: ta, index };
    this.announce(
      this.t('grab.target', {
        area: this.areaLabel(ta),
        position: index + 1,
        count: count(ta) + (area === ta ? 0 : 1),
      }),
    );
    return this.host.requestUpdate();
  }


  protected dropGrab(event: KeyboardEvent, g: GrabState): void {
    event.preventDefault();
    this.grab = undefined;
    const res = this.moveWithEvents(g.id, g.area, g.index, 'keyboard');
    if (res.ok)
      this.announce(
        this.t('grab.dropped', {
          field: this.chipLabel(g.id),
          area: this.areaLabel(g.area),
          position: g.index + 1,
        }),
      );
    void this.host.updateComplete.then(() => this.focusChip(g.id));
  }


  protected startGrab(event: KeyboardEvent, id: string): void {
    event.preventDefault();
    const info = this.model.fieldInfo(id);
    this.grab = {
    id,
    area: info?.area ?? 'rows',
    index: info?.areaIndex ?? this.model.areaIds('rows').length,
    };
    this.announce(this.t('grab.picked', { field: this.chipLabel(id) }));
    return this.host.requestUpdate();
  }


  protected openMoveMenu(event: KeyboardEvent, id: string): void {
    event.preventDefault();
    this.menu = { id };
    this.host.requestUpdate();
    void this.host.updateComplete.then(() =>
    this.host.shadowRoot
      ?.querySelector<HTMLElement>('[role="menuitem"]:not([disabled])')
      ?.focus(),
    );
    return;
  }


  /** Alt+Arrow (or the configured modifier) moves a chip one place in its area. */
  protected reorderByKey(event: KeyboardEvent, id: string): boolean {
    const dir = getReorderKey(
      event.key,
      this.host.a11y?.reorderModifier ?? 'Alt',
      event,
      this.host.a11y?.direction === 'rtl',
    );
    const info = this.model.fieldInfo(id);
    if (!dir || !info?.area) return false;
    event.preventDefault();
    const size = this.model.areaIds(info.area).length;
    const to = getReorderIndex(info.areaIndex, size, dir);
    if (to.disabled) return true;
    this.moveWithEvents(id, info.area, to.index, 'keyboard');
    this.announce(`${this.chipLabel(id)} moved, ${to.index + 1} of ${size}`);
    void this.host.updateComplete.then(() => this.focusChip(id));
    return true;
  }


  focusChip(id: string): void {
    this.host.shadowRoot
      ?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)
      ?.focus();
  }


  menuMove(area: WarPivotGridArea): void {
    const id = this.menu?.id;
    this.menu = undefined;
    if (!id) return;
    this.message = '';
    const res = this.moveWithEvents(
      id,
      area,
      Number.MAX_SAFE_INTEGER,
      'keyboard',
    );
    if (res.ok) void this.host.updateComplete.then(() => this.focusChip(id));
  }


  menuShift(delta: number): void {
    const id = this.menu?.id;
    this.menu = undefined;
    const info = id ? this.model.fieldInfo(id) : undefined;
    if (!id || !info?.area) return;
    this.moveWithEvents(
      id,
      info.area,
      Math.max(0, info.areaIndex + delta),
      'keyboard',
    );
    void this.host.updateComplete.then(() => this.focusChip(id));
  }


  menuRemove(): void {
    const id = this.menu?.id;
    this.menu = undefined;
    if (id) this.model.removeField(id, 'keyboard');
  }


  /** Whether `id` may go to `area` (used to disable menu items). */
  allowedIn(id: string, area: WarPivotGridArea): boolean {
    const field =
      this.model.working.values.find((v) => v.id === id)?.field ?? id;
    const rule = this.host.fieldDefMap.get(field);
    return !rule?.allowedAreas || rule.allowedAreas.includes(area);
  }
}
