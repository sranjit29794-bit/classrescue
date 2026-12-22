import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const VARIANTS = {
  primary: "bg-[#2563EB] text-white border border-[#2563EB] hover:bg-[#1D4ED8] hover:border-[#1D4ED8] shadow-sm",
  secondary: "bg-white text-[#334155] border border-[#E2E8F0] hover:bg-[#F8FAFC] hover:border-[#CBD5E1] shadow-soft",
  ghost: "text-[#64748B] border border-transparent hover:text-[#0F172A] hover:bg-[#F1F5F9]",
  danger: "text-[#BE123C] border border-[#FECDD3] bg-[#FFF1F2] hover:bg-[#FFE4E6]",
  success: "text-[#047857] border border-[#A7F3D0] bg-[#ECFDF5] hover:bg-[#D1FAE5]",
};

const SIZES = {
  sm: "h-8 px-3 text-[12px] rounded-lg gap-1.5",
  md: "h-10 px-4 text-[13px] rounded-lg gap-2",
  lg: "h-11 px-5 text-[13.5px] rounded-lg gap-2",
};

export default function ActionButton({ to, variant = "primary", size = "md", icon: Icon, children, className, ...rest }) {
  const classes = cn(
    "inline-flex select-none items-center justify-center font-medium tracking-tight transition-colors duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/35",
    "disabled:pointer-events-none disabled:opacity-40",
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