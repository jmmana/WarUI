import { maskedDemo, state } from '../../lib/masked-input-demo.js';

export default maskedDemo(
  'MASK-A03-F10',
  'Colour, IP and technical formats',
  'Colour, IPv4, MAC and version fields check each part; the colour is previewed.',
  {
    fields: [
      [
        ['label', 'IPv4'],
        ['preset', 'ipv4'],
      ],
      [
        ['label', 'Colour'],
        ['preset', 'hex'],
      ],
      [
        ['label', 'MAC'],
        ['preset', 'mac'],
      ],
      [
        ['label', 'Version'],
        ['preset', 'semver'],
      ],
    ],
    setup: (f, target) => {
      const swatch = target.ownerDocument.createElement('span');
      swatch.textContent = '■ preview';
      target.append(swatch);
      f[1]!.addEventListener('war-input', () => {
        swatch.style.color = f[1]!.value;
      });
    },
    readout: state,
    check: { type: '192.168.1.300', expect: 'value=192.168.1.30' },
  },
);
