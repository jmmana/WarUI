/** Returns 0 to 1: how many positions of the two picture hashes hold the same bit. */
export const computeSimilarity = (a: string, b: string): number => {
  let same = 0;
  for (let i = 0; i < a.length; i++) if (a[i] === b[i]) same++;
  return same / (a.length || 1);
};
