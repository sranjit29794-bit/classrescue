import { cn } from "@/lib/utils";

const TONES = {
  blue: "text-[#2563EB] border-[#DBEAFE] bg-[#EFF6FF]",
  cyan: "text-[#0E7490] border-[#CFFAFE] bg-[#ECFEFF]",
  emerald: "text-[#047857] border-[#D1FAE5] bg-[#ECFDF5]",
  amber: "text-[#B45309] border-[#FEF3C7] bg-[#FFFBEB]",
  coral: "text-[#BE123C] border-[#FFE4E6] bg-[#FFF1F2]",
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
      <p className="mt-3 font-mono text-3xl font-medium leading-none tracking-tight text-[#0F172A]">{value}</p>
      {hint ? <p className="mt-2 text-[11px] leading-relaxed text-[#64748B]">{hint}</p> : null}
    </div>
  );
}