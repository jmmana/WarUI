import type { Example } from '../../lib/examples.js';
import {
  PaletteMotion,
  paletteMotionCss,
  type PaletteAnimation,
} from '../../../../../packages/components/src/controllers/palette/motion.js';
import { make, makeButton, panelStyle } from './_shared/dom.js';

const teardown = new WeakMap<HTMLElement, () => void>();

const example: Example = {
  featureId: 'COMM-A01-F14',
  title: 'Open/Close Animations and Reduced Motion',
  description:
    'Configurable enter and exit transitions (fade, scale, slide-down or custom classes). The exit animation finishes before the palette is hidden, and prefers-reduced-motion is honoured.',
  expectedBehavior:
    'Opening and closing play the selected animation. With reduced motion forced on, the transition completes immediately and lifecycle events still fire in the correct order.',
  status: 'experimental',
  api: [
    {
      kind: 'property',
      name: 'animation',
      type: "'none' | 'fade' | 'scale' | 'slide-down'",
      description: 'Preset used for the enter and exit transitions.',
    },
    {
      kind: 'property',
      name: 'animationDuration',
      type: 'number',
      description: 'Duration in milliseconds. Effectively 0 under reduced motion.',
    },
    {
      kind: 'property',
      name: 'enterClass',
      type: 'string',
      description: 'Custom CSS classes applied while opening.',
    },
    {
      kind: 'property',
      name: 'exitClass',
      type: 'string',
      description: 'Custom CSS classes applied while closing.',
    },
    {
      kind: 'attribute',
      name: 'data-state',
      type: "'opening' | 'open' | 'closing' | 'closed'",
      description:
        'Current phase. Unmounting waits for animationend or transitionend, with a timeout fallback.',
    },
  ],
  controls: [
    {
      name: 'preset',
      label: 'Preset',
      type: 'select',
      default: 'fade',
      options: [
        { value: 'none', label: 'none' },
        { value: 'fade', label: 'fade' },
        { value: 'scale', label: 'scale' },
        { value: 'slide-down', label: 'slide-down' },
      ],
    },
    {
      name: 'duration',
      label: 'Duration (ms)',
      type: 'number',
      default: 150,
      min: 0,
      max: 1000,
    },
    {
      name: 'forceReducedMotion',
      label: 'Force reduced motion',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: {
    html: `import { PaletteMotion, paletteMotionCss } from '@warlockcode/warui';

const motion = new PaletteMotion(panel);
motion.animation = 'fade';
motion.animationDuration = 150;

panel.style.display = 'block';
await motion.enter();

if (await motion.exit()) panel.style.display = 'none';`,
    react: `const motion = useMemo(() => new PaletteMotion(panelRef.current!), []);
useEffect(() => {
  if (open) void motion.enter();
  else void motion.exit().then((done) => done && setMounted(false));
}, [open]);`,
    angular: `private readonly motion = new PaletteMotion(this.panel().nativeElement);

toggle(open: boolean) {
  if (open) void this.motion.enter();
  else void this.motion.exit().then((done) => done && this.mounted.set(false));
}`,
    vue: `const motion = new PaletteMotion(panel.value!);
watch(open, (value) => {
  if (value) void motion.enter();
  else void motion.exit().then((done) => done && (mounted.value = false));
});`,
    blazor: `@* PaletteMotion is framework-agnostic. Drive it from a JS module via IJSRuntime;
   a dedicated WarUI.Blazor binding is not available yet. *@
<div @ref="panel" data-state="closed">...</div>`,
  },
  render(target, values) {
    teardown.get(target)?.();

    const style = make('style');
    style.textContent = paletteMotionCss;
    const panel = make('div', `${panelStyle}padding:16px;display:none;margin-top:8px;`);
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Demo palette');
    panel.textContent = 'Command palette';
    const trail = make('p', 'margin:8px 0 0;font-family:monospace;font-size:12px;');
    const readout = make('p', 'margin:4px 0 0;font-family:monospace;font-size:12px;');
    const states: string[] = ['closed'];
    const showTrail = (): void => {
      trail.textContent = `data-state: ${states.slice(-8).join(' → ')}`;
    };

    const motion = new PaletteMotion(panel, (state) => {
      states.push(state);
      showTrail();
    });
    motion.animation = String(values['preset']) as PaletteAnimation;
    motion.animationDuration = Number(values['duration']);
    motion.forceReducedMotion = values['forceReducedMotion'] === true;
    readout.textContent = `Effective duration: ${motion.duration}ms`;
    showTrail();

    const toggle = (): void => {
      if (motion.state === 'open' || motion.state === 'opening') {
        void motion.exit().then((done) => {
          if (done) panel.style.display = 'none';
        });
      } else {
        panel.style.display = 'block';
        void motion.enter();
      }
    };

    target.replaceChildren(
      style,
      makeButton('Toggle palette', toggle),
      panel,
      trail,
      readout,
    );
    teardown.set(target, () => motion.destroy());
  },
};

export default example;