import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Camera, RotateCcw, Upload, X } from 'lucide-react';
import { Button } from './Button';

interface PhotoCaptureInputProps {
  file: File | null;
  onChange: (file: File | null) => void;
  required?: boolean;
  label?: string;
}

export function PhotoCaptureInput({
  file,
  onChange,
  required = false,
  label = 'Foto Bukti WFH',
}: PhotoCaptureInputProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setIsCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const openCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setCameraError(
        'Tidak dapat mengakses kamera. Pastikan izin kamera aktif atau gunakan upload file.',
      );
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], `wfh-webcam-${Date.now()}.jpg`, {
          type: 'image/jpeg',
        });
        onChange(capturedFile);
        stopCamera();
      },
      'image/jpeg',
      0.9,
    );
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    if (!selected) return;
    setCameraError('');
    stopCamera();
    onChange(selected);
  };

  const handleClear = () => {
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      {cameraError && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
          {cameraError}
        </p>
      )}

      {isCameraOpen ? (
        <div className="relative rounded-xl border border-slate-300 bg-black">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full object-cover"
          />
          <div className="absolute bottom-2 right-2">
            <div className="flex items-center justify-end gap-2 px-3 py-2.5">
              <Button type="button" variant="secondary" size="sm" onClick={stopCamera}>
                <X className="h-4 w-4" /> Batal
              </Button>
              <Button type="button" size="sm" onClick={captureFromCamera}>
                <Camera className="h-4 w-4" /> Ambil Foto
              </Button>
            </div>
          </div>
        </div>
      ) : previewUrl ? (
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <img
            src={previewUrl}
            alt="Preview foto WFH"
            className="max-h-64 w-full object-contain"
          />
          <div className="flex items-center justify-between border-t border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
            <span className="truncate">{file?.name}</span>
            <Button type="button" variant="ghost" size="sm" onClick={handleClear}>
              <RotateCcw className="h-3.5 w-3.5" /> Ganti Foto
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center">
          <p className="text-sm text-slate-500">
            Upload foto JPG/PNG (maks. 5MB) atau ambil langsung dari kamera
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" /> Pilih File
            </Button>
            <Button type="button" size="sm" onClick={openCamera}>
              <Camera className="h-4 w-4" /> Buka Kamera
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
