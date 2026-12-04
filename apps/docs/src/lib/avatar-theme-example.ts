import { avatarExample, avatarSource } from './avatar-example.js';
import type { Control, Example } from './examples.js';

type ThemeDemoValues = Readonly<Record<string, string | boolean | number>>;

interface AvatarThemeExample {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  controls: readonly Control[];
  api?: Example['api'];
  render(target: HTMLElement, values: ThemeDemoValues): void | Promise<void>;
}

/** Keeps the A06 demos on one source generator while allowing focused controls. */
export function avatarThemeExample(
  spec: AvatarThemeExample,
  attributes: readonly (readonly [string, string | true])[] = [],
  content = '',
): Example {
  return avatarExample(spec, (frame) =>
    avatarSource(frame, content, [['name', 'Ada Lovelace'], ...attributes]),
  );
}
