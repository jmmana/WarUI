export interface WarGridFormatSettings {
  readonly numberFormat?: string;
  readonly align?: 'left' | 'center' | 'right';
  readonly bold?: boolean;
}

/** Format dialog model: applies settings to the selected scope when canFormat allows and notifies. */
export function createGridFormatDialog(
  options: {
    canFormat?: (scope: string) => boolean;
    onFormatChange?: (scope: string, f: WarGridFormatSettings) => void;
  } = {},
) {
  const formats = new Map<string, WarGridFormatSettings>();
  return {
    apply(scope: string, settings: WarGridFormatSettings): boolean {
      if (options.canFormat && !options.canFormat(scope)) return false;
      formats.set(scope, { ...formats.get(scope), ...settings });
      options.onFormatChange?.(scope, formats.get(scope)!);
      return true;
    },
    get: (scope: string) => formats.get(scope),
  };
}
