/** One data-driven button of `war-icon-button-group`. */
export interface WarIconButtonItem {
  id: string;
  label: string;
  icon?: string;
  toggle?: boolean;
  active?: boolean;
  disabled?: boolean;
  /** Higher stays visible longer when the group overflows. */
  priority?: number;
}
