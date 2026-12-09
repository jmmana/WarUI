import type { WarImageViewer, WarImageViewerItem } from '@warlockcode/warui';
import { defineKitExample } from './kit-example.js';
import { picture } from './sample-pictures.js';

export const samplePictures: WarImageViewerItem[] = [
  {
    src: picture('Harbour', 205),
    alt: 'Harbour',
    caption: 'The harbour at dawn',
    album: 'Coast',
    tags: ['sea', 'boats'],
    date: '2026-03-02',
    credit: 'Sample art',
  },
  {
    src: picture('Forest', 130),
    alt: 'Forest',
    caption: 'Path through the forest',
    album: 'Inland',
    tags: ['trees'],
    date: '2026-01-15',
  },
  {
    src: picture('Desert', 35),
    alt: 'Desert',
    caption: 'Dunes in the afternoon',
    album: 'Inland',
    tags: ['sand'],
    date: '2026-02-20',
  },
];

export const warImageViewerExample = defineKitExample<WarImageViewer>({
  tag: 'war-image-viewer',
  react: 'WarImageViewer',
  events: ['war-change', 'war-mark', 'war-action', 'war-annotate'],
  prepare(viewer) {
    viewer.setAttribute('label', 'Trip photos');
    viewer.items = structuredClone(samplePictures);
  },
  show: (viewer) => {
    viewer.reset();
    viewer.go(0);
  },
});
