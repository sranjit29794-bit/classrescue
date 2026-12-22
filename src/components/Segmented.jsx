import { cn } from "@/lib/utils";

export default function Segmented({ options, value, onChange, label }) {
  return (
    <div className="flex items-center gap-2">
      {label ? <span className="cr-label hidden sm:block">{label}</span> : null}
      <div className="inline-flex rounded-lg border border-border bg-surface-subtle p-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors duration-150",
              value === option.value ? "bg-card text-heading shadow-card" : "text-muted-foreground hover:text-heading"
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
