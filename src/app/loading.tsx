import React from "react";

export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-pulse">
      <div className="h-24 bg-surface border border-border rounded-xs" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 h-96 bg-surface border border-border rounded-xs" />
        <div className="lg:col-span-5 space-y-4">
          <div className="h-20 bg-surface border border-border rounded-xs" />
          <div className="h-20 bg-surface border border-border rounded-xs" />
          <div className="h-20 bg-surface border border-border rounded-xs" />
          <div className="h-20 bg-surface border border-border rounded-xs" />
        </div>
      </div>
    </div>
  );
}
