"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type ReactNode } from "react";

type SafeImageProps = {
  src?: string | null;
  alt: string;
  className?: string;
  fallback?: ReactNode;
  priority?: boolean;
};

/**
 * <img> dengan fallback saat gambar gagal dimuat.
 * Sengaja tidak memakai next/image karena domain gambar berita sangat beragam
 * dan berubah-ubah; gambar eksternal dimuat lazy dengan referrer no-referrer.
 */
export function SafeImage({
  src,
  alt,
  className,
  fallback,
  priority = false,
}: SafeImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Gambar yang gagal sebelum React selesai hydrate tidak memicu onError lagi,
  // jadi periksa status naturalWidth saat mount.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setFailedSrc(src ?? null);
    }
  }, [src]);

  if (!src || failedSrc === src) {
    return <>{fallback ?? <span className={className} aria-hidden />}</>;
  }

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      className={className}
      style={{ color: "transparent", fontSize: 0 }}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
    />
  );
}
