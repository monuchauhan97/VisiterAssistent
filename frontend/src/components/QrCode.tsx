'use client';

import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeProps {
  value: string;
  size?: number;
}

export function QrCode({ value, size = 220 }: QrCodeProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setError(null);
    setDataUrl(null);

    QRCode.toDataURL(value, { width: size, margin: 1 })
      .then((url) => {
        if (isMounted) setDataUrl(url);
      })
      .catch((err) => {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'Failed to generate QR');
        }
      });

    return () => {
      isMounted = false;
    };
  }, [value, size]);

  if (error) {
    return <div className="text-sm text-red-700">{error}</div>;
  }

  if (!dataUrl) {
    return <div className="text-sm text-gray-500">Generating QR…</div>;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={dataUrl}
      alt="QR code"
      width={size}
      height={size}
      className="rounded-md border border-gray-200 bg-white"
    />
  );
}

