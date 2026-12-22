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
    <div className={cn("flex flex-wrap items-start justify-between gap-3 border-b border-border px-6 py-4", className)}>
      <div>
        <h2 className="cr-section-title">{title}</h2>
        {subtitle ? <p className="mt-1 text-[14px] leading-5 text-muted-foreground">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}
