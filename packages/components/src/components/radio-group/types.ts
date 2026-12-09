export interface WarRadioGroupOption {
  value: string;
  label?: string;
  description?: string;
  disabled?: boolean;
  /** Why a disabled option cannot be chosen. */
  disabledReason?: string;
  /** Heading the option is listed under. */
  group?: string;
  tooltip?: string;
  helpText?: string;
  image?: string;
  imageAlt?: string;
  icon?: string;
  avatar?: string;
  person?: boolean;
  /** CSS colour of a swatch option. */
  color?: string;
  price?: number;
  priceYearly?: number;
  features?: readonly string[];
  badge?: string;
  recommended?: boolean;
  /** Stock left; zero disables the option. */
  availability?: number;
  /** Text revealed while the option is chosen. */
  content?: string;
  /** Text of the preview panel. */
  preview?: string;
  media?: { type: 'audio' | 'video'; src: string };
  /** Restricted markup: b, i, em, strong, code, br and http links. */
  labelHtml?: string;
  /** The option is offered only while the parent group has one of these values. */
  when?: readonly string[];
  /** Soft warning shown while the option is chosen. */
  warning?: string;
  date?: string;
  quantity?: number;
}

export type WarRadioGroupCause =
  'user' | 'api' | 'reset' | 'deselect' | 'undo' | 'rule';

export interface WarRadioGroupChangeDetail {
  value: string;
  previousValue: string;
  cause?: WarRadioGroupCause;
}

/** Returns an error message, or an empty string when the value is fine. */
export type WarRadioGroupValidator = (value: string) => string;

export interface WarRadioGroupState {
  value: string;
  options: readonly {
    value: string;
    label: string;
    checked: boolean;
    disabled: boolean;
  }[];
  dirty: boolean;
  touched: boolean;
  errors: readonly string[];
  disabled: boolean;
  readOnly: boolean;
}
