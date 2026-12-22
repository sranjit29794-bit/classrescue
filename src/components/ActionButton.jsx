import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const VARIANTS = {
  primary: "bg-primary text-primary-foreground border border-primary hover:bg-[#1E48B8] hover:border-[#1E48B8]",
  secondary: "bg-card text-heading border border-border hover:bg-surface-subtle hover:border-[#D0D5DD] shadow-card",
  ghost: "text-muted-foreground border border-transparent hover:text-heading hover:bg-secondary",
  danger: "text-[#B42318] border border-[#FECDCA] bg-[#FEF3F2] hover:bg-[#FEE4E2]",
  success: "text-[#067647] border border-[#ABEFC6] bg-[#ECFDF3] hover:bg-[#DCFAE6]",
};

const SIZES = {
  sm: "h-9 px-3 text-[13px] rounded-lg gap-1.5",
  md: "h-10 px-4 text-[14px] rounded-lg gap-2",
  lg: "h-11 px-5 text-[14px] rounded-lg gap-2",
};

export default function ActionButton({ to, variant = "primary", size = "md", icon: Icon, children, className, ...rest }) {
  const classes = cn(
    "inline-flex select-none items-center justify-center font-medium tracking-tight transition-colors duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35",
    "disabled:pointer-events-none disabled:opacity-45",
    VARIANTS[variant],
    SIZES[size],
    className
  );

  const content = (
    <>
      {Icon ? <Icon className="h-4 w-4 shrink-0" /> : null}
      {children}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} {...rest}>
      {content}
    </button>
  );
}
