"use client";

import { useEffect } from "react";

export default function AuthRequiredModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-6 text-center">
        <h2 className="text-xl font-semibold text-slate-800 mb-3">
          Login Required
        </h2>
        <p className="text-slate-600 mb-6">
          You must be logged in to like or comment on this post.
        </p>
        <button
          onClick={onClose}
          className="px-5 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}
