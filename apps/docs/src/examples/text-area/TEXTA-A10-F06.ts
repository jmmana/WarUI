import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A10-F06',
    title: 'Forms and state integration',
    description:
      'Connects seamlessly to React Hook Form (`Controller` / `register`), Angular `FormControl`, Vue Pinia stores, and Blazor `EditForm` while deferring external updates during active editing.',
    expectedBehavior:
      'External updates while focused are deferred until blur so outside state never fights user typing; dirty/pristine/touched and resets track accurately.',
    controls: [
      choice('library', 'Library', 'react-hook-form', [
        'react-hook-form',
        'angular-reactive-forms',
        'vue-pinia',
        'blazor-editform',
      ]),
    ],
    render(target, { library }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', `Form (${String(library)})`],
        ['default-value', 'Initial value'],
        ['value', 'Initial value'],
        ['defer-external-updates', true],
      ]) as HTMLElement & {
        value: string;
        dirty: boolean;
        pristine: boolean;
        touched: boolean;
        hasPendingExternalUpdate: boolean;
        applyExternalUpdate: (v: string) => boolean;
        flushExternalUpdate: () => boolean;
        reset: () => void;
      };

      const status = readout(doc);
      const refresh = () => {
        status.textContent = `${String(library)} | dirty=${String(el.dirty)} pristine=${String(el.pristine)} touched=${String(el.touched)} pendingExternal=${String(el.hasPendingExternalUpdate)}`;
      };
      refresh();

      for (const evt of [
        'war-text-area-input',
        'war-change',
        'war-text-area-blur',
        'war-text-area-reset',
      ]) {
        el.addEventListener(evt, refresh);
      }

      const bar = actions(doc, [
        {
          label: 'Simulate external update',
          onClick: () => {
            el.applyExternalUpdate('External server sync');
            refresh();
          },
        },
        {
          label: 'Flush pending',
          onClick: () => {
            el.flushExternalUpdate();
            refresh();
          },
        },
        {
          label: 'Reset form',
          onClick: () => el.reset(),
        },
      ]);

      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Form field'],
      ['default-value', 'Initial value'],
      ['defer-external-updates', true],
    ]),
);
