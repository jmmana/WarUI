export interface WarAvatarAdapterFields {
  name?: string;
  src?: string;
  value?: string;
  status?: string;
}

export interface WarAvatarDataAdapter<TData extends object> {
  toAvatar(data: TData): WarAvatarAdapterFields;
  fromAvatar(data: TData, changes: WarAvatarAdapterFields): TData;
}

/** Creates an immutable, two-way adapter from application fields to avatar props. */
export function createAvatarDataAdapter<TData extends object>(
  fields: Readonly<Partial<Record<keyof WarAvatarAdapterFields, keyof TData | string>>>,
): WarAvatarDataAdapter<TData> {
  const read = (data: object, path: string): unknown =>
    path.split('.').reduce<unknown>(
      (current, key) =>
        current !== null && typeof current === 'object'
          ? (current as Record<string, unknown>)[key]
          : undefined,
      data,
    );
  const write = (target: Record<string, unknown>, path: string, value: unknown): void => {
    const [key, ...rest] = path.split('.');
    if (!key) return;
    if (rest.length === 0) {
      target[key] = value;
      return;
    }
    const current = target[key];
    target[key] = current !== null && typeof current === 'object' ? { ...current } : {};
    write(target[key] as Record<string, unknown>, rest.join('.'), value);
  };
  return {
    toAvatar(data) {
      const result: WarAvatarAdapterFields = {};
      for (const [avatarField, sourcePath] of Object.entries(fields) as [keyof WarAvatarAdapterFields, string][]) {
        const value = read(data, sourcePath);
        if (value === null || value === undefined) continue;
        result[avatarField] =
          typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint'
            ? String(value)
            : (JSON.stringify(value) ?? '');
      }
      return result;
    },
    fromAvatar(data, changes) {
      const next = { ...data };
      for (const [avatarField, sourcePath] of Object.entries(fields) as [keyof WarAvatarAdapterFields, string][]) {
        const value = changes[avatarField];
        if (value !== undefined) write(next as Record<string, unknown>, sourcePath, value);
      }
      return next;
    },
  };
}

export interface WarAvatarTestState {
  accessibleName: string;
  description: string;
  state: string;
  selected: boolean;
  disabled: boolean;
}

/** Small DOM driver for deterministic component and browser tests. */
export function createAvatarTestDriver(element: HTMLElement) {
  return {
    setData(data: Partial<WarAvatarAdapterFields>) {
      for (const [key, value] of Object.entries(data)) {
        if (value === undefined) continue;
        (element as HTMLElement & Record<string, unknown>)[key] = value;
      }
    },
    interact(action: 'click' | 'focus' | 'blur' | 'key', value?: string) {
      if (action === 'key') element.dispatchEvent(new KeyboardEvent('keydown', { key: value ?? 'Enter', bubbles: true }));
      else if (action === 'click') element.click();
      else element.dispatchEvent(new FocusEvent(action, { bubbles: true }));
    },
    read(): WarAvatarTestState {
      const avatar = element as HTMLElement & {
        accessibleName?: string;
        describe?: () => string;
        state?: string;
        selected?: boolean;
        disabled?: boolean;
      };
      return {
        accessibleName: avatar.accessibleName ?? element.getAttribute('aria-label') ?? '',
        description: avatar.describe?.() ?? '',
        state: avatar.state ?? 'idle',
        selected: avatar.selected ?? false,
        disabled: avatar.disabled ?? false,
      };
    },
  };
}
