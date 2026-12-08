import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A02-F02',
  'Video slides',
  'A video slide plays with its controls and pauses when you move on.',
  {
    setup: async ({ s, doc, log, button }) => {
      button('Record a 2 s clip and show it', async () => {
        const canvas = doc.createElement('canvas');
        canvas.width = 320;
        canvas.height = 200;
        const context = canvas.getContext('2d');
        if (!context || typeof MediaRecorder === 'undefined') {
          log('This browser cannot record a sample clip.');
          return;
        }
        const recorder = new MediaRecorder(canvas.captureStream(15));
        const chunks: Blob[] = [];
        recorder.ondataavailable = (event) => chunks.push(event.data);
        recorder.start();
        let frame = 0;
        const timer = setInterval(() => {
          context.fillStyle = `hsl(${frame * 9},60%,45%)`;
          context.fillRect(0, 0, 320, 200);
          context.fillStyle = 'white';
          context.fillText(`frame ${frame++}`, 20, 40);
        }, 66);
        await new Promise((done) => setTimeout(done, 2000));
        recorder.onstop = () => {
          s.items = [
            {
              type: 'video',
              src: URL.createObjectURL(
                new Blob(chunks, { type: recorder.mimeType }),
              ),
              alt: 'Recorded clip',
            },
            ...s.items,
          ];
          s.open(0);
        };
        clearInterval(timer);
        recorder.stop();
      });
    },
    code: "button('Record a 2 s clip and show it', async () => { const canvas = doc.createElement('canvas'); canvas.width = 320; canvas.height = 200; const context = canvas.getContext('2d'); if (!context || typeof MediaRecorder === 'undefined') { log('This browser cannot record a sample clip.'); return; } const recorder = new MediaRecorder(canvas.captureStream(15)); const chunks: Blob[] = []; recorder.ondataavailable = (event) => chunks.push(event.data); recorder.start(); let frame = 0; const timer = setInterval(() => { context.fillStyle = `hsl(${frame * 9},60%,45%)`; context.fillRect(0, 0, 320, 200); context.fillStyle = 'white'; context.fillText(`frame ${frame++}`, 20, 40); }, 66); await new Promise((done) => setTimeout(done, 2000)); recorder.onstop = () => { s.items = [{ type: 'video', src: URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType })), alt: 'Recorded clip' }, ...s.items]; s.open(0); }; clearInterval(timer); recorder.stop(); });",
  },
);
