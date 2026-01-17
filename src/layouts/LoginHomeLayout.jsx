import Head from "next/head";
import LoginHomeHeader from "@/components/LoginHomeHeader";
import { useSelector } from "react-redux";

const LoginHomeLayout = ({ children, user, title = "Aday Portalı" }) => {
  const { settings } = useSelector((state) => state.portal);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-50 dark:bg-pikDarkAlt text-pikGrayDark dark:text-pikWhite font-sans transition-colors duration-300">
      <Head>
        <title>
          {title} | {settings?.title || "PikOnline"}
        </title>
      </Head>

      <LoginHomeHeader user={user} />
      <main className="flex-1 pt-24 pb-12 w-full">{children}</main>

      <footer className="text-center py-6 text-sm text-gray-400 dark:text-gray-600 mt-auto">
        &copy; {new Date().getFullYear()} {settings?.footerText || "PikOnline"}.
        Tüm hakları saklıdır.
      </footer>
    </div>
  );
};

export default LoginHomeLayout;
