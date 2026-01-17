import Link from "next/link";
import Image from "next/image";
import { useSelector } from "react-redux";
import lightLogo from "../../public/Pikonline_light_logo.png";

const AuthLayout = ({ children }) => {
  const { settings } = useSelector((state) => state.portal);

  console.log(settings);

  if (!settings) return null;

  return (
    <div className="min-h-screen relative flex flex-col lg:flex-row transition-colors duration-300">
      <div className="absolute inset-0 lg:hidden z-0">
        {settings.portalLogin && (
          <Image
            src={settings.portalLogin}
            alt="Background"
            fill
            className="object-cover"
            priority
          />
        )}
        <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]"></div>
      </div>

      <div className="hidden lg:flex lg:w-5/12 relative bg-pikWhite dark:bg-pikDarkAlt overflow-hidden border-r border-pikBorder dark:border-pikGrayDarkAlt/20">
        <div className="absolute inset-0 w-full h-full">
          {settings.portalLogin && settings.portalLogin.length > 5 ? (
            <Image
              src={settings.portalLogin}
              alt="Portal Login Illustration"
              fill
              className="object-cover"
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          ) : (
            <div className="w-full h-full bg-pikLightAlt flex items-center justify-center text-pikBody/30 font-bold">
              Görsel Yok
            </div>
          )}
        </div>

        <div className="absolute top-10 left-0 w-full flex justify-center z-10 px-8">
          <Link href="/">
            <Image
              src={settings?.image || lightLogo}
              width={220}
              height={80}
              alt="Logo"
              className="h-20 w-auto object-contain drop-shadow-lg hover:scale-105 transition-transform"
            />
          </Link>
        </div>
      </div>

      <div className="relative w-full lg:w-7/12 flex items-center justify-center p-6 md:p-12 lg:p-16 z-10 min-h-screen lg:min-h-0 overflow-y-auto">
        <div className="w-full max-w-lg space-y-8 bg-white/70 dark:bg-pikDark/70 backdrop-blur-lg p-8 rounded-3xl shadow-2xl lg:bg-transparent lg:backdrop-blur-none lg:p-0 lg:rounded-none lg:shadow-none border border-white/20 lg:border-none">
          <div className="lg:hidden flex justify-center mb-6">
            <Image
              src={settings?.image || lightLogo}
              width={180}
              height={70}
              alt="Logo"
              className="h-16 w-auto object-contain drop-shadow-md lg:brightness-0 lg:invert-0"
            />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
