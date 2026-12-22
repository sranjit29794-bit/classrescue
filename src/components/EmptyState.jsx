export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      {Icon ? (
        <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-border bg-surface-subtle text-muted-foreground">
          <Icon className="h-5 w-5" />
        </span>
      ) : null}
      <h3 className="text-[16px] font-semibold tracking-tight text-heading">{title}</h3>
      {description ? <p className="max-w-md text-[14px] leading-5 text-muted-foreground">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
