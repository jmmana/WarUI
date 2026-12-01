import type { Example } from '../../lib/examples.js';
import {
  PaletteLifecycle,
  paletteEventName,
  type PaletteEventType,
  type PaletteLifecycleDetail,
} from '../../../../../packages/components/src/controllers/palette/lifecycle.js';
import {
  PaletteMotion,
  paletteMotionCss,
} from '../../../../../packages/components/src/controllers/palette/motion.js';
import { make, makeButton, panelStyle } from './_shared/dom.js';

const types: readonly PaletteEventType[] = [
  'beforeOpen',
  'open',
  'afterOpen',
  'beforeClose',
  'close',
  'afterClose',
  'openChange',
];

interface Entry {
  n: number;
  detail: PaletteLifecycleDetail;
  prevented: boolean;
}

/** The log survives control changes, which re-render the example. */
const logs = new WeakMap<HTMLElement, Entry[]>();
const teardown = new WeakMap<HTMLElement, () => void>();

const example: Example = {
  featureId: 'COMM-A01-F15',
  title: 'Lifecycle Events with Cancellation',
  description:
    'Emits beforeOpen, open, afterOpen, beforeClose, close and afterClose (plus openChange). The before events are cancelable, so an app can veto a transition.',
  expectedBehavior:
    "The timeline lists events in order, with their reason and source. Cancelling beforeClose keeps the palette open and the log shows 'prevented'.",
  status: 'experimental',
  api: [
    ...(
      [
        ['beforeOpen', 'Cancelable. Fires before the palette opens.'],
        ['open', 'Fires after the state changed to open.'],
        ['afterOpen', 'Fires once the enter animation has completed.'],
        ['beforeClose', 'Cancelable. Fires before the palette closes.'],
        ['close', 'Fires after the state changed to closed.'],
        ['afterClose', 'Fires once the exit animation has completed.'],
        ['openChange', 'Fires with { open } on every state change. Never fires for prevented events.'],
      ] as const
    ).map(([name, description]) => ({
      kind: 'event',
      name: paletteEventName(name),
      type: 'CustomEvent<PaletteLifecycleDetail>',
      description: `${description} Detail: id, type, reason, source.`,
    })),
    {
      kind: 'method',
      name: 'event.preventDefault()',
      description:
        'Vetoes a before event. The state is unchanged, nothing else is emitted and focus does not move. Ignored during destroy().',
    },
  ],
  controls: [
    {
      name: 'cancelBeforeOpen',
      label: 'Cancel beforeOpen',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'cancelBeforeClose',
      label: 'Cancel beforeClose',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'filter',
      label: 'Filter log by event type',
      type: 'select',
      default: 'all',
      options: [
        { value: 'all', label: 'All events' },
        ...types.map((type) => ({ value: type, label: type })),
      ],
    },
  ],
  sources: {
    html: `import { PaletteLifecycle, paletteEventName } from '@warlockcode/warui';

const lifecycle = new PaletteLifecycle({
  id: 'main',
  host,
  show: () => motion.enter(),
  hide: () => motion.exit(),
});

host.addEventListener(paletteEventName('beforeClose'), (event) => {
  if (commandRunning) event.preventDefault();
});

await lifecycle.open({ reason: 'hotkey', source: 'keyboard' });`,
    react: `useEffect(() => {
  const veto = (event: Event) => commandRunning && event.preventDefault();
  host.addEventListener('war-palette-before-close', veto);
  return () => host.removeEventListener('war-palette-before-close', veto);
}, [commandRunning]);`,
    angular: `@HostListener('war-palette-before-close', ['$event'])
onBeforeClose(event: Event) {
  if (this.commandRunning()) event.preventDefault();
}`,
    vue: `onMounted(() => {
  host.value?.addEventListener('war-palette-before-close', (event) => {
    if (commandRunning.value) event.preventDefault();
  });
});`,
    blazor: `@* Lifecycle events are DOM CustomEvents named war-palette-*.
   Cancel them from a JS module via IJSRuntime; a dedicated WarUI.Blazor binding is not available yet. *@
<div id="palette-host">...</div>`,
  },
  render(target, values) {
    teardown.get(target)?.();
    const log = logs.get(target) ?? [];
    logs.set(target, log);

    const style = make('style');
    style.textContent = paletteMotionCss;
    const stage = make('div', 'display:grid;gap:8px;');
    const bar = make('div', 'display:flex;gap:8px;flex-wrap:wrap;');
    const panel = make('div', `${panelStyle}padding:12px;display:none;`);
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Demo palette');
    panel.textContent = 'Command palette';
    const timeline = make(
      'ol',
      'margin:0;padding-left:28px;font-family:monospace;font-size:12px;max-height:200px;overflow:auto;',
    );

    const motion = new PaletteMotion(panel);
    motion.animation = 'fade';
    motion.animationDuration = 150;
    const lifecycle = new PaletteLifecycle({
      id: 'demo-palette',
      host: stage,
      show: () => {
        panel.style.display = 'block';
        return motion.enter();
      },
      hide: () =>
        motion.exit().then((done) => {
          if (done) panel.style.display = 'none';
        }),
    });

    const filter = String(values['filter']);
    const renderLog = (): void => {
      timeline.replaceChildren(
        ...log
          .filter((entry) => filter === 'all' || entry.detail.type === filter)
          .map(({ n, detail, prevented }) =>
            make(
              'li',
              '',
              `#${n} ${detail.type} — reason: ${detail.reason}, source: ${detail.source}, id: ${detail.id}${prevented ? ' — prevented' : ''}`,
            ),
          ),
      );
    };

    const onEvent = (event: Event): void => {
      const { detail } = event as CustomEvent<PaletteLifecycleDetail>;
      if (
        (detail.type === 'beforeOpen' && values['cancelBeforeOpen'] === true) ||
        (detail.type === 'beforeClose' && values['cancelBeforeClose'] === true)
      )
        event.preventDefault();
      log.push({ n: log.length + 1, detail, prevented: event.defaultPrevented });
      renderLog();
    };
    for (const type of types)
      stage.addEventListener(paletteEventName(type), onEvent);

    bar.append(
      makeButton('Open', () => void lifecycle.open({ reason: 'button', source: 'pointer' })),
      makeButton('Close', () => void lifecycle.close({ reason: 'button', source: 'pointer' })),
      makeButton('Toggle', () => void lifecycle.toggle({ reason: 'button', source: 'pointer' })),
      makeButton('Clear log', () => {
        log.length = 0;
        renderLog();
      }),
    );
    renderLog();
    stage.append(bar, panel, timeline);
    target.replaceChildren(style, stage);
    teardown.set(target, () => {
      // Detach the logger first so tearing down does not add entries to the log.
      for (const type of types)
        stage.removeEventListener(paletteEventName(type), onEvent);
      lifecycle.destroy();
      motion.destroy();
    });
  },
};

export default example;