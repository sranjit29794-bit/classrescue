export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      {Icon ? (
        <span className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-border bg-[#F8FAFC] text-[#94A3B8]">
          <Icon className="h-5 w-5" />
        </span>
      ) : null}
      <h3 className="text-sm font-semibold tracking-tight text-[#0F172A]">{title}</h3>
      {description ? <p className="max-w-md text-[12px] leading-relaxed text-[#64748B]">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}