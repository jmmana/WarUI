
export interface WarResizableBoxSize {
  width: number;
  height: number;
}

export interface WarResizableBoxPreset {
  name: string;
  width: number | string;
  height: number | string;
}

export type Source = 'pointer' | 'touch' | 'keyboard' | 'api' | 'reset' | 'preset';

/** Properties a `<war-ui-config>` provider can default. */
export interface WarResizableBoxDiagnostic {
  code: 'no-label' | 'no-bounds' | 'no-keyboard-step';
  message: string;
}
