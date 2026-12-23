/** The types `exportState()` can write beyond JSON; the page may add its own. */
export interface WarFormSerializer {
  /** True for the values this serializer writes. */
  test: (value: unknown) => boolean;
  /** To something JSON can hold. */
  serialize: (value: never) => unknown;
  deserialize: (data: never) => unknown;
}

export const formSerializers = new Map<string, WarFormSerializer>();

/** Teaches `exportState()` and `importState()` a type of your own. */
export function registerFormSerializer(
  name: string,
  serializer: WarFormSerializer,
): void {
  formSerializers.set(name, serializer);
}
