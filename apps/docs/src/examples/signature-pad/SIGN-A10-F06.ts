import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A10-F06',
  'Forms and state integration',
  'A native form carries the value, resets with the form and accepts outside updates without losing what the user drew.',
  {
    attributes: [['name', 'signature']],
    setup: ({ s, stage, log, button, el }) => {
      const form = el('form');
      stage.append(form);
      form.append(s);
      const read = (why: string) =>
        log(
          `${why}: value length ${new FormData(form).get('signature')?.toString().length ?? 0}, dirty ${s.dirty}`,
        );
      s.addEventListener('war-change', () => read('change'));
      button('Sign', () =>
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]),
      );
      button('Reset form', () => {
        form.reset();
        read('reset');
      });
      button('External update', () => {
        s.setStrokes([
          {
            color: '#111',
            width: 3,
            points: [
              [20, 20, 0.5, 0],
              [300, 100, 0.5, 16],
            ],
          },
        ]);
        read('external');
      });
      const recipes: Record<string, string> = {
        'React Hook Form':
          '<Controller name="signature" control={control} render={({ field }) => <WarSignaturePad name="signature" value={field.value} onChange={(e) => field.onChange(e.target.value)} />} />',
        'Angular FormControl':
          '<war-signature-pad-angular [formControl]="signature" />',
        'Vue v-model': '<WarSignaturePad v-model="form.signature" />',
        'Native form':
          '<form><war-signature-pad name="signature"></war-signature-pad></form>',
      };
      for (const [name, text] of Object.entries(recipes))
        button(`Recipe: ${name}`, () => log(text));
    },
    code: "form.reset();                 // the pad clears with the form\nnew FormData(form).get('signature'); // stroke JSON\ns.setStrokes(fromStore);     // an outside update replaces the ink",
  },
);
