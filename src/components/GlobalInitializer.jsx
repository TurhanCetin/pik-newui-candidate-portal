import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchPortalSettings, fetchAdverts } from "@/store/slices/portalSlice";
import Image from "next/image";
import lightLogo from "../../public/Pikonline_light_logo.png";
import darkLogo from "../../public/Pikonline_dark_logo.png";

const GlobalInitializer = ({ children }) => {
  const dispatch = useDispatch();
  const { isLoaded, isLoading, settings } = useSelector((state) => state.portal);

  useEffect(() => {
    if (!isLoaded) {
      dispatch(fetchPortalSettings());
      dispatch(fetchAdverts());
    }
  }, [dispatch, isLoaded]);

  if (!isLoaded && isLoading && !settings) {
    return (
      <div className="fixed inset-0 z-9999 flex flex-col items-center justify-center bg-pikLightAlt dark:bg-pikDark transition-colors duration-500">
        <div className="relative flex items-center justify-center">
          <div className="absolute h-32 w-32 animate-spin rounded-full border-4 border-pikPrimary/10 border-t-pikPrimary"></div>
          
          <div className="relative h-20 w-40 animate-pulse">
            <Image
              src={lightLogo}
              alt="Logo"
              fill
              className="object-contain dark:hidden"
              priority
            />
            <Image
              src={darkLogo}
              alt="Logo"
              fill
              className="hidden object-contain dark:block"
              priority
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-2">
          <p className="text-sm font-semibold tracking-widest text-pikGray dark:text-pikBody uppercase">
            Yükleniyor
          </p>
          <div className="flex gap-1">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-pikPrimary"></span>
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-pikPrimary [animation-delay:0.2s]"></span>
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-pikPrimary [animation-delay:0.4s]"></span>
          </div>
        </div>

        <div className="absolute -z-10 h-64 w-64 rounded-full bg-pikPrimary/5 blur-3xl"></div>
      </div>
    );
  }

  return children;
};

export default GlobalInitializer;