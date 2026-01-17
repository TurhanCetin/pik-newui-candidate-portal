import { IoMdClose } from "react-icons/io";
import { twMerge } from "tailwind-merge";
import Button from "./Button";

const modalSizes = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "3xl": "max-w-3xl",
  "4xl": "max-w-4xl",
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
  "7xl": "max-w-7xl",
  full: "max-w-full m-4 h-[calc(100%-2rem)]",
};

const Modal = ({
  children,
  open,
  header,
  onClose,
  size = "md",
  className,
  showCloseButton = true,
}) => {
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      if (showCloseButton && onClose) {
        onClose(false);
      }
    }
  };

  const sizeClass = modalSizes[size] || modalSizes.md;

  return (
    <div
      onClick={handleBackdropClick}
      className={twMerge(
        "fixed inset-0 z-999 flex justify-center items-center p-4 transition-all duration-300",
        open ? "visible opacity-100" : "invisible opacity-0"
      )}
    >
      <div
        className={twMerge(
          "absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0"
        )}
      />

      <div
        className={twMerge(
          "relative bg-pikWhite dark:bg-pikGrayDark rounded-3xl shadow-2xl",
          "border border-pikBorder dark:border-pikGrayDarkAlt/30",
          "flex flex-col",
          "w-full transition-all duration-300 ease-out",
          open
            ? "scale-100 translate-y-0 opacity-100"
            : "scale-95 translate-y-4 opacity-0",
          sizeClass,
          className
        )}
      >
        <div className="flex items-center justify-between p-4 pl-6 border-b border-pikBorder dark:border-pikGrayDarkAlt/30 shrink-0">
          {header && (
            <h2 className="text-xl font-bold text-pikGrayDark dark:text-pikWhite tracking-wide line-clamp-1">
              {header}
            </h2>
          )}

          {showCloseButton && onClose && (
            <Button
              icon={IoMdClose}
              onClick={() => onClose(false)}
              variant="ghost"
              className="p-2 rounded-full text-pikGray hover:text-pikRed hover:bg-pikRed/10 
              dark:text-pikBody dark:hover:text-pikWhite dark:hover:bg-pikWhite/10 
              transition-colors duration-200 outline-none"
            />
          )}
        </div>
        <div className="p-6 h-full flex flex-col min-h-0">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
