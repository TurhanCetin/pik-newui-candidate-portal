import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useSession } from "next-auth/react";
import { useSelector } from "react-redux";
import Head from "next/head";
import { FiArrowLeft, FiMapPin, FiCalendar } from "react-icons/fi";

import HomeLayout from "@/layouts/HomeLayout";
import Button from "@/components/ui/Button";
import api from "@/lib/axios";

const AdvertDetail = () => {
  const router = useRouter();
  const { advertsId } = router.query;
  const { data: session } = useSession();
  const { settings } = useSelector((state) => state.portal);

  const [advert, setAdvert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cvComplete, setCvComplete] = useState(false); // CV kontrolü için - default false

  useEffect(() => {
    if (!settings?.customerId) return;

    const fetchAdvertDetail = async () => {
      setLoading(true);
      try {
        // Login olmayan kullanıcılar için GetAdvertFind, login olanlar için GetAdvertFind2
        const endpoint = session
          ? "/Advert/GetAdvertFind2"
          : "/Advert/GetAdvertFind";

        const params = session
          ? {
              customerId: settings.customerId,
              id: advertsId,
              userId: session.user.id,
            }
          : {
              customerId: settings.customerId,
              id: advertsId,
            };

        const response = await api.get(endpoint, { params });

        const data = Array.isArray(response.data)
          ? response.data[0]
          : response.data;
        setAdvert(data);
      } catch (error) {
        console.error("İlan detayı alınamadı:", error);
      } finally {
        setLoading(false);
      }
    };

    if (advertsId) {
      fetchAdvertDetail();
    }
  }, [
    router.isReady,
    settings?.customerId,
    session?.user?.id,
    advertsId,
    session,
  ]);

  // CV kontrolü - Sadece login olan kullanıcılar için
  useEffect(() => {
    if (!session?.user?.id || !settings?.customerId) return;

    const checkCvComplete = async () => {
      try {
        const response = await api.get("/Advert/CandidateControlRequired", {
          params: {
            candidateId: session.user.id,
            customerId: settings.customerId,
          },
        });
        console.log(
          "CV Kontrol Response:",
          response.data,
          typeof response.data,
        );
        setCvComplete(response.data === true);
      } catch (error) {
        console.error("CV kontrolü yapılamadı:", error);
        setCvComplete(false);
      }
    };

    checkCvComplete();
  }, [session?.user?.id, settings?.customerId]);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (!settings) return null;

  return (
    <HomeLayout>
      <Head>
        <title>
          {advert ? `${advert.advertTitle} | Kariyer` : "İlan Detayı"}
        </title>
      </Head>

      {/* Ana Container - index.jsx ile aynı split scroll yapısı */}
      <main className="max-w-[1440px] mx-auto w-full h-[calc(100vh-80px)] px-4 lg:px-6 pt-32 pb-6 flex flex-col overflow-hidden">
        {loading ? (
          // Loading Skeleton
          <div className="bg-white dark:bg-[#1E1E2D] rounded-3xl shadow-xl h-full animate-pulse border border-gray-200 dark:border-gray-700 flex flex-col">
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-t-3xl shrink-0"></div>
            <div className="flex-1 p-8 space-y-4">
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
            </div>
          </div>
        ) : !advert ? (
          // İlan Bulunamadı
          <div className="bg-white dark:bg-[#1E1E2D] rounded-3xl shadow-xl p-20 text-center border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              İlan Bulunamadı
            </h2>
            <Button
              href="/adverts"
              variant="primary"
              className="bg-green-500 hover:bg-green-600"
            >
              İlan Listesine Dön
            </Button>
          </div>
        ) : (
          // İlan Detayı Kartı - Split Scroll Yapısı
          <div className="flex-1 min-h-0 bg-white dark:bg-[#1E1E2D] rounded-3xl shadow-xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
            {/* Banner - Sabit (Scroll olmaz) */}
            <div className="shrink-0 relative h-64 w-full">
              <div
                className="absolute inset-0 bg-linear-to-r from-gray-800 to-gray-600"
                style={{
                  backgroundImage: settings.portalImageWelcome
                    ? `url(${settings.portalImageWelcome})`
                    : undefined,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
              >
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent"></div>
              </div>

              {/* Banner İçeriği */}
              <div className="absolute bottom-0 left-0 right-0 p-8">
                <button
                  onClick={() => router.back()}
                  className="flex items-center gap-2 text-white/90 hover:text-white transition-colors text-sm font-semibold mb-4"
                >
                  <FiArrowLeft size={18} />
                  İlanlara Dön
                </button>

                <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight drop-shadow-lg">
                  {advert.advertTitle}
                </h1>

                <div className="flex flex-wrap items-center gap-3 mt-4">
                  {advert.advertCityName && (
                    <span className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-lg text-white text-sm font-semibold border border-white/20">
                      <FiMapPin size={14} />
                      {advert.advertCityName}
                    </span>
                  )}
                  <span className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-lg text-white text-sm font-semibold border border-white/20">
                    <FiCalendar size={14} />
                    {formatDate(advert.releaseDate || advert.insertDateTime)}
                  </span>
                </div>
              </div>
            </div>

            {/* İçerik Alanı - Scroll Edilebilir */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <div className="p-8 md:p-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Sol Taraf - İlan İçeriği */}
                  <div className="lg:col-span-2 space-y-8">
                    {/* İlan İçeriği */}
                    {advert.advertText && (
                      <div className="space-y-3">
                        <div
                          className="html-content text-gray-700 leading-relaxed text-lg"
                          dangerouslySetInnerHTML={{
                            __html: advert.advertText,
                          }}
                        />
                      </div>
                    )}

                    {/* Ek Bilgiler */}
                    <div className="bg-gray-50 dark:bg-white/5 rounded-2xl p-6 space-y-3 border border-gray-100 dark:border-white/5">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 border-b border-gray-200 dark:border-white/10 pb-2">
                        İlan Bilgileri
                      </h3>

                      <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                        <span className="font-semibold min-w-[140px]">
                          İlan Tarihi:
                        </span>
                        <span>
                          {formatDate(
                            advert.releaseDate || advert.insertDateTime,
                          )}
                        </span>
                      </div>

                      {advert.lastDate && (
                        <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                          <span className="font-semibold min-w-[140px]">
                            Son Başvuru:
                          </span>
                          <span className="text-red-600 dark:text-red-400 font-semibold">
                            {formatDate(advert.lastDate)}
                          </span>
                        </div>
                      )}

                      {advert.workingType > 0 && (
                        <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                          <span className="font-semibold min-w-[140px]">
                            Çalışma Türü:
                          </span>
                          <span>
                            {advert.workingType === 1
                              ? "Tam Zamanlı"
                              : advert.workingType === 2
                                ? "Yarı Zamanlı"
                                : advert.workingType === 3
                                  ? "Stajyer"
                                  : ""}
                          </span>
                        </div>
                      )}

                      {advert.wantedPerson > 0 && !advert.isCandidate && (
                        <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                          <span className="font-semibold min-w-[140px]">
                            Aranan Kişi:
                          </span>
                          <span className="font-semibold text-green-600 dark:text-green-400">
                            {advert.wantedPerson} Kişi
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Sağ Taraf - Başvuru Kartı */}
                  <div className="lg:col-span-1">
                    <div className="bg-green-50 dark:bg-green-900/10 rounded-2xl p-6 border border-green-200 dark:border-green-800/30 sticky top-8">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        İlgini çekti mi?
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm">
                        Bu pozisyon sana uygunsa hemen başvurunu yap.
                      </p>

                      {!session ? (
                        // Login olmayan kullanıcılar için
                        <>
                          <Button
                            href="/login"
                            variant="primary"
                            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl text-base font-bold shadow-lg shadow-blue-500/20 transition-all"
                          >
                            Giriş Yap
                          </Button>

                          <p className="text-xs text-center text-gray-500 mt-4">
                            Başvuru yapabilmek için giriş yapmalısınız.
                          </p>
                        </>
                      ) : !cvComplete ? (
                        // Login olan ama CV'si eksik kullanıcılar için
                        <>
                          <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800/30 rounded-xl p-4 mb-4">
                            <p className="text-orange-800 dark:text-orange-400 font-semibold text-sm text-center">
                              ⚠️ CV bilgileriniz eksik!
                            </p>
                            <p className="text-orange-700 dark:text-orange-500 text-xs text-center mt-1">
                              Başvuru yapabilmek için önce CV&apos;nizi
                              tamamlamalısınız.
                            </p>
                          </div>

                          <Button
                            href="/mypages"
                            variant="primary"
                            className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl text-base font-bold shadow-lg shadow-orange-500/20 transition-all"
                          >
                            CV&apos;mi Düzenle
                          </Button>
                        </>
                      ) : !advert.isAdvert ? (
                        // Login olan, CV'si tamam ve başvurmamış kullanıcılar için
                        <>
                          <Button
                            href={`/adverts/${advert.advertId || advertsId}/apply`}
                            variant="primary"
                            className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl text-base font-bold shadow-lg shadow-green-500/20 transition-all"
                          >
                            Hemen Başvur
                          </Button>

                          <p className="text-xs text-center text-gray-500 mt-4">
                            Başvuru süreci ortalama 2 dakika sürer.
                          </p>
                        </>
                      ) : (
                        // Login olan ve daha önce başvurmuş kullanıcılar için
                        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800/30 rounded-xl p-4 text-center">
                          <p className="text-yellow-800 dark:text-yellow-400 font-semibold">
                            Bu ilana zaten başvurdunuz
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </HomeLayout>
  );
};

export default AdvertDetail;
