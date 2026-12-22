/** Entry of the export worker: renders one job away from the main thread. */
import { encodeImage, type ExportJob } from './export-encode.js';

const scope = self as unknown as {
  addEventListener(
    type: 'message',
    listener: (event: { data: ExportJob & { bitmap: ImageBitmap } }) => void,
  ): void;
  postMessage(message: unknown): void;
};

scope.addEventListener('message', ({ data }) => {
  encodeImage(data.bitmap, data).then(
    (result) => scope.postMessage({ result }),
    (error: unknown) => scope.postMessage({ error: String(error) }),
  );
});
