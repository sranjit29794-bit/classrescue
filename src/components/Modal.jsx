import { useEffect } from "react";
import { X } from "lucide-react";

export default function Modal({ open, onClose, title, subtitle, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-[#020617]/75" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" className="cr-fade relative w-full max-w-lg overflow-hidden rounded-t-[10px] border border-[#1E293B] bg-[#111827] shadow-2xl sm:rounded-[10px]">
        <div className="flex items-start justify-between gap-4 border-b border-[#1E293B] px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-[15px] font-semibold tracking-tight text-[#F8FAFC]">{title}</h2>
            {subtitle ? <p className="mt-1 text-[11.5px] leading-relaxed text-[#94A3B8]">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#1E293B] bg-[#0D1424] text-[#94A3B8] transition-colors duration-150 hover:bg-[#162033] hover:text-[#F8FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}