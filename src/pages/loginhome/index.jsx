import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import { useSelector } from "react-redux";
import {
  FiCalendar,
  FiBriefcase,
  FiX,
  FiMapPin,
  FiPhone,
  FiMail,
} from "react-icons/fi";

import LoginHomeLayout from "@/layouts/LoginHomeLayout";
import api from "@/lib/axios";

const LoginHome = () => {
  const { data: session } = useSession();
  const { settings } = useSelector((state) => state.portal);

  const [candidateData, setCandidateData] = useState(null);
  const [adverts, setAdverts] = useState([]);
  const [loadingAdverts, setLoadingAdverts] = useState(true);
  const [isContactDrawerOpen, setIsContactDrawerOpen] = useState(false);

  useEffect(() => {
    const fetchCandidateData = async () => {
      if (!session?.user?.id) return;
      try {
        const response = await api.get("/organization/GetCandidateById", {
          params: { userId: session.user.id },
        });
        setCandidateData(response.data);
      } catch (error) {
        console.error("Aday bilgileri alınamadı:", error);
      }
    };
    fetchCandidateData();
  }, [session]);

  useEffect(() => {
    const fetchAdverts = async () => {
      if (!session?.user?.id) return;
      try {
        const response = await api.get("/Advert/GetAdvertPagedDataUser", {
          params: {
            pageIndex: 0,
            pageSize: 6,
            search: "",
            orderType: 1,
            customerId: session.user.customerId || 8,
            userId: session.user.id,
            advertGroupId: 0,
            locationId: 0,
          },
        });

        const rawData = response.data;
        const dataList = Array.isArray(rawData)
          ? rawData
          : rawData?.data || rawData?.items || [];
        setAdverts(dataList);
      } catch (error) {
        console.error("İlanlar alınamadı:", error);
      } finally {
        setLoadingAdverts(false);
      }
    };
    fetchAdverts();
  }, [session]);

  const formatShortDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "numeric",
      year: "numeric",
    });
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      setIsContactDrawerOpen(false);
    }
  };

  if (!settings) return null;

  return (
    <LoginHomeLayout title="Ana Sayfa">
      {/* --- ARKA PLAN GÖRSELİ --- */}
      {settings?.portalInsidePage && (
        <div className="absolute top-0 left-0 w-full h-150 z-0 pointer-events-none overflow-hidden">
          <Image
            src={settings.portalInsidePage}
            alt="Background"
            fill
            className="object-cover object-top"
            priority
          />
          <div className="absolute inset-0 bg-linear-to-b from-transparent to-gray-50/10 dark:to-pikDarkAlt/10"></div>
        </div>
      )}

      {/* --- ANA İÇERİK --- */}
      <div className="relative z-10 flex flex-col pt-28 pb-10">
        {/* GENİŞLİK VE BOŞLUK DÜZENLEMESİ (Rossmann Tarzı) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full max-w-350 mx-auto px-4 sm:px-6 lg:px-8">
          {/* --- SOL KOLON --- */}
          <div className="lg:col-span-2 space-y-6">
            {/* WELCOME CARD */}
            <div className="relative overflow-hidden rounded-2xl shadow-lg group h-65 flex flex-col justify-center transition-all hover:shadow-xl bg-white dark:bg-pikGrayDark border border-gray-200 dark:border-white/5">
              <div className="absolute inset-0 z-0">
                {settings.portalImageWelcome ? (
                  <Image
                    src={settings.portalImageWelcome}
                    alt="Portal Welcome"
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105 opacity-90 dark:opacity-80"
                    priority
                  />
                ) : (
                  <div className="w-full h-full bg-linear-to-r from-gray-100 to-gray-50 dark:from-pikGrayDark dark:to-pikDarkAlt"></div>
                )}
                <div className="absolute inset-0 bg-black/5 dark:bg-black/20"></div>
              </div>

              <div className="relative z-10 p-8 w-full max-w-3xl">
                <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3 leading-tight drop-shadow-sm">
                  {settings.welcomePortal || "Portalımıza Hoş Geldiniz"}
                </h1>
                <p className="text-lg font-medium text-gray-700 dark:text-gray-200 mb-4 flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse ring-2 ring-white/30 dark:ring-white/10"></span>
                  {candidateData?.displayName || session?.user?.name
                    ? candidateData?.displayName || session?.user?.name
                    : "Sayın Adayımız"}
                </p>
                {settings.entryDescription && (
                  <div className="text-base font-medium text-gray-800 dark:text-white/90 line-clamp-2 max-w-2xl">
                    {settings.entryDescription}
                  </div>
                )}
              </div>
            </div>

            {(settings.portalPromotion || settings.companyIntroduction) && (
              <div className="relative overflow-hidden rounded-2xl shadow-lg h-65 flex items-center transition-all hover:shadow-xl bg-white dark:bg-pikGrayDark border border-gray-200 dark:border-white/5">
                <div className="absolute inset-0 z-0">
                  {settings.portalPromotion ? (
                    <Image
                      src={settings.portalPromotion}
                      alt="Promotion"
                      fill
                      className="object-cover opacity-100"
                    />
                  ) : // Görsel yoksa, arka plan rengi devreye girer (bg-white dark:bg-pikGrayDark)
                  null}
                  {/* Metinlerin okunurluğu için görsel varsa bir katman ekleyelim */}
                  {settings.portalPromotion && (
                    <div className="absolute inset-0 bg-black/10 dark:bg-black/30"></div>
                  )}
                </div>

                <div className="relative z-10 p-8 w-full text-gray-900 dark:text-white">
                  <h2 className="text-3xl font-bold mb-4 border-l-4 border-gray-800 dark:border-white pl-4 drop-shadow-sm">
                    Büyük Tanıtım
                  </h2>
                  {settings.companyIntroduction && (
                    <div
                      className="text-base font-medium text-gray-800 dark:text-white/95 line-clamp-4 max-w-2xl leading-relaxed drop-shadow-sm"
                      dangerouslySetInnerHTML={{
                        __html: settings.companyIntroduction,
                      }}
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* --- SAĞ KOLON (Açık Pozisyonlar) --- */}
          <div className="lg:col-span-1">
            <div
              id="open-positions"
              className="bg-white dark:bg-pikGrayDark rounded-2xl shadow-xl h-full min-h-135 flex flex-col transition-all hover:shadow-2xl border border-gray-200 dark:border-white/5"
            >
              {/* Başlık kısmı daha sadeleştirildi */}
              <div className="p-6 border-b border-gray-200 dark:border-white/10">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                  <FiBriefcase className="text-[#50CD89] text-2xl" />
                  Açık Pozisyonlar
                </h3>
              </div>

              <div className="p-6 flex-1 overflow-y-auto custom-scrollbar">
                {loadingAdverts ? (
                  [1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse mb-6">
                      <div className="h-5 bg-gray-200 dark:bg-white/10 rounded w-1/3 mb-2"></div>
                      <div className="h-4 bg-gray-200 dark:bg-white/10 rounded w-1/4"></div>
                    </div>
                  ))
                ) : adverts && adverts.length > 0 ? (
                  <div className="space-y-4">
                    {adverts.map((advert) => (
                      <Link
                        key={advert.advertId}
                        href={`/adverts/${advert.slug || advert.advertId}`}
                        className="block"
                      >
                        <div className="flex items-center justify-between group cursor-pointer p-4 rounded-xl bg-gray-50 dark:bg-white/5 hover:bg-gray-100 dark:hover:bg-white/10 transition-all border border-gray-200 dark:border-white/5 hover:border-[#50CD89]/30 shadow-sm">
                          <div className="flex items-start gap-5 pl-0">
                            <div className="w-1.5 h-12 bg-[#50CD89] rounded-full shrink-0 group-hover:scale-y-110 transition-all shadow-[0_0_8px_#50CD89/40]"></div>
                            <div>
                              <h4 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-[#50CD89] transition-colors line-clamp-2">
                                {advert.advertTitle || advert.positionName}
                              </h4>
                              <span className="text-sm text-gray-500 dark:text-gray-400 mt-1.5 flex items-center gap-1.5 font-medium">
                                <FiCalendar size={14} />
                                {formatShortDate(
                                  advert.lastDate || advert.releaseDate
                                )}
                              </span>
                            </div>
                          </div>
                          <span className="px-4 py-2 rounded-lg bg-[#E8FFF3] dark:bg-[#50CD89]/10 text-[#50CD89] text-sm font-bold group-hover:bg-[#50CD89] group-hover:text-white transition-all shadow-sm shrink-0 ml-4">
                            İncele
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-24 text-gray-400 dark:text-gray-500">
                    <FiBriefcase className="mx-auto text-5xl mb-4 opacity-30" />
                    <p className="text-base font-medium">
                      Şu an aktif ilan bulunmamaktadır.
                    </p>
                  </div>
                )}
              </div>

              {!loadingAdverts && adverts.length > 0 && (
                <div className="p-6 border-t border-gray-200 dark:border-white/10 text-right">
                  <Link href="/adverts">
                    <button className="bg-[#50CD89] hover:bg-[#47B579] text-white text-base font-bold py-3 px-8 rounded-xl transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5 hover:ring-2 hover:ring-[#50CD89]/30">
                      Tümünü Gör
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={() => setIsContactDrawerOpen(true)}
        className="fixed bottom-1/2 right-0 translate-y-1/2 bg-white dark:bg-pikDark text-gray-600 dark:text-white 
        py-8 px-4 rounded-l-2xl shadow-[0_5px_30px_rgba(0,0,0,0.15)] hover:bg-gray-50 dark:hover:bg-pikDarkAlt transition-all z-40 group flex flex-col items-center gap-3 border border-r-0 border-gray-200 dark:border-gray-700 hover:pr-5 active:scale-95"
        title="İletişim"
      >
        <span
          className="text-xs font-bold writing-mode-vertical tracking-widest text-gray-500 dark:text-gray-300"
          style={{ writingMode: "vertical-rl" }}
        >
          İLETİŞİM
        </span>
      </button>

      {/* --- DRAWER --- */}
      <div
        onClick={handleBackdropClick}
        className={`fixed inset-0 bg-black/40 z-999 transition-opacity duration-300 backdrop-blur-sm ${
          isContactDrawerOpen ? "opacity-100 visible" : "opacity-0 invisible"
        }`}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute top-0 right-0 h-full w-full max-w-100 bg-white dark:bg-pikDark shadow-2xl transition-transform duration-300 transform ${
            isContactDrawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/5">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FiPhone className="text-[#50CD89]" /> İletişim
            </h2>
            <button
              onClick={() => setIsContactDrawerOpen(false)}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 transition-colors"
            >
              <FiX size={24} />
            </button>
          </div>

          <div className="p-6 space-y-4 overflow-y-auto h-[calc(100%-80px)] bg-gray-50/30 dark:bg-black/20">
            {settings?.contactUs && (
              <div className="bg-white dark:bg-pikGrayDark rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-sm border border-gray-100 dark:border-white/5 hover:border-[#50CD89]/30 transition-colors group">
                <div className="p-4 bg-[#F1FAFF] dark:bg-[#50CD89]/10 rounded-full text-[#3E97FF] dark:text-[#50CD89] mb-3 group-hover:scale-110 transition-transform">
                  <FiPhone size={28} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  Bize Ulaşın
                </h3>
                <a
                  href={`tel:${settings.contactUs}`}
                  className="text-xl text-[#3E97FF] dark:text-[#50CD89] hover:underline font-bold"
                >
                  {settings.contactUs}
                </a>
              </div>
            )}

            {settings?.address && (
              <div className="bg-white dark:bg-pikGrayDark rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-sm border border-gray-100 dark:border-white/5 hover:border-[#50CD89]/30 transition-colors group">
                <div className="p-4 bg-orange-50 dark:bg-orange-500/10 rounded-full text-orange-500 mb-3 group-hover:scale-110 transition-transform">
                  <FiMapPin size={28} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  Adres
                </h3>
                <p className="text-gray-500 dark:text-gray-400 font-medium px-4">
                  {settings.address}
                </p>
              </div>
            )}

            {settings?.email && (
              <div className="bg-white dark:bg-pikGrayDark rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-sm border border-gray-100 dark:border-white/5 hover:border-[#50CD89]/30 transition-colors group">
                <div className="p-4 bg-purple-50 dark:bg-purple-500/10 rounded-full text-purple-500 mb-3 group-hover:scale-110 transition-transform">
                  <FiMail size={28} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  E-Posta
                </h3>
                <a
                  href={`mailto:${settings.email}`}
                  className="text-gray-500 dark:text-gray-400 hover:text-[#3E97FF] font-medium text-lg"
                >
                  {settings.email}
                </a>
              </div>
            )}

            {!settings?.contactUs && !settings?.address && !settings?.email && (
              <div className="text-center text-gray-400 dark:text-gray-500 py-10">
                İletişim bilgisi bulunmamaktadır.
              </div>
            )}
          </div>
        </div>
      </div>
    </LoginHomeLayout>
  );
};

export default LoginHome;
