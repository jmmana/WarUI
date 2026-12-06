import {
  button,
  buttonExample,
  buttonSource,
  check,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A01-F21',
    title: 'Invalid value fallback & dev warnings',
    description:
      'Unknown variants/intents and conflicting modifiers fall back safely while emitting actionable dev-only warnings.',
    expectedBehavior:
      'Invalid values fall back to solid/primary and the warning panel reports the suggested correction.',
    controls: [
      { name: 'variant', label: 'Variant', type: 'text', default: 'outlned' },
      { name: 'intent', label: 'Intent', type: 'text', default: 'dangr' },
      check('dashedSolid', 'Conflict: dashed + solid', false),
      check('ctaLink', 'Conflict: cta + link', false),
    ],
    render(target, { variant, intent, dashedSolid, ctaLink }) {
      const doc = target.ownerDocument;
      const warnings: string[] = [];
      const el = doc.createElement('war-button') as HTMLElement & {
        onDevWarning?: (w: { message: string }) => void;
      };
      const ctor = customElements.get('war-button') as
        | { development?: boolean }
        | undefined;
      if (ctor) ctor.development = true;

      el.textContent = 'Save';
      el.onDevWarning = (w) => warnings.push(w.message);
      if (dashedSolid) {
        el.setAttribute('variant', 'solid');
        el.setAttribute('dashed', '');
      } else if (ctaLink) {
        el.setAttribute('variant', 'link');
        el.setAttribute('cta', '');
      } else {
        if (String(variant).trim()) el.setAttribute('variant', String(variant));
        if (String(intent).trim()) el.setAttribute('intent', String(intent));
      }

      const panel = doc.createElement('pre');
      panel.style.marginTop = 'var(--war-space-sm)';
      panel.style.fontSize = 'var(--war-font-size-xs)';
      target.append(el, panel);
      queueMicrotask(() => {
        panel.textContent = warnings.length
          ? warnings.join('\n')
          : 'No dev warnings.';
      });
    },
  },
  (frame) =>
    buttonSource(frame, 'Save', [
      ['variant', 'solid'],
      ['intent', 'primary'],
    ]),
);
