/** Converters between application data and the on/off state of a switch. */
export interface WarSwitchAdapter {
  toModel(data: unknown): boolean;
  fromModel(checked: boolean): unknown;
}

const pair = (on: unknown, off: unknown): WarSwitchAdapter => ({
  toModel: (data) => data === on,
  fromModel: (checked) => (checked ? on : off),
});

export const warSwitchAdapters = {
  boolean: pair(true, false),
  number: pair(1, 0),
  yesno: pair('yes', 'no'),
  onoff: pair('on', 'off'),
};
