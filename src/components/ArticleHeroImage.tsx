"use client";

import React, { useState } from "react";

interface ArticleHeroImageProps {
  src: string;
  fallback: string;
  alt: string;
}

export function ArticleHeroImage({ src, fallback, alt }: ArticleHeroImageProps) {
  const [imgSrc, setImgSrc] = useState(src || fallback);

  return (
    <img
      src={imgSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => {
        if (imgSrc !== fallback) setImgSrc(fallback);
      }}
      className="w-full h-full object-cover object-[center_20%]"
    />
  );
}
