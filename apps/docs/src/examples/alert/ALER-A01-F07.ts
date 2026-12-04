import { alertExample, check } from '../../lib/alert-example.js';

export default alertExample({
  featureId: 'ALER-A01-F07',
  title: 'Elevation and shadow',
  description: 'Use a preset shadow to separate an alert from nearby content.',
  expectedBehavior:
    'Change elevation to adjust the shadow. Level zero is flat and toggling the shadow leaves the alert in place.',
  controls: [check('shadow', 'Show shadow', true)],
  message: 'The report is ready to download.',
  attributes: [
    ['elevation', '1'],
    ['severity', 'success'],
  ],
  configure(alert, target, values) {
    const document = target.ownerDocument;
    const label = document.createElement('label');
    label.textContent = 'Elevation ';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '2';
    slider.value = '1';
    slider.addEventListener('input', () => {
      alert.elevation = slider.valueAsNumber;
    });
    label.append(slider);
    target.prepend(label);
    alert.shadow = values.shadow === true;
  },
});
