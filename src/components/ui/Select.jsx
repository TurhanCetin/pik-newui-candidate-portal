import { useState, useRef, useEffect } from "react";
import { FiChevronDown, FiCheck } from "react-icons/fi";

const Select = ({
  label,
  value,
  onChange,
  options = [],
  valueKey = "value",
  labelKey = "label",
  className = "",
  placeholder = "Seçiniz",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Debug için: Gelen options boş mu kontrol edelim
  // console.log("Select Options:", options);

  const selectedOption = options.find((opt) => {
    const optVal = typeof opt === "object" ? opt[valueKey] : opt;
    return optVal === value;
  });

  const getLabel = (option) => {
    if (!option) return "";
    // Eğer obje ise labelKey'e bak, değilse kendisini döndür
    const text = typeof option === "object" ? option[labelKey] : option;
    // Eğer text undefined veya null ise, value'yu göster veya hata mesajı bas
    if (text === null || text === undefined || text === "") {
      console.warn("Select verisi eksik:", option);
      return `?? (${typeof option === "object" ? option[valueKey] : option})`;
    }
    return text;
  };

  const displayLabel = selectedOption ? getLabel(selectedOption) : placeholder;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (option) => {
    const optionValue = typeof option === "object" ? option[valueKey] : option;
    onChange({ target: { value: optionValue } });
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-sm font-bold text-gray-700 dark:text-gray-200 mb-2">
          {label}
        </label>
      )}

      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-full px-4 py-3 pr-10 rounded-xl font-medium cursor-pointer border transition-all flex items-center justify-between select-none
          bg-white text-gray-900 border-gray-300
          dark:bg-[#1E1E2D] dark:text-white dark:border-gray-700
          hover:border-green-500
          ${isOpen ? "ring-2 ring-green-500/20 border-green-500" : ""}
        `}
      >
        <span className="truncate">{displayLabel}</span>
        <FiChevronDown
          className={`text-gray-500 dark:text-gray-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </div>

      {isOpen && (
        <div
          className="absolute left-0 w-full mt-2 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100 border border-gray-200 dark:border-gray-700"
          style={{ zIndex: 9999 }}
        >
          <ul className="py-1 bg-white dark:bg-[#1E1E2D] max-h-60 overflow-auto custom-scrollbar">
            {options.map((option, index) => {
              const optionValue =
                typeof option === "object" ? option[valueKey] : option;
              const isSelected = optionValue === value;
              const labelText = getLabel(option); // Güvenli etiket alma fonksiyonu

              return (
                <li
                  key={`${optionValue}-${index}`}
                  onClick={() => handleSelect(option)}
                  className={`
                    px-4 py-3 text-sm cursor-pointer flex items-center justify-between transition-colors
                    ${
                      isSelected
                        ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400! font-bold"
                        : "text-gray-700 hover:bg-gray-100 dark:text-gray-200! dark:hover:bg-gray-700/50"
                    }
                  `}
                >
                  <span className="truncate">{labelText}</span>

                  {isSelected && <FiCheck size={16} className="shrink-0" />}
                </li>
              );
            })}

            {options.length === 0 && (
              <li className="px-4 py-3 text-sm text-gray-400 dark:text-gray-500 text-center">
                Seçenek bulunamadı
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Select;
