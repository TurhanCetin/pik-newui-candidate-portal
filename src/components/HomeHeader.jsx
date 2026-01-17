import Image from "next/image";
import lightLogo from "../../public/Pikonline_light_logo.png";
import darkLogo from "../../public/Pikonline_dark_logo.png";
import LoginOptions from "@/components/Options";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { useSelector } from "react-redux";

const HomeHeader = () => {
  const { settings } = useSelector((state) => state.portal);

  return (
    <header className="bg-transparent w-full absolute z-50">
      <nav className="max-w-360 mx-auto flex items-center justify-between p-10 lg:px-6">
        <div className="flex">
          {settings ? (
            <Link href="/" className="-m-1.5 p-1.5">
              <Image
                width={120}
                height={40}
                src={settings.image}
                alt="Customer Logo"
                className="h-12 w-auto transition-all"
              />
            </Link>
          ) : (
            <Link href="/" className="-m-1.5 p-1.5">
              <Image
                width={120}
                height={40}
                src={lightLogo}
                alt="Pik Online Logo"
                className="h-12 w-auto transition-all dark:hidden"
              />
              <Image
                width={120}
                height={40}
                src={darkLogo}
                alt="Pik Online Logo"
                className="h-12 w-auto hidden dark:block transition-all"
              />
            </Link>
          )}
        </div>

        <div className="flex flex-col items-end">
          <div className="flex items-center">
            <Button href="/login" variant="primary" size="md" className="mr-3">
              Giriş Yap
            </Button>
            <Button
              href="/signup"
              variant="secondary"
              size="md"
              className="mr-3" 
            >
              Üye Ol
            </Button>
            <LoginOptions />
          </div>
        </div>
      </nav>
    </header>
  );
};

export default HomeHeader;
