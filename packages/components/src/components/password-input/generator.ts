export type WarPasswordInputRandom = (limit: number) => number;

/**
 * Unbiased random integer below `limit`, from the platform CSPRNG.
 * @exception sync-public-contract: called only by the public generate(), which is synchronous.
 */
export function secureRandom(limit: number): number {
  const buffer = new Uint32Array(1);
  const ceiling = 2 ** 32 - (2 ** 32 % limit);
  do crypto.getRandomValues(buffer);
  while (buffer[0]! >= ceiling);
  return buffer[0]! % limit;
}

const sets = [
  'abcdefghijkmnopqrstuvwxyz',
  'ABCDEFGHJKLMNPQRSTUVWXYZ',
  '23456789',
  '!#$%&*+-=?@_',
];

const words =
  'amber anchor apple arrow autumn badger bamboo basil beacon birch bison breeze bridge brook cactus candle canyon cedar cherry cliff clover cobalt comet coral cotton crane crystal dahlia daisy delta desert dolphin eagle ember falcon fern field fjord flint forest fossil garden garnet geyser ginger glacier granite harbor hazel heron honey island ivory jasmine jungle juniper kettle lagoon lantern laurel lemon lichen lily linen lotus lunar maple marble meadow meteor mint mosaic mountain nectar nickel nimbus oasis ocean olive onyx orbit orchid otter pebble pepper pine planet plum pollen poppy prairie quartz quill rain raven reef river robin saffron sage salmon sapphire shadow silver sparrow spruce stone summit sunset thistle thunder tiger timber topaz tulip tundra valley velvet violet walnut willow winter zephyr'.split(
    ' ',
  );

/**
 * Random password with at least one character of every set.
 * @exception sync-public-contract: called only by the public generate(), which is synchronous.
 */
export function generatePassword(
  length = 16,
  random: WarPasswordInputRandom = secureRandom,
): string {
  const size = Math.min(128, Math.max(sets.length, Math.floor(length) || 16));
  const all = sets.join('');
  const out = sets.map((set) => set[random(set.length)]!);
  while (out.length < size) out.push(all[random(all.length)]!);
  for (let index = out.length - 1; index > 0; index--) {
    const other = random(index + 1);
    [out[index], out[other]] = [out[other]!, out[index]!];
  }
  return out.join('');
}

/**
 * Builds a random passphrase.
 * @exception sync-public-contract: called only by the public generate(), which is synchronous.
 */
export function generatePassphrase(
  count = 5,
  separator = '-',
  random: WarPasswordInputRandom = secureRandom,
): string {
  const size = Math.min(12, Math.max(3, Math.floor(count) || 5));
  return Array.from({ length: size }, () => words[random(words.length)]!).join(
    separator,
  );
}
