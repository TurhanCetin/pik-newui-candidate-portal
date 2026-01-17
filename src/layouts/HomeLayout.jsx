import HomeHeader from "@/components/HomeHeader";
import { useSelector } from "react-redux";

const HomeLayout = ({ children }) => {
  const { settings } = useSelector((state) => state.portal);

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <HomeHeader />
      <div
        style={{
          backgroundImage: settings?.portalWelcome
            ? `url(${settings.portalWelcome})`
            : "none",
          backgroundSize: "cover",
        }}
        className="h-90 w-full absolute top-0 left-0 -z-10 transition-colors duration-500"
      />
      <div className="flex-1 overflow-hidden">{children}</div>

      <footer className="text-center py-6 text-sm text-gray-400 dark:text-gray-600 mt-auto">
        &copy; {new Date().getFullYear()} {settings?.footerText || "PikOnline"}.
        Tüm hakları saklıdır.
      </footer>
    </div>
  );
};

export default HomeLayout;
