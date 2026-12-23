/** Private methods of WarDateTimePicker. */
export interface DateTimePickerHostActions {
  readonly zones: ReturnType<typeof import('./features/zones.js').controllerFor> | undefined;
}
