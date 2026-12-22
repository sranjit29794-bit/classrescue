import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const VARIANTS = {
  primary: "bg-[#2563EB] text-white border border-[#2563EB] hover:bg-[#1D4ED8] hover:border-[#1D4ED8]",
  secondary: "bg-[#162033] text-[#E2E8F0] border border-[#263349] hover:bg-[#1E293B] hover:border-[#334155]",
  ghost: "text-[#94A3B8] border border-transparent hover:text-[#F8FAFC] hover:bg-[#162033]",
  danger: "text-[#FDA4AF] border border-[#BE123C]/60 bg-[#3B0A18] hover:bg-[#4C0519]",
  success: "text-[#6EE7B7] border border-[#047857]/60 bg-[#062C22] hover:bg-[#064E3B]",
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