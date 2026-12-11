import type {
  createToaster,
  createVirtualClock,
  WarToasterStore,
  WarToastApi,
} from '@warlockcode/warui';
import { check, choice, defineElementExample } from './element-example.js';
import type { Control, Example } from './examples.js';

export { check, choice };
export const text = (name: string, label: string, value: string): Control => ({
  name,
  label,
  type: 'text',
  default: value,
});

const { example } = defineElementExample({
  tag: 'war-toaster',
  names: {
    html: 'war-toaster',
    react: 'WarToaster',
    angular: 'war-toaster-angular',
    vue: 'WarToaster',
    blazor: 'WarToaster',
  },
});

export interface ToastDemo {
  toast: WarToastApi;
  store: WarToasterStore;
  create: typeof createToaster;
  /** A clock that only moves when advanced. */
  virtualClock: typeof createVirtualClock;
  toasterId: string;
  region: HTMLElement;
  values: Readonly<Record<string, string | boolean | number>>;
  button(label: string, run: () => void): HTMLButtonElement;
  log(line: string): void;
}

/** One live toast demo with its own toaster region and event log. */
export function toastExample(demo: {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  controls?: readonly Control[];
  /** Script shown to the reader. */
  code: string;
  run(context: ToastDemo): void;
}): Example {
  const { code, run, controls = [], ...meta } = demo;
  const toasterId = demo.featureId.toLowerCase();
  const script = `import { toast } from '@warlockcode/warui';\n\n${code}`;
  const markup = {
    html: `<war-toaster></war-toaster>\n<script type="module">\n${script}\n</script>`,
    react: `${script}\n\n// Render once, near the root:\n<WarToaster />`,
    angular: `${script}\n\n// In the root template:\n<war-toaster-angular></war-toaster-angular>`,
    vue: `${script}\n\n// In the root template:\n<WarToaster />`,
    blazor: `<WarToaster />\n@* Show toasts from JavaScript interop: *@\n@* ${code.replaceAll('\n', ' ')} *@`,
  };
  return example(
    {
      ...meta,
      controls,
      async render(target, values) {
        const { createToaster, toastFor, createVirtualClock } =
          await import('@warlockcode/warui');
        const doc = target.ownerDocument;
        createToaster({ id: toasterId }).destroy();
        const store = createToaster({ id: toasterId });
        const region = doc.createElement('war-toaster');
        region.setAttribute('toaster-id', toasterId);
        const actions = doc.createElement('div');
        actions.style.cssText =
          'display:flex;flex-wrap:wrap;gap:var(--war-space-sm)';
        const output = doc.createElement('pre');
        output.setAttribute('aria-label', 'Event log');
        output.style.whiteSpace = 'pre-wrap';
        const lines: string[] = [];
        target.replaceChildren(actions, output, region);
        run({
          toast: toastFor(toasterId),
          store,
          create: createToaster,
          virtualClock: createVirtualClock,
          toasterId,
          region,
          values,
          button(label, onClick) {
            const button = doc.createElement('war-button');
            button.textContent = label;
            button.addEventListener('click', onClick);
            actions.append(button);
            return button as unknown as HTMLButtonElement;
          },
          log(line) {
            lines.push(line);
            output.textContent = lines.slice(-8).join('\n');
          },
        });
      },
    },
    (frame) => markup[frame],
  );
}
