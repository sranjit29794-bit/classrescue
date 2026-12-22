import { cn } from "@/lib/utils";

export default function Segmented({ options, value, onChange, label }) {
  return (
    <div className="flex items-center gap-2">
      {label ? <span className="cr-label hidden sm:block">{label}</span> : null}
      <div className="inline-flex rounded-lg border border-[#1E293B] bg-[#0D1424] p-0.5">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-md px-2.5 py-1.5 text-[11.5px] font-medium transition-colors duration-150",
              value === option.value ? "bg-[#1E293B] text-[#F8FAFC]" : "text-[#94A3B8] hover:text-[#F1F5F9]"
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}