import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A03-F09',
  'Voice and scan inputs',
  'Voice and scan handlers fill the field; the host supplies the recogniser.',
  {
    attributes: [['label', 'Product code']],
    setup: async ({ g, stage }) => {
      g.voiceInput = async () => {
        const Speech = (
          window as unknown as {
            webkitSpeechRecognition?: new () => {
              start(): void;
              onresult: (e: {
                results: { 0: { 0: { transcript: string } } };
              }) => void;
              onerror: () => void;
            };
          }
        ).webkitSpeechRecognition;
        if (!Speech)
          throw new Error(
            'Speech recognition is not available in this browser',
          );
        return new Promise<string>((resolve, reject) => {
          const speech = new Speech();
          speech.onresult = (e) => resolve(e.results[0][0].transcript);
          speech.onerror = () => reject(new Error('No speech heard'));
          speech.start();
        });
      };
      g.scanner = async () => {
        const Detector = (
          window as unknown as {
            BarcodeDetector?: new () => {
              detect(
                source: HTMLCanvasElement,
              ): Promise<{ rawValue: string }[]>;
            };
          }
        ).BarcodeDetector;
        if (!Detector)
          throw new Error('Barcode detection is not available in this browser');
        const found = await new Detector().detect(
          stage.ownerDocument.createElement('canvas'),
        );
        return found[0]?.rawValue ?? '';
      };
    },
    code: "g.voiceInput = async () => { const Speech = (window as unknown as { webkitSpeechRecognition?: new () => { start(): void; onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void; onerror: () => void } }).webkitSpeechRecognition; if (!Speech) throw new Error('Speech recognition is not available in this browser'); return new Promise<string>((resolve, reject) => { const speech = new Speech(); speech.onresult = (e) => resolve(e.results[0][0].transcript); speech.onerror = () => reject(new Error('No speech heard')); speech.start(); }); };\ng.scanner = async () => { const Detector = (window as unknown as { BarcodeDetector?: new () => { detect(source: HTMLCanvasElement): Promise<{ rawValue: string }[]> } }).BarcodeDetector; if (!Detector) throw new Error('Barcode detection is not available in this browser'); const found = await new Detector().detect(stage.ownerDocument.createElement('canvas')); return found[0]?.rawValue ?? ''; };",
  },
);
