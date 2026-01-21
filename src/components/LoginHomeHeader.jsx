import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import { signOut, useSession } from "next-auth/react";
import { useSelector } from "react-redux";
import api from "@/lib/axios";
import axios from "axios";
import {
  FiLogOut,
  FiChevronDown,
  FiUser,
  FiHome,
  FiBriefcase,
} from "react-icons/fi";

import Options from "@/components/Options";
import Button from "@/components/ui/Button";

import lightLogo from "../../public/Pikonline_light_logo.png";

const LoginHomeHeader = ({ user }) => {
  const router = useRouter();
  const { settings } = useSelector((state) => state.portal);
  const { data: session } = useSession();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [candidateData, setCandidateData] = useState(null);
  const [imageError, setImageError] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const fetchCandidateData = async () => {
      if (!session?.user?.id) return;
      try {
        const response = await api.get("/organization/GetCandidateById", {
          params: { userId: session.user.id },
        });
        setCandidateData(response.data);
      } catch (error) {
        console.error("Candidate data fetch failed:", error);
      }
    };
    fetchCandidateData();
  }, [session]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await axios.get("/api/auth/logout");
    } catch (err) {
      console.error("Logout error", err);
    } finally {
      await signOut({ callbackUrl: "/login" });
    }
  };

  const navItems = [
    { label: "Ana Sayfa", href: "/loginhome", icon: FiHome },
    { label: "İlanlar", href: "/adverts", icon: FiBriefcase },
    { label: "Benim Sayfam", href: "/mypages", icon: FiUser },
  ];

  const isActive = (path) => router.pathname === path;

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 
      ${
        scrolled
          ? "bg-pikRed/90 backdrop-blur-md shadow-md py-1"
          : "bg-transparent py-3"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center px-4 lg:px-6 h-14">
        <div className="flex items-center gap-6 md:gap-8 flex-1">
          <Link
            href="/loginhome"
            className="-m-1.5 p-1.5 transition-transform hover:scale-105 shrink-0"
          >
            <Image
              width={120}
              height={40}
              src={settings?.image || lightLogo}
              alt="Logo"
              className="h-8 w-auto object-contain"
              priority
            />
          </Link>
          <div className="hidden md:flex items-center space-x-4">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-1.5 text-xs font-medium transition-all group relative px-2 py-1.5 rounded-md
                    ${
                      isActive(item.href)
                        ? "text-white opacity-100 font-bold bg-white/10"
                        : "text-white/80 hover:text-white hover:bg-white/5"
                    }`}
              >
                <item.icon
                  size={15}
                  className={`transition-transform ${
                    isActive(item.href)
                      ? "scale-105"
                      : "group-hover:-translate-y-0.5"
                  }`}
                />
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <div className="text-white scale-90 origin-right">
              <Options />
            </div>
          </div>
          <div className="hidden sm:block h-5 w-px bg-white/20"></div>{" "}
          <div className="relative" ref={menuRef}>
            <Button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              variant="ghost"
              className={`
                h-auto py-1 px-2 rounded-full border transition-all duration-300 outline-none
                ${
                  isMenuOpen
                    ? "bg-white/10 border-white/50 ring-1 ring-white/20 text-white"
                    : "border-transparent hover:bg-white/10 text-white"
                }
              `}
            >
              <div className="flex items-center gap-2 text-left">
                {candidateData?.image && !imageError ? (
                  <Image
                    src={candidateData.image}
                    alt="Profile"
                    width={28}
                    height={28}
                    className="rounded-full object-cover shadow-sm shrink-0"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-white text-pikRed flex items-center justify-center shadow-sm shrink-0 font-bold text-xs">
                    {session?.user?.name?.[0] || user?.name?.[0] || (
                      <FiUser size={14} />
                    )}
                  </div>
                )}
                <div className="hidden md:flex flex-col items-start">
                  <span className="text-xs font-bold leading-tight max-w-30 truncate">
                    {session?.user?.name ||
                      user?.displayName ||
                      user?.name ||
                      "Kullanıcı"}
                  </span>
                </div>
                <FiChevronDown
                  size={14}
                  className={`transition-transform duration-300 hidden md:block opacity-80 ${
                    isMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </div>
            </Button>

            <div
              className={`absolute right-0 mt-2 w-48 origin-top-right rounded-xl bg-white dark:bg-pikDark shadow-lg border border-gray-100 dark:border-white/5 transition-all duration-200 z-50 text-gray-800 dark:text-white ${
                isMenuOpen
                  ? "opacity-100 scale-100 translate-y-0 visible"
                  : "opacity-0 scale-95 -translate-y-2 invisible"
              }`}
            >
              <div className="md:hidden p-1 border-b border-gray-100 dark:border-white/5">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 w-full px-3 py-2 text-xs rounded-lg
                        ${
                          isActive(item.href)
                            ? "bg-pikRed/10 text-pikRed font-bold"
                            : "hover:bg-gray-50 dark:hover:bg-white/5"
                        }
                    `}
                  >
                    <item.icon size={14} /> {item.label}
                  </Link>
                ))}
              </div>

              <div className="p-1">
                <Button
                  onClick={handleLogout}
                  variant="ghost"
                  size="sm"
                  icon={FiLogOut}
                  className="w-full justify-start text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 font-medium text-xs px-3 py-2 rounded-lg"
                >
                  Çıkış Yap
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default LoginHomeHeader;
