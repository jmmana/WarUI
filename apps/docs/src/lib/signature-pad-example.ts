import type { WarSignaturePad } from '@warlockcode/warui';
import { defineKitExample } from './kit-example.js';

export const warSignaturePadExample = defineKitExample<WarSignaturePad>({
  tag: 'war-signature-pad',
  react: 'WarSignaturePad',
  events: ['war-change', 'war-end', 'war-clear', 'war-accept', 'war-error'],
  prepare(pad) {
    pad.setAttribute('label', 'Your signature');
  },
  show: (pad) => {
    pad.addStroke([
      [60, 130],
      [120, 40],
      [180, 140],
      [260, 70],
      [340, 120],
      [420, 90],
    ]);
  },
  showLabel: 'Sign for me',
});
