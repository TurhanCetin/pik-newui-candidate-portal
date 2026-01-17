import { forwardRef } from "react";
import { twMerge } from "tailwind-merge";

const Input = forwardRef(
        (
        { className, inputClassName, icon: Icon, type = "text", error, ...props },
        ref
        ) => {
        return (
            <div className="w-full">
            <div
                className={twMerge(
                "flex items-center w-full h-12 rounded-full overflow-hidden pl-5 gap-3 transition-all duration-200",
                "bg-transparent border border-gray-300/60 dark:border-gray-700",
                "focus-within:border-pikPrimary focus-within:ring-1 focus-within:ring-pikPrimary dark:focus-within:border-pikPrimary",
                error &&
                    "border-pikRed focus-within:border-pikRed focus-within:ring-pikRed",
                className
                )}
            >
                {Icon && (
                <Icon className="text-lg text-gray-500 dark:text-gray-400 shrink-0 transition-colors group-focus-within:text-pikPrimary" />
                )}

                <input
                ref={ref}
                type={type}
                className={twMerge(
                    "w-full h-full bg-transparent outline-none text-sm",
                    "text-gray-700 dark:text-gray-200",
                    "placeholder:text-gray-500/80 dark:placeholder:text-gray-500",
                    "autofill:bg-transparent",
                    inputClassName
                )}
                {...props}
                />
            </div>

            {error && (
                <p className="mt-1 ml-4 text-xs text-pikRed font-medium">{error}</p>
            )}
            </div>
        );
    }
);

Input.displayName = "Input";

export default Input;
