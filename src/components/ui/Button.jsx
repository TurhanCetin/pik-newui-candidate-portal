import Link from "next/link";
import { twMerge } from "tailwind-merge";
import { CgSpinner } from "react-icons/cg"; 

const variants = {
  primary: "bg-pikPrimary text-white hover:bg-pikPrimary/90 focus:ring-pikPrimary/50 shadow-md hover:shadow-lg",
  secondary: "bg-pikLightAlt text-pikGrayDark hover:bg-pikLightAlt/80 focus:ring-pikGray/50 border border-pikBorder dark:border-pikGrayDarkAlt/30",
  ghost: "bg-transparent text-pikGrayDark dark:text-pikBody hover:bg-pikLightAlt/50 dark:hover:bg-pikWhite/10 focus:ring-transparent",
  danger: "bg-pikRed text-white hover:bg-pikRed/90 focus:ring-pikRed/50",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs md:text-sm rounded-lg", 
  md: "px-5 py-2 text-sm md:text-base rounded-xl", 
  lg: "px-6 py-3 text-sm md:text-lg font-medium rounded-xl", 
  xl: "px-8 py-4 text-base md:text-xl font-bold rounded-2xl",
};

const Button = ({
  children,
  className,
  variant = "primary",
  size = "md",
  icon: Icon,
  isLoading = false,
  disabled,
  href,
  type = "button",
  onClick,
  ...props
}) => {
  const combinedClasses = twMerge(
    "relative inline-flex items-center justify-center gap-2 transition-all duration-200 focus:outline-none focus:ring-4 disabled:opacity-50 disabled:cursor-not-allowed select-none",
    "whitespace-nowrap", 
    variants[variant],
    sizes[size],
    className
  );

  const content = (
    <>
      {isLoading && (
        <CgSpinner className="animate-spin w-5 h-5 mr-1" />
      )}
      {!isLoading && Icon && <Icon className="text-current shrink-0" />}
      <span>{children}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={combinedClasses} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      className={combinedClasses}
      disabled={isLoading || disabled}
      onClick={onClick}
      {...props}
    >
      {content}
    </button>
  );
};

export default Button;