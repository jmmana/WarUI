/** Mode-narrowed value type: `T | null` in single mode, `T[]` in multiple mode. */
export type WarAccordionModeValue<
  T extends string,
  M extends 'single' | 'multiple',
> = M extends 'single' ? T | null : T[];

export interface WarAccordionTypedItem<T extends string> {
  value: T;
  header: string;
  content?: string;
  disabled?: boolean;
}

export interface WarAccordionTypedProps<
  T extends string,
  M extends 'single' | 'multiple',
> {
  mode: M;
  items: ReadonlyArray<WarAccordionTypedItem<T>>;
  value?: WarAccordionModeValue<NoInfer<T>, M>;
  defaultValue?: WarAccordionModeValue<NoInfer<T>, M>;
  onValueChange?: (value: WarAccordionModeValue<NoInfer<T>, M>) => void;
}

/** Identity helper that infers `T` from the items and narrows the value by mode. */
export function defineWarAccordion<
  T extends string,
  M extends 'single' | 'multiple',
>(props: WarAccordionTypedProps<T, M>): WarAccordionTypedProps<T, M> {
  return props;
}
