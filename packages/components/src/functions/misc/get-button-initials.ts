/** Returns the button initials. */
export function getButtonInitials(name: string): string {
  const words = name.trim().split(/\s+/u).filter(Boolean);
  const picked =
    words.length > 1 ? [words[0]!, words[words.length - 1]!] : words;
  return picked
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toUpperCase();
}
