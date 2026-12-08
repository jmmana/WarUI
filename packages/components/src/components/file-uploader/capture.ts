/** Camera, microphone and screen capture of WarFileUploader. */

export type WarFileUploaderCaptureKind =
  'photo' | 'video' | 'audio' | 'screenshot' | 'screen';

/** The part of `navigator.mediaDevices` the uploader needs. */
export interface WarFileUploaderMediaDevices {
  getUserMedia?(constraints: MediaStreamConstraints): Promise<MediaStream>;
  getDisplayMedia?(options?: DisplayMediaStreamOptions): Promise<MediaStream>;
}

export const isRecording = (kind: WarFileUploaderCaptureKind): boolean =>
  kind === 'video' || kind === 'audio' || kind === 'screen';

export function openStream(
  kind: WarFileUploaderCaptureKind,
  devices: WarFileUploaderMediaDevices | undefined,
): Promise<MediaStream> {
  const screen = kind === 'screen' || kind === 'screenshot';
  const supported = screen
    ? devices && 'getDisplayMedia' in devices
    : devices && 'getUserMedia' in devices;
  if (!devices || !supported)
    return Promise.reject(new DOMException('unsupported', 'NotSupportedError'));
  const options = screen
    ? { video: true }
    : { video: kind !== 'audio', audio: kind !== 'photo' };
  return (
    (screen
      ? devices.getDisplayMedia?.(options)
      : devices.getUserMedia?.(options)) ??
    Promise.reject(new DOMException('unsupported', 'NotSupportedError'))
  );
}

export function stopStream(stream: MediaStream | undefined): void {
  for (const track of stream?.getTracks() ?? []) track.stop();
}

const stamp = (now: number): string =>
  new Date(now).toISOString().replace(/[:.]/g, '-');

/** Grabs the current frame of a playing video element as a PNG or JPEG. */
export async function grabFrame(
  video: HTMLVideoElement,
  kind: 'photo' | 'screenshot',
  now: number,
): Promise<File> {
  const canvas = video.ownerDocument.createElement('canvas');
  canvas.width = video.videoWidth || 640;
  canvas.height = video.videoHeight || 480;
  canvas.getContext('2d')?.drawImage(video, 0, 0);
  const type = kind === 'photo' ? 'image/jpeg' : 'image/png';
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, type, 0.92);
  });
  if (!blob) throw new Error('capture failed');
  return new File(
    [blob],
    `${kind}-${stamp(now)}.${kind === 'photo' ? 'jpg' : 'png'}`,
    { type },
  );
}

/** Records the stream until `stop()` or after `limit` milliseconds. */
export function record(
  stream: MediaStream,
  kind: WarFileUploaderCaptureKind,
  limit: number,
  now: number,
): { stop(): void; file: Promise<File> } {
  const recorder = new MediaRecorder(stream);
  const parts: Blob[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = (): void => {
    clearTimeout(timer);
    if (recorder.state !== 'inactive') recorder.stop();
  };
  const file = new Promise<File>((resolve) => {
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) parts.push(e.data);
    };
    recorder.onstop = () => {
      clearTimeout(timer);
      const type =
        recorder.mimeType || (kind === 'audio' ? 'audio/webm' : 'video/webm');
      const ext = type.includes('mp4') ? 'mp4' : 'webm';
      resolve(
        new File(parts, `${kind}-${stamp(now)}.${ext}`, {
          type: type.split(';')[0] as string,
        }),
      );
    };
  });
  recorder.start();
  // The browser's "stop sharing" button ends the track, not the recorder.
  for (const track of stream.getTracks()) track.addEventListener('ended', stop);
  if (limit > 0) timer = setTimeout(stop, limit);
  return { stop, file };
}
