import {
  createBooleanOrJsonConverter,
  defaultTrueConverter,
  jsonOrStringConverter,
  optionalBooleanConverter,
} from '../../base/converters.js';

/** Converters the button's properties refer to; the compact manifest encodes each by its key. */
export const converters = {
  defaultTrue: defaultTrueConverter,
  fullWidth: createBooleanOrJsonConverter([], true),
  jsonOrString: jsonOrStringConverter,
  optionalBoolean: optionalBooleanConverter,
  stableWidth: createBooleanOrJsonConverter(['lock']),
};
