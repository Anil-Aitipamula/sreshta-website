'use client';

import { useRef, useState } from 'react';
import WebcamCaptureModal from '@/components/WebcamCaptureModal';
import { compressImageFile, usesNativeCamera } from '@/lib/imageCapture';

const btn =
  'bg-navy text-white px-5 py-2 rounded-full font-black text-[10px] uppercase tracking-widest disabled:opacity-40';

export default function ProductPhotoButtons({
  disabled,
  multiple = true,
  onReady,
  onError,
}: {
  disabled?: boolean;
  multiple?: boolean;
  onReady: (dataUrl: string, fileName: string) => void | Promise<void>;
  onError?: (message: string) => void;
}) {
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [webcamOpen, setWebcamOpen] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const native = usesNativeCamera();

  async function fromFile(file: File | null) {
    if (!file) return;
    const compressed = await compressImageFile(file);
    await onReady(compressed.dataUrl, compressed.fileName);
  }

  function reportError(err: unknown) {
    const msg = err instanceof Error ? err.message : 'Could not read selected image';
    setLocalError(msg);
    onError?.(msg);
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={disabled} className={btn} onClick={() => galleryRef.current?.click()}>
          Gallery
        </button>
        <button
          type="button"
          disabled={disabled}
          className={btn}
          onClick={() => {
            if (native) cameraRef.current?.click();
            else setWebcamOpen(true);
          }}
        >
          Camera
        </button>
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          className="hidden"
          onChange={async (e) => {
            const files = Array.from(e.target.files || []);
            e.target.value = '';
            setLocalError(null);
            for (const file of files) {
              try {
                await fromFile(file);
              } catch (err) {
                reportError(err);
              }
            }
          }}
        />
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0] || null;
            e.target.value = '';
            setLocalError(null);
            try {
              await fromFile(file);
            } catch (err) {
              reportError(err);
            }
          }}
        />
        <WebcamCaptureModal
          open={webcamOpen}
          onClose={() => setWebcamOpen(false)}
          onCapture={(dataUrl, fileName) => void onReady(dataUrl, fileName)}
        />
      </div>
      {!onError && localError ? (
        <p className="text-xs text-rose-600">{localError}</p>
      ) : null}
    </div>
  );
}
