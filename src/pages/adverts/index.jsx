import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useSelector } from "react-redux";
import { FiCalendar, FiMapPin } from "react-icons/fi";
import HomeLayout from "@/layouts/HomeLayout";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import api from "@/lib/axios";

const Adverts = () => {
  const { data: session } = useSession();
  const { settings } = useSelector((state) => state.portal);
  const reduxAdverts = useSelector((state) => state.portal.adverts);

  const [advertGroups, setAdvertGroups] = useState([]);
  const [locations, setLocations] = useState([]);
  const [adverts, setAdverts] = useState(null);

  const [selectedGroup, setSelectedGroup] = useState(0);
  const [selectedLocation, setSelectedLocation] = useState(0);

  const [loading, setLoading] = useState(false);
  const [cvComplete, setCvComplete] = useState(false); // CV kontrolü

  useEffect(() => {
    const fetchLocations = async () => {
      if (!settings?.customerId) return;
      try {
        const response = await api.get(
          `/organization/GetLocation2?customerId=${settings.customerId}`,
        );
        setLocations(response.data);
      } catch (error) {
        console.error("Lokasyon hatası:", error);
      }
    };
    fetchLocations();
  }, [settings?.customerId]);

  useEffect(() => {
    const fetchAdvertGroups = async () => {
      if (!settings?.customerId) return;
      try {
        const response = await api.get(
          `organization/GetAdvertGroup?customerId=${settings.customerId}`,
        );
        setAdvertGroups(response.data);
      } catch (error) {
        console.error("Grup hatası:", error);
      }
    };
    fetchAdvertGroups();
  }, [settings?.customerId]);

  useEffect(() => {
    if (!settings?.customerId) return;
    const fetchAdverts = async () => {
      setLoading(true);
      try {
        // Login olmayan kullanıcılar için GetAdvertPagedData, login olanlar için GetAdvertPagedDataUser
        const endpoint = session
          ? "/Advert/GetAdvertPagedDataUser"
          : "/Advert/GetAdvertPagedData";

        const params = session
          ? {
              pageIndex: 0,
              pageSize: 100,
              search: "",
              orderType: 1,
              order: undefined,
              customerId: settings.customerId,
              userId: session.user.id,
              advertGroupId: selectedGroup,
              locationId: selectedLocation,
            }
          : {
              pageNumber: 0,
              pageSize: 100,
              customerId: settings.customerId,
            };

        const response = await api.get(endpoint, { params });
        setAdverts(response.data);
      } catch (error) {
        console.error("İlan hatası:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAdverts();
  }, [
    settings?.customerId,
    session?.user?.id,
    selectedGroup,
    selectedLocation,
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
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  };

  if (!settings) return null;
  const advertList = adverts?.data || [];

  return (
    <HomeLayout>
      {/* ANA KONTEYNER AYARLARI:
          1. h-[calc(100vh-80px)]: Ekran boyu kadar yükseklik (Header payı düşüldü).
          2. flex flex-col: İçerikleri alt alta dizer.
          3. overflow-hidden: Sayfanın genel scrollunu kapatır.
      */}
      <main className="max-w-[1440px] mx-auto w-full h-[calc(100vh-80px)] px-4 lg:px-6 pt-32 pb-6 flex flex-col overflow-hidden">
        {/* --- ÜST KISIM (SABİT - Scroll Olmaz) --- */}
        <div className="flex-none mb-6">
          {/* Başlık */}
          <div className="mb-6">
            <h1 className="text-3xl font-extrabold text-white mb-2 drop-shadow-md">
              Açık Pozisyonlar
            </h1>
            <p className="text-white/90 text-lg font-medium drop-shadow-sm">
              Tüm açık pozisyonlarımızı görüntüleyin ve başvurun
            </p>
          </div>

          {/* Filtreler */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-white drop-shadow-sm">
                İlan Grubu Seçiniz
              </label>
              <Select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(Number(e.target.value))}
                options={[
                  { value: 0, label: "Tümü" },
                  ...advertGroups.map((group) => ({
                    value: group.id || group.advertGroupId,
                    label: group.name || group.advertGroupName,
                  })),
                ]}
                valueKey="value"
                labelKey="label"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-bold text-white drop-shadow-sm">
                Lokasyon Seçiniz
              </label>
              <Select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(Number(e.target.value))}
                options={[
                  { value: 0, label: "Tümü" },
                  ...locations.map((location) => ({
                    value: location.id || location.locationId,
                    label: location.name || location.locationName,
                  })),
                ]}
                valueKey="value"
                labelKey="label"
              />
            </div>
          </div>
        </div>

        {/* --- ALT KISIM (DİNAMİK - Kart Ekranın Kalanını Kaplar) --- */}
        {/* flex-1: Kalan tüm boşluğu kaplar.
               min-h-0: Flex yapısı içinde scrollun çalışması için kritik (taşmayı engeller).
               flex flex-col: Kartın içini de dikey dizeriz (Header sabit, liste scroll).
            */}
        <div className="flex-1 min-h-0 bg-white dark:bg-[#1E1E2D] rounded-3xl shadow-xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden">
          {/* Kart Başlığı (Sabit) */}
          <div className="flex-none p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                İlanlar
              </h2>
              <span className="bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400 text-sm font-bold px-3 py-1.5 rounded-full">
                {advertList.length} İlan
              </span>
            </div>
          </div>

          {/* Liste Alanı (SCROLL BURADA) */}
          {/* flex-1: Kartın kalan kısmını kaplar.
                    overflow-y-auto: Sadece bu alan scroll olur.
                */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                // Loading Skeleton
                Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="p-6 animate-pulse flex items-center justify-between"
                  >
                    <div className="flex-1">
                      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-2/3 mb-3"></div>
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                    </div>
                    <div className="h-10 w-24 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                  </div>
                ))
              ) : advertList.length > 0 ? (
                advertList.map((advert, index) => (
                  <div
                    key={advert.advertId}
                    className="p-6 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group"
                  >
                    <div className="flex items-center justify-between gap-6">
                      {/* Sol Taraf */}
                      <div className="flex items-start gap-4 flex-1 min-w-0">
                        <div className="shrink-0 w-10 h-10 bg-green-50 dark:bg-green-900/20 rounded-xl flex items-center justify-center">
                          <span className="text-green-600 dark:text-green-400 font-bold text-sm">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors mb-2 line-clamp-2">
                            {advert.advertTitle || advert.positionName}
                          </h3>

                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                            <div className="flex items-center gap-1.5">
                              <FiCalendar size={14} />
                              <span className="font-medium">
                                {formatDate(
                                  advert.lastDate || advert.releaseDate,
                                )}
                              </span>
                            </div>

                            {(advert.locationName || advert.LocationName) && (
                              <div className="flex items-center gap-1.5">
                                <FiMapPin size={14} />
                                <span className="font-medium">
                                  {advert.locationName || advert.LocationName}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Sağ Taraf */}
                      <div className="flex items-center gap-3 shrink-0">
                        <Button
                          href={`/adverts/${advert.advertId}`}
                          variant="ghost"
                          className="text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-600 dark:hover:text-white text-sm h-10 px-4 transition-colors"
                        >
                          İncele
                        </Button>
                        {session && cvComplete && (
                          <Button
                            href={`/adverts/${advert.advertId}/apply`}
                            variant="primary"
                            className="bg-green-500 hover:bg-green-600 text-white text-sm h-10 px-4 transition-colors shadow-md shadow-green-500/20"
                          >
                            Başvur
                          </Button>
                        )}
                        {session && !cvComplete && (
                          <Button
                            href="/mypages"
                            variant="primary"
                            className="bg-orange-500 hover:bg-orange-600 text-white text-sm h-10 px-4 transition-colors shadow-md shadow-orange-500/20"
                            title="CV bilgileriniz eksik"
                          >
                            CV Düzenle
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-20 text-center">
                  <div className="inline-block p-6 bg-gray-50 dark:bg-white/5 rounded-full mb-4">
                    <FiMapPin size={32} className="text-gray-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                    İlan Bulunamadı
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Seçtiğiniz filtrelere uygun ilan bulunmamaktadır.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </HomeLayout>
  );
};

export default Adverts;
