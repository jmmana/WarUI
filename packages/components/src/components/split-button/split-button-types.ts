export type WarSplitButtonMode = 'split' | 'dropdown-only' | 'button-only';

export type WarSplitButtonAppearance = 'solid' | 'outline' | 'soft' | 'ghost';

export type WarSplitButtonColor =
  'primary' | 'neutral' | 'success' | 'warning' | 'danger';

export type WarSplitButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type WarSplitButtonType = 'button' | 'submit' | 'reset';

export type WarSplitButtonStorage = 'local' | 'session';

export type WarSplitButtonLoadingPlacement = 'prefix' | 'replace';

export interface WarSplitButtonTrackDetail {
  type: 'primary' | 'select' | 'open';
  id: string;
}

export interface WarSplitButtonClickDetail {
  id: string;
}

export interface WarSplitButtonToggleDetail {
  open: boolean;
}
