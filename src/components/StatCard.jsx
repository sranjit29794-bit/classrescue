import { cn } from "@/lib/utils";

const TONES = {
  blue: "text-[#60A5FA] border-[#1E40AF]/60 bg-[#0F1B33]",
  cyan: "text-[#67E8F9] border-[#0E7490]/60 bg-[#083344]/60",
  emerald: "text-[#6EE7B7] border-[#047857]/60 bg-[#062C22]/70",
  amber: "text-[#FCD34D] border-[#B45309]/60 bg-[#451A03]/50",
  coral: "text-[#FDA4AF] border-[#BE123C]/60 bg-[#3B0A18]/60",
};

export default function StatCard({ label, value, hint, icon: Icon, tone = "blue" }) {
  return (
    <div className="cr-panel cr-panel-hover px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <span className="cr-label">{label}</span>
        {Icon ? (
          <span className={cn("flex h-8 w-8 items-center justify-center rounded-lg border", TONES[tone])}>
            <Icon className="h-4 w-4" />
          </span>
        ) : null}
      </div>
      <p className="mt-3 font-mono text-3xl font-medium leading-none tracking-tight text-[#F8FAFC]">{value}</p>
      {hint ? <p className="mt-2 text-[11px] leading-relaxed text-[#94A3B8]">{hint}</p> : null}
    </div>
  );
}