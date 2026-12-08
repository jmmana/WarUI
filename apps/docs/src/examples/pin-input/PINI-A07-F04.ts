import { choice, pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A07-F04',
  title: 'Expiry time and calendar',
  expectedBehavior: 'The expiry clock time follows calendar and zone.',
  controls: [
    choice('zone', 'Time zone', 'UTC', [
      'UTC',
      'Europe/Madrid',
      'America/Bogota',
    ]),
  ],
  attributes: (v) => [
    ['expiry-format', 'time'],
    ['expires-in', '300'],
    ['time-zone', String(v.zone)],
  ],
});
