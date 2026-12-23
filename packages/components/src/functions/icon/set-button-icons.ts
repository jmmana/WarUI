import { NAMED_START_ICONS } from '../../components/button/button-icons.js';

/** Add named icons (SVG path data) that every button can use by name. */
export function setButtonIcons(
  icons: Readonly<Record<string, string>>,
): void {
  for (const [name, path] of Object.entries(icons))
    NAMED_START_ICONS.set(name, path);
}
