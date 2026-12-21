import type { WarAvatar, WarAvatarSelectDetail } from './war-avatar.js';
import type { PropertyValues } from 'lit';
import { enumOr, clamp } from '../../base/variants.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { parseCount, LAYOUTS, SPACINGS, SIZES, SELECTION_MODES, MAX_OVERLAP, DEFAULT_OVERLAP } from './avatar-group-base-properties.js';
import { AvatarGroupPropertiesBase } from './avatar-group-base-properties.js';


/** Holds the avatar syncing, selection, keyboard navigation and overflow behavior of the avatar group. */
export class AvatarGroupBehaviorBase extends AvatarGroupPropertiesBase {
  /** The avatars of the group, in document order. */
  get avatars(): WarAvatar[] {
    return [...this.children].filter(
      (child): child is WarAvatar => child.localName === 'war-avatar',
    );
  }


  /** Number of avatars hidden by `max` (0 when unlimited). */
  get hiddenCount(): number {
    const max = parseCount(this.max);
    return max > 0 ? Math.max(0, this.count - max) : 0;
  }


  /** Values of the selected avatars, in document order. */
  get value(): string[] {
    return this.avatars
      .filter((avatar) => avatar.selected)
      .map((avatar) => avatar.resolvedValue);
  }


  /** True when `capacity` is set and reached. */
  get full(): boolean {
    const capacity = parseCount(this.capacity);
    return capacity > 0 && this.count >= capacity;
  }


  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('war-select', this.handleSelect);
    this.addEventListener('keydown', this.handleArrowNavigation);
    this.disposables.add(() =>
      this.removeEventListener('war-select', this.handleSelect),
    );
    this.disposables.add(() => this.removeEventListener('keydown', this.handleArrowNavigation));
  }


  protected readonly handleArrowNavigation = (event: KeyboardEvent): void => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const target = event.target;
    const avatars = this.avatars.filter((avatar) => !avatar.disabled && !avatar.hasAttribute('data-war-overflow'));
    const index = avatars.findIndex((avatar) => avatar === target);
    if (index < 0 || avatars.length < 2) return;
    const explicitDirection = this.getAttribute('dir')?.toLowerCase();
    const direction = explicitDirection === 'rtl' || explicitDirection === 'ltr'
      ? explicitDirection
      : getComputedStyle(this).direction || this.ownerDocument.documentElement.dir || 'ltr';
    const forward = (event.key === 'ArrowRight') !== (direction === 'rtl');
    const next = avatars[(index + (forward ? 1 : -1) + avatars.length) % avatars.length];
    event.preventDefault();
    next?.focus();
  };


  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('layout'))
      this.layout = enumOr(this.layout, LAYOUTS, 'stack');
    if (changed.has('spacing'))
      this.spacing = enumOr(this.spacing, SPACINGS, 'sm');
    if (changed.has('size')) this.size = enumOr(this.size, SIZES, 'md');
    if (changed.has('selectionMode'))
      this.selectionMode = enumOr(this.selectionMode, SELECTION_MODES, 'none');
    if (changed.has('overlap'))
      this.overlap = clamp(this.overlap, 0, MAX_OVERLAP, DEFAULT_OVERLAP);
    if (changed.has('max')) this.max = parseCount(this.max);
    if (changed.has('capacity')) this.capacity = parseCount(this.capacity);
    if (changed.has('maxSelected'))
      this.maxSelected = parseCount(this.maxSelected);
  }


  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('items') || changed.has('fields')) this.syncItemAvatars();
    this.syncAvatars(changed.has('selectionMode'));
    if (
      !this.label.trim() &&
      !this.hasAttribute('aria-label') &&
      !this.hasAttribute('aria-labelledby')
    ) {
      devWarn(
        'war-avatar-group',
        'an avatar group needs a label as its accessible name.',
        (this.constructor as { development?: boolean }).development || isDevMode(),
      );
    }
  }


  /** Creates or updates the data-backed avatars while reusing existing nodes by index. */
  protected syncItemAvatars(): void {
    const existing = [...this.children].filter(
      (child): child is WarAvatar => child.localName === 'war-avatar' && child.hasAttribute('data-war-item'),
    );
    if (this.items === undefined) {
      existing.forEach((avatar) => avatar.remove());
      return;
    }
    const fields = this.fields ?? {};
    this.items.forEach((item, index) => {
      const avatar = existing[index] ?? this.ownerDocument.createElement('war-avatar') as WarAvatar;
      avatar.setAttribute('data-war-item', '');
      const textValue = (value: unknown): string | undefined =>
        typeof value === 'string' || typeof value === 'number' ? String(value) : undefined;
      const record = item && typeof item === 'object' ? item : {};
      const assign = (property: 'name' | 'value' | 'src' | 'label' | 'subtitle', field: string | undefined) => {
        avatar[property] = field ? textValue(record[field]) : undefined;
      };
      assign('name', fields.name);
      assign('value', fields.value);
      assign('src', fields.src);
      const status = fields.status ? record[fields.status] : undefined;
      avatar.status = typeof status === 'string' && ['online', 'away', 'busy', 'offline'].includes(status)
        ? status as NonNullable<WarAvatar['status']>
        : undefined;
      assign('label', fields.label);
      assign('subtitle', fields.subtitle);
      if (!avatar.isConnected) this.append(avatar);
    });
    existing.slice(this.items.length).forEach((avatar) => avatar.remove());
  }


  /** Pushes group state (size, limit, selection mode, disabled) into the avatars. */
  protected syncAvatars(modeChanged: boolean): void {
    const avatars = this.avatars;
    const max = parseCount(this.max);
    let isFirst = true;
    avatars.forEach((avatar, index) => {
      const hidden = max > 0 && index >= max;
      avatar.toggleAttribute('data-war-overflow', hidden);
      avatar.toggleAttribute('data-war-first', !hidden && isFirst);
      if (!hidden) isFirst = false;
      const role = avatar.getAttribute('role');
      if (role === null || role === 'img') {
        if (role === 'img') avatar.removeAttribute('aria-label');
        avatar.setAttribute('role', 'listitem');
        avatar.removeAttribute('aria-hidden');
        avatar.requestUpdate();
      }
      if (avatar.getAttribute('role') === 'listitem') {
        avatar.setAttribute('aria-posinset', String(index + 1));
        avatar.setAttribute('aria-setsize', String(avatars.length));
      }
      avatar.size = this.size;
      if (this.selectionMode !== 'none') avatar.selectable = true;
      else if (modeChanged && this.hasUpdated) avatar.selectable = false;
      if (this.disabled) {
        if (!avatar.disabled) this.disabledByGroup.add(avatar);
        avatar.disabled = true;
      } else if (this.disabledByGroup.has(avatar)) {
        this.disabledByGroup.delete(avatar);
        avatar.disabled = false;
      }
    });
    if (this.selectionMode === 'single') {
      const selected = avatars.filter((avatar) => avatar.selected);
      selected.slice(1).forEach((avatar) => (avatar.selected = false));
    }
    if (this.count !== avatars.length) this.count = avatars.length;
  }


  protected readonly handleSlotChange = (): void => {
    this.syncAvatars(false);
  };


  protected readonly handleSelect = (event: Event): void => {
    const target = event.target;
    const mode = this.selectionMode;
    if (
      mode === 'none' ||
      !(target instanceof HTMLElement) ||
      target.parentElement !== this ||
      target.localName !== 'war-avatar'
    )
      return;
    const { selected, value } = (event as CustomEvent<WarAvatarSelectDetail>)
      .detail;
    const current = this.value;
    let next: string[];
    if (mode === 'single') {
      next = selected ? [value] : [];
    } else if (selected) {
      if (this.maxSelected > 0 && current.length >= this.maxSelected) {
        event.preventDefault();
        return;
      }
      next = [...current, value];
    } else {
      next = current.filter((item) => item !== value);
    }
    if (mode === 'single' && selected)
      this.avatars.forEach((avatar) => {
        if (avatar !== target) avatar.selected = false;
      });
    this.emit('selection-change', { value: next, mode });
  };


  /** Clears the selection programmatically (no event). */
  reset(): void {
    this.avatars.forEach((avatar) => (avatar.selected = false));
  }


  protected activateOverflow(): void {
    const hidden = this.avatars.slice(parseCount(this.max));
    this.emit('overflow', {
      count: hidden.length,
      names: hidden.map((avatar) => avatar.name),
      values: hidden.map((avatar) => avatar.resolvedValue),
    });
  }


  protected activateAdd(): void {
    if (this.disabled || this.full) return;
    this.emit('add', {});
  }
}
