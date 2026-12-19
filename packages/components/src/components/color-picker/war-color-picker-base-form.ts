import type { WarColorPickerValue, WarColorPickerColor } from './color.js';
import { WarColorPickerBaseA11y } from './war-color-picker-base-a11y.js';

/** Form, validation and announcement options of the color picker. */
export abstract class WarColorPickerBaseForm extends WarColorPickerBaseA11y {
  declare getFallbackPair: () => { value: string; fallback: string };

  declare required: boolean | undefined;

  declare clearable: boolean | undefined;

  declare resettable: boolean | undefined;

  declare devWarnings: boolean | undefined;

  declare emptyValue: null | '' | undefined;

  declare emptyStart: boolean | undefined;

  declare placeholder: string | undefined;

  declare clearLabel: string | undefined;

  declare resetLabel: string | undefined;

  declare resetValue: WarColorPickerValue | undefined;

  declare errorMessage: string | undefined;

  declare validators:
    { message: string; validate(value: string | null): boolean }[] | undefined;

  declare submitFormat: 'hex' | 'rgb' | 'hsl' | undefined;

  declare includeAlphaInSubmit: boolean | undefined;

  declare changeTiming: 'live' | 'commit' | 'close' | undefined;

  declare name: string;

  declare readOnly: boolean;

  declare readonly empty: boolean;

  declare readonly dirty: boolean;

  declare readonly touched: boolean;

  declare readonly pristine: boolean;

  declare readonly isInvalid: boolean;

  declare readonly validity: {
    valueMissing: boolean;
    customError: boolean;
    valid: boolean;
  };

  declare readonly validationMessage: string;

  declare readonly willValidate: boolean;

  declare readonly form: HTMLFormElement | null;

  declare readonly formValue: string | null;

  declare formResetCallback: () => void;

  declare formDisabledCallback: (disabled: boolean) => void;

  declare formStateRestoreCallback: (state: unknown) => void;

  declare clear: () => boolean;

  declare reset: () => boolean;

  declare setValue: (
    value: WarColorPickerValue | null,
    options?: { emit?: boolean },
  ) => void;

  declare applyStaged: () => boolean;

  declare discardStaged: () => boolean;

  declare checkValidity: () => boolean;

  declare reportValidity: () => boolean;

  declare setCustomValidity: (message: string) => void;

  declare markPristine: () => void;

  declare markUntouched: () => void;

  declare hueLabel: string | undefined;

  declare ariaLabelledBy: string | undefined;

  declare alphaLabel: string | undefined;

  declare formatAlphaText:
    ((percent: number, alpha: number) => string) | undefined;

  declare getAxisElement: (axis: string) => HTMLElement | null;

  declare areaMode: 'combined' | 'split' | undefined;

  declare areaLabel: string | undefined;

  declare colorNameMode: 'off' | 'descriptive' | 'nearest-named' | undefined;

  declare valueTextFormat:
    | string
    | ((context: {
        axis: string;
        value: string;
        name: string;
        color: WarColorPickerColor;
      }) => string)
    | undefined;

  declare valueTextOrder: 'name-first' | 'value-first' | undefined;

  declare colorNamer:
    | ((color: WarColorPickerColor, context: Record<string, unknown>) => string)
    | undefined;

  declare getColorName: () => string;

  declare auditContrast: boolean | undefined;

  declare onContrastAudit:
    | ((
        report: {
          pair: string;
          ratio: number;
          required: number;
          pass: boolean;
        }[],
      ) => void)
    | undefined;

  declare showContrastAgainst: string | undefined;

  declare runContrastAudit: () => {
    pair: string;
    foreground: string;
    background: string;
    ratio: number;
    required: number;
    pass: boolean;
    element: string;
  }[];
}
