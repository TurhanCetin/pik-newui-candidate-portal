import { useState, useEffect } from "react";
import { useSession, getSession } from "next-auth/react";
import { useSelector } from "react-redux";
import { FiPhone, FiMapPin, FiMail, FiX } from "react-icons/fi";
import HomeLayout from "@/layouts/HomeLayout";
import Button from "@/components/ui/Button";
import api from "@/lib/axios";

const LoginHome = () => {
  const { data: session } = useSession();
  const { settings } = useSelector((state) => state.portal);

  const [candidateData, setCandidateData] = useState(null);
  const [adverts, setAdverts] = useState(null);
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
      if (!session?.user?.customerId) return;
      try {
        const response = await api.get("/Advert/GetAdvertPagedData", {
          params: {
            pageIndex: 0,
            pageSize: 6,
            search: "",
            orderType: 1,
            order: undefined,
            customerId: session.user.customerId,
            advertGroupId: 0,
            locationId: 0,
          },
        });
        setAdverts(response.data);
      } catch (error) {
        console.error("İlanlar alınamadı:", error);
      }
    };
    fetchAdverts();
  }, [session?.user?.customerId]);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("tr-TR").format(date);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      setIsContactDrawerOpen(false);
    }
  };

  if (!settings) return null;

  return (
    <HomeLayout>
      {/* Background Image - portalInsidePage */}
      {settings?.portalInsidePage && (
        <div
          className="absolute top-0 left-0 w-full h-150 z-0 pointer-events-none overflow-hidden"
          style={{
            backgroundImage: `url(${settings.portalInsidePage})`,
            backgroundSize: "cover",
            backgroundPosition: "top center",
            backgroundRepeat: "no-repeat",
          }}
        >
          <div className="absolute inset-0 bg-linear-to-b from-transparent to-gray-50/10 dark:to-pikDarkAlt/10"></div>
        </div>
      )}

      <main className="max-w-360 mx-auto pt-40 px-4 lg:px-6 pb-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <div
              className="rounded-3xl relative overflow-hidden min-h-45 flex"
              style={{
                backgroundImage: `url(${settings.portalImageWelcome})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="flex-1 p-10 flex flex-col justify-center z-10">
                <h1 className="text-2xl font-extrabold text-pikGrayDark tracking-tight">
                  {settings.welcomePortal || "Portalımıza Hoş Geldiniz"}
                </h1>
                <p className="text-pikBlue text-lg font-semibold mt-3 uppercase tracking-widest">
                  {candidateData?.displayName ||
                    session?.user?.name ||
                    settings.entryDescription}
                </p>
              </div>
            </div>

            <div
              className="bg-pikLight dark:bg-pikDark rounded-3xl p-10 min-h-75 text-pikDark dark:text-pikLight shadow-xl relative overflow-hidden flex flex-col justify-center"
              style={{
                backgroundImage: settings.portalPromotion
                  ? `url(${settings.portalPromotion})`
                  : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundBlendMode: "overlay",
              }}
              dangerouslySetInnerHTML={{
                __html: settings.companyIntroduction,
              }}
            />
          </div>

          <div className="lg:col-span-4">
            <div className="bg-pikWhite dark:bg-pikDarkAlt rounded-3xl shadow-xl border border-pikBorder dark:border-pikGrayDarkAlt/20 p-8 sticky top-24">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-md font-bold text-pikGrayDark dark:text-pikWhite flex items-center gap-3">
                  <span className="w-1.5 h-8 bg-pikSuccess rounded-full" />
                  Açık Pozisyonlar
                </h3>
                <span className="bg-pikSuccess/10 text-pikSuccess text-md font-bold px-2.5 py-1 rounded-full">
                  {adverts?.totalElements || adverts?.data?.length || 0} İlan
                </span>
              </div>

              <div className="space-y-3">
                {!adverts
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-18 bg-pikLightAlt dark:bg-pikDark rounded-xl animate-pulse"
                      />
                    ))
                  : (adverts?.data || adverts)?.slice(0, 4).map((item) => (
                      <div
                        key={item.advertId}
                        className="group flex items-center justify-between p-3 min-h-18 h-18 bg-pikLightAlt dark:bg-pikDark rounded-xl border border-transparent hover:border-pikSuccess/30 transition-all overflow-hidden"
                      >
                        <div className="flex-1 pr-3 min-w-0 flex flex-col justify-center">
                          <p
                            className="font-bold text-xs lg:text-sm text-pikGrayDark dark:text-pikWhite group-hover:text-pikSuccess transition-colors leading-tight line-clamp-2"
                            title={item.advertTitle}
                          >
                            {item.advertTitle}
                          </p>
                          <p className="text-[10px] font-medium text-pikBody mt-1 uppercase">
                            {formatDate(item.insertDateTime)}
                          </p>
                        </div>

                        <Button
                          href={`/adverts/${item.advertId}`}
                          variant="ghost"
                          className="text-pikSuccess bg-pikSuccess/5 hover:bg-pikSuccess hover:text-pikWhite text-[10px] h-7 px-3 shrink-0"
                        >
                          İncele
                        </Button>
                      </div>
                    ))}
              </div>

              <Button
                href="/adverts"
                variant="primary"
                className="w-full mt-5 py-2 bg-pikSuccess hover:bg-pikSuccess/90 rounded-2xl font-bold"
              >
                Tümünü Gör
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Contact Button */}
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

      {/* Contact Drawer */}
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
              <FiPhone className="text-pikSuccess" /> İletişim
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
              <div className="bg-white dark:bg-pikGrayDark rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-sm border border-gray-100 dark:border-white/5 hover:border-pikSuccess/30 transition-colors group">
                <div className="p-4 bg-pikSuccess/10 rounded-full text-pikSuccess mb-3 group-hover:scale-110 transition-transform">
                  <FiPhone size={28} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  Bize Ulaşın
                </h3>
                <a
                  href={`tel:${settings.contactUs}`}
                  className="text-xl text-pikSuccess hover:underline font-bold"
                >
                  {settings.contactUs}
                </a>
              </div>
            )}

            {settings?.address && (
              <div className="bg-white dark:bg-pikGrayDark rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-sm border border-gray-100 dark:border-white/5 hover:border-pikSuccess/30 transition-colors group">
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
              <div className="bg-white dark:bg-pikGrayDark rounded-2xl p-8 flex flex-col items-center justify-center text-center shadow-sm border border-gray-100 dark:border-white/5 hover:border-pikSuccess/30 transition-colors group">
                <div className="p-4 bg-purple-50 dark:bg-purple-500/10 rounded-full text-purple-500 mb-3 group-hover:scale-110 transition-transform">
                  <FiMail size={28} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  E-Posta
                </h3>
                <a
                  href={`mailto:${settings.email}`}
                  className="text-gray-500 dark:text-gray-400 hover:text-pikSuccess font-medium text-lg"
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
    </HomeLayout>
  );
};

export async function getServerSideProps(context) {
  const session = await getSession(context);

  if (!session) {
    return {
      redirect: {
        destination: "/home",
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
}

export default LoginHome;
