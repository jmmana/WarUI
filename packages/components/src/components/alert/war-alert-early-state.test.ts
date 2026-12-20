import { afterEach, expect, it, vi } from 'vitest';
import { WarAlert } from './war-alert.js';

const features = WarAlert.features as unknown as Record<string, { load: () => Promise<unknown> }>;

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

/** Makes the timing chunk wait until the returned function is called. */
function holdTiming(): () => void {
  const real = features.timing!.load.bind(features.timing);
  let release!: () => void;
  const gate = new Promise<void>((done) => (release = done));
  vi.spyOn(features.timing!, 'load').mockImplementation(() => gate.then(real));
  return release;
}

it('holds capped alerts until timing loads instead of showing them all at once', async () => {
  const release = holdTiming();
  const alerts = [0, 1].map(() => {
    const alert = new WarAlert();
    alert.maxConcurrentOpen = 1;
    alert.open = true;
    document.body.append(alert);
    return alert;
  });
  const opened: boolean[] = [];
  for (const alert of alerts) alert.addEventListener('war-open-change', () => opened.push(true));
  await new Promise((done) => setTimeout(done, 20));
  expect(alerts.every((alert) => !alert.hasUpdated)).toBe(true);
  expect(opened).toEqual([]);
  release();
  await Promise.all(alerts.map((alert) => alert.updateComplete));
  expect(alerts.every((alert) => alert.hasUpdated)).toBe(true);
});

it('pauses the timer when the pointer is already over the alert as timing loads', async () => {
  const alert = new WarAlert();
  alert.autoClose = true;
  alert.duration = 5000;
  vi.spyOn(alert, 'matches').mockImplementation((selector) => selector === ':hover');
  document.body.append(alert);
  await alert.updateComplete;
  await new Promise((done) => setTimeout(done, 20));
  await alert.updateComplete;
  const before = alert.remainingTime;
  await new Promise((done) => setTimeout(done, 60));
  expect(before).toBeGreaterThan(0);
  expect(alert.remainingTime).toBe(before);
});
