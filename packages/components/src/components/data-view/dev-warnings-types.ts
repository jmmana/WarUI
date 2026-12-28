/** Stable code of a configuration warning of war-data-view. */
export type WarDataViewWarningCode =
  'WDV-W001' | 'WDV-W002' | 'WDV-W003' | 'WDV-W004' | 'WDV-W005' | 'WDV-W006';

/** One configuration warning, as given to `onWarning`. */
export interface WarDataViewWarning {
  code: WarDataViewWarningCode;
  /** What is wrong and how to fix it, with the documentation link. */
  message: string;
  /** The values that caused it. */
  details: Readonly<Record<string, unknown>>;
  /** Documentation of the code. */
  link: string;
}
