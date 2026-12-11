import type { WarStepper } from './war-stepper.js';
import type { WarStepperStep } from './stepper-model.js';

/** Serializable controls shared by the live preview and generated source. */
export interface WarStepperPlaygroundConfig {
  orientation?: WarStepper['orientation'];
  linear?: boolean;
  steps: Pick<WarStepperStep, 'id' | 'label' | 'content' | 'optional'>[];
}

/** Supported source flavors; framework wrappers are not simulated. */
export type WarStepperSourceFlavor = 'typescript' | 'html';

/** Control metadata for native editors and story args. */
export const warStepperPlaygroundControls = {
  orientation: { control: 'select', options: ['horizontal', 'vertical'], default: 'horizontal' },
  linear: { control: 'boolean', default: false },
  steps: { control: 'object' },
} as const;

/** Removes default options and copies serializable step data. */
export function warStepperPlaygroundConfig(config: WarStepperPlaygroundConfig): WarStepperPlaygroundConfig {
  return {
    ...(config.orientation === 'vertical' ? { orientation: 'vertical' as const } : {}),
    ...(config.linear ? { linear: true } : {}),
    steps: config.steps.map(({ id, label, content, optional }) => ({
      ...(id === undefined ? {} : { id }),
      ...(label === undefined ? {} : { label }),
      ...(content === undefined ? {} : { content }),
      ...(optional ? { optional: true } : {}),
    })),
  };
}

/** Applies the same normalized options used by the source generator. */
export function warStepperApplyPlayground(stepper: WarStepper, config: WarStepperPlaygroundConfig): void {
  const normalized = warStepperPlaygroundConfig(config);
  stepper.reset();
  stepper.orientation = normalized.orientation ?? 'horizontal';
  stepper.linear = normalized.linear ?? false;
  stepper.steps = normalized.steps;
}

/** Generates copyable source; script terminators and Unicode separators are escaped. */
export function warStepperGenerateSource(config: WarStepperPlaygroundConfig, flavor: WarStepperSourceFlavor = 'typescript'): string {
  const json = JSON.stringify(warStepperPlaygroundConfig(config), null, 2)
    .replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const body = `const config = ${json};\nObject.assign(stepper, config);\nstepper.setAttribute('label', 'Wizard');\n`;
  if (flavor === 'html') return `<war-stepper></war-stepper>\n<script type="module">\nimport '@warlockcode/warui';\nconst stepper = document.querySelector('war-stepper');\n${body}</script>`;
  return `import { WarStepper } from '@warlockcode/warui';\n\nconst stepper = new WarStepper();\n${body}document.body.append(stepper);\n`;
}

/** Copies text or returns an instruction suitable for a polite live region. */
export async function warStepperCopySource(source: string, clipboard?: Pick<Clipboard, 'writeText'>): Promise<string> {
  try {
    if (!clipboard) throw new Error('Clipboard unavailable');
    await clipboard.writeText(source);
    return 'Source copied.';
  } catch {
    return 'Copy unavailable. Focus the source field, select all, and copy manually.';
  }
}
