/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { useRouter } from "next/router";
import { FiSun, FiMoon, FiMonitor, FiGlobe } from "react-icons/fi";
import Button from "./ui/Button";

const Options = () => {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleLanguage = () => {
    const nextLocale = router.locale === "tr" ? "en" : "tr";
    const { pathname, asPath, query } = router;
    router.push({ pathname, query }, asPath, { locale: nextLocale });
  };

  if (!mounted) {
    return (
      <div className="w-32 h-10 animate-pulse bg-pikGrayAlt/20 rounded-full" />
    );
  }

  const activeClass = "bg-pikPrimary text-white shadow-md shadow-pikPrimary/30 scale-105";
  const inactiveClass = "text-pikGrayDark hover:bg-pikBlack/5 dark:text-pikWhite dark:hover:bg-pikWhite/10";

  return (
    <div className="flex items-center gap-2 rounded-full border border-pikBorder bg-pikWhite p-1 dark:border-pikGrayDarkAlt/30 dark:bg-pikGrayDark backdrop-blur-sm transition-colors duration-300">
      
      <Button
        onClick={toggleLanguage}
        variant="ghost"
        className={`
          flex items-center justify-center gap-1.5 h-8 px-3 rounded-full text-xs transition-all duration-300
        `}
        icon={FiGlobe}
      >
        <span>{router.locale?.toUpperCase()}</span>
      </Button>

      <div className="h-5 w-px bg-pikBorder dark:bg-pikGrayDarkAlt/50 mx-1"></div>

      <div className="flex items-center gap-1">
        
        <Button
          onClick={() => setTheme("light")}
          variant="ghost"
          className={`
            h-8 w-8 p-0 rounded-full transition-all duration-300
            ${theme === "light" ? activeClass : inactiveClass}
          `}
        >
          <FiSun size={16} />
        </Button>

        <Button
          onClick={() => setTheme("dark")}
          variant="ghost"
          className={`
            h-8 w-8 p-0 rounded-full transition-all duration-300
            ${theme === "dark" ? activeClass : inactiveClass}
          `}
        >
          <FiMoon size={16} />
        </Button>

        <Button
          onClick={() => setTheme("system")}
          variant="ghost"
          className={`
            h-8 w-8 p-0 rounded-full transition-all duration-300
            ${theme === "system" ? activeClass : inactiveClass}
          `}
        >
          <FiMonitor size={16} />
        </Button>
      </div>
    </div>
  );
};

export default Options;