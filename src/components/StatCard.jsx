import { cn } from "@/lib/utils";

const TONES = {
  blue: "text-primary border-[#C7D7FE] bg-[#EFF4FF]",
  cyan: "text-[#1D4ED8] border-[#C7D7FE] bg-[#EFF4FF]",
  emerald: "text-[#067647] border-[#ABEFC6] bg-[#ECFDF3]",
  amber: "text-[#B54708] border-[#FEDF89] bg-[#FFFAEB]",
  coral: "text-[#B42318] border-[#FECDCA] bg-[#FEF3F2]",
};

export default function StatCard({ label, value, hint, icon: Icon, tone = "blue" }) {
  return (
    <div className="cr-panel cr-panel-hover flex flex-col justify-between p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="cr-label">{label}</span>
        {Icon ? (
          <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border", TONES[tone])}>
            <Icon className="h-4 w-4" />
          </span>
        ) : null}
      </div>
      <p className="mt-4 text-[28px] font-semibold tabular-nums leading-none tracking-tight text-heading">{value}</p>
      {hint ? <p className="mt-2 text-[12px] leading-4 text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
