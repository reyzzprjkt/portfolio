"use client";

import { useEffect, useRef, useState } from "react";

// Primary source is Rizqi's live GitHub avatar so it stays in sync if he
// changes it. If that CDN is unreachable we fall back to a local copy of the
// same avatar, and finally to a plain "R" tile — never a broken image.
// The photo stays in colour; only the template around it is monochrome.
// The cat sits small in the middle of the square source, so the image is
// zoom-cropped inside a round mask to fill the circle properly.
const SOURCES = [
  "https://avatars.githubusercontent.com/u/329869979?v=4",
  "/avatar.jpg",
];

export default function Avatar({ className = "", fallbackTextClassName = "text-base" }) {
  const [sourceIndex, setSourceIndex] = useState(0);
  const imgRef = useRef(null);

  // The error event can fire before React hydrates; catch that case too.
  // The img is keyed by sourceIndex so each source gets a fresh element —
  // otherwise the stale "complete && broken" state of the previous source
  // would skip the local fallback before it even starts loading.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setSourceIndex((i) => i + 1);
    }
  }, [sourceIndex]);

  if (sourceIndex >= SOURCES.length) {
    return (
      <span
        className={`flex items-center justify-center overflow-hidden bg-ink font-extrabold text-canvas ${fallbackTextClassName} ${className}`}
        role="img"
        aria-label="Rizqi"
      >
        R
      </span>
    );
  }

  return (
    <span className={`inline-flex overflow-hidden ${className}`}>
      {/* Plain img on purpose for the multi-source fallback above. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={sourceIndex}
        ref={imgRef}
        src={SOURCES[sourceIndex]}
        alt="Avatar Rizqi — kucing oranye"
        className="h-full w-full scale-[1.8] object-cover"
        width={460}
        height={460}
        onError={() => setSourceIndex((i) => i + 1)}
      />
    </span>
  );
}
