import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A06-F08',
  'Voice and assisted signing',
  'A typed or spoken name becomes the signature, with a statement shown and announced and an audit note kept.',
  {
    attributes: [['assisted', true]],
    setup: ({ s, log, button }) => {
      s.addEventListener('war-assist', (event) =>
        log(JSON.stringify((event as CustomEvent).detail)),
      );
      button('Type "Ada Lovelace"', () => s.assist('Ada Lovelace'));
      if (s.canListen)
        button(
          'Speak a name',
          () => void s.listen().catch((error: Error) => log(error.message)),
        );
      else log('This browser has no speech recognition; typing still works.');
    },
    code: "s.assist('Ada Lovelace');            // typed\nawait s.listen();                    // spoken, browser speech recognition only\nconsole.log(s.assistedNote);         // { method, name, at, statement }",
  },
);
