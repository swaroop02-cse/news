"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 400);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      title="Back to top"
      className="fixed bottom-5 right-5 z-40 p-2.5 rounded-full bg-[#14532D] hover:bg-[#258A35] text-white shadow-lg border border-white/20 transition-colors focus-visible:outline-2 focus-visible:outline-[#62B82F]"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
}
