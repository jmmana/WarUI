import { extraExample, mount, status } from '../../lib/chat-extras-example.js';

export default extraExample({
  featureId: 'CHAT-A02-F08',
  title: 'Smoothed streaming cadence',
  description: 'Bursty network chunks are buffered and released at a steady, backlog-adaptive rate.',
  expectedBehavior: 'With smoothing on, text advances every frame instead of jumping.',
  tag: 'war-chat-markdown',
  controls: [
    { name: 'streamSmoothing', label: 'streamSmoothing', type: 'checkbox', default: true },
    { name: 'streamRate', label: 'streamRate (chars/s)', type: 'number', default: 60, min: 10, max: 400 },
    { name: 'burst', label: 'Burst size', type: 'number', default: 200, min: 20, max: 800 },
  ],
  async render(target, values) {
    const { createStreamSmoother } = await import('@warlockcode/warui');
    const view = mount<HTMLElement & { source: string }>(target, 'war-chat-markdown', { source: '' });
    const out = status(target);
    const smoother = createStreamSmoother({ rate: Number(values['streamRate'] ?? 60), maxLag: 1500 });
    smoother.setEnabled(values['streamSmoothing'] !== false);
    const words = 'Network chunks arrive in bursts. Smoothing releases them at an even pace so reading feels continuous. '.repeat(8);
    let sent = 0;
    const burst = Number(values['burst'] ?? 200);
    const feed = setInterval(() => {
      smoother.push(words.slice(sent, sent + burst));
      sent += burst;
      if (sent >= words.length) {
        smoother.end();
        clearInterval(feed);
      }
    }, 700);
    const frame = setInterval(() => {
      view.source = smoother.tick(16);
      out.textContent = `received ${smoother.received.length}, shown ${smoother.visible.length}`;
      if (smoother.done) clearInterval(frame);
    }, 16);
  },
});
