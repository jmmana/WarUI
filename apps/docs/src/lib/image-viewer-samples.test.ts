import { expect, it } from 'vitest';
import { readExif } from '@warlockcode/warui';
import { exifSegment, withExif } from './image-viewer-samples.js';

it('the sample EXIF writer round-trips with the viewer reader', () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
  const bytes = withExif(
    jpeg,
    exifSegment({
      orientation: 6,
      make: 'Acme',
      model: 'X1',
      lat: 40.5,
      lon: -3.25,
    }),
  );
  const meta = readExif(
    bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer,
  );
  expect(meta.orientation).toBe(6);
  expect(meta.camera).toBe('Acme X1');
  expect(meta.location).toBe('40.50000, -3.25000');
});
