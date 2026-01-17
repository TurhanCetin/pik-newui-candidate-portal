import {
  FiAlertCircle,
  FiCheckCircle,
  FiInfo,
  FiAlertTriangle,
  FiX,
} from "react-icons/fi";


// TODO Buna gerek kalmayabilir.

const variants = {
  error: {
    container:
      "bg-red-50 border-red-200 text-red-900 dark:bg-red-900/20 dark:border-red-800/30 dark:text-red-100",
    icon: <FiAlertCircle className="text-red-600 dark:text-red-400" />,
    iconClass: "text-red-600 dark:text-red-400",
  },
  success: {
    container:
      "bg-green-50 border-green-200 text-green-900 dark:bg-green-900/20 dark:border-green-800/30 dark:text-green-100",
    icon: <FiCheckCircle className="text-green-600 dark:text-green-400" />,
    iconClass: "text-green-600 dark:text-green-400",
  },
  warning: {
    container:
      "bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-900/20 dark:border-amber-800/30 dark:text-amber-100",
    icon: <FiAlertTriangle className="text-amber-600 dark:text-amber-400" />,
    iconClass: "text-amber-600 dark:text-amber-400",
  },
  info: {
    container:
      "bg-blue-50 border-blue-200 text-blue-900 dark:bg-blue-900/20 dark:border-blue-800/30 dark:text-blue-100",
    icon: <FiInfo className="text-blue-600 dark:text-blue-400" />,
    iconClass: "text-blue-600 dark:text-blue-400",
  },
};

const Alert = ({ type = "error", message, onClose, className = "" }) => {
  if (!message) return null;

  const variant = variants[type] || variants.error;

  return (
    <div
      className={`
        relative w-full flex items-start gap-3 p-4 rounded-xl border shadow-sm 
        transition-all duration-300 animate-in fade-in slide-in-from-top-2
        ${variant.container} 
        ${className}
      `}
      role="alert"
    >
      <div className={`shrink-0 text-xl mt-0.5 ${variant.iconClass}`}>
        {variant.icon}
      </div>

      <div className="flex-1 text-sm font-medium leading-relaxed">
        {message}
      </div>

      {onClose && (
        <button
          onClick={onClose}
          className="shrink-0 text-current opacity-60 hover:opacity-100 transition-opacity p-0.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10"
        >
          <FiX size={18} />
        </button>
      )}
    </div>
  );
};

export default Alert;
