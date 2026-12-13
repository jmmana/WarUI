import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A11-F20',
  title: 'Opt-in local performance instrumentation overlay',
  description:
    'Frame rate, queue depth, pool reuse and announcements, all local.',
  expectedBehavior:
    'The overlay appears only when you import and start the monitor. Nothing is sent anywhere.',

  code: 'const monitor = startToastPerfMonitor();\nmonitor.showOverlay();',
  run({ toast, button, log, region, toasterId }) {
    button('Start overlay and burst', async () => {
      const { startToastPerfMonitor } = await import('@warlockcode/warui');
      const monitor = startToastPerfMonitor({ toasterId });
      const overlay = monitor.showOverlay(region.parentElement ?? undefined);
      overlay.setAttribute('aria-hidden', 'true');
      for (let i = 1; i <= 8; i += 1) toast(`Burst ${i}`, { duration: 1500 });
      setTimeout(() => {
        log(JSON.stringify(monitor.sample()));
        monitor.stop();
      }, 3000);
    });
  },
});
