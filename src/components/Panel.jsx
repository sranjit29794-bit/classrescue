import { cn } from "@/lib/utils";

export default function Panel({ as: Tag = "section", className, children, ...rest }) {
  return (
    <Tag className={cn("cr-panel cr-panel-hover overflow-hidden", className)} {...rest}>
      {children}
    </Tag>
  );
}

export function PanelHeader({ title, subtitle, action, className }) {
  return (
    <div className={cn("flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4", className)}>
      <div>
        <h2 className="text-[15px] font-semibold tracking-tight text-[#0F172A]">{title}</h2>
        {subtitle ? <p className="mt-1 text-[12px] leading-relaxed text-[#64748B]">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}