import { useSelector } from "react-redux";
import { getSession } from "next-auth/react";
import HomeLayout from "@/layouts/HomeLayout";
import Button from "@/components/ui/Button";

const Home = () => {
  const { settings } = useSelector((state) => state.portal);
  const reduxAdverts = useSelector((state) => state.portal.adverts);

  if (!settings) return null;

  // Login olmayan kullanıcılar için Redux'taki adverts kullanılıyor
  const adverts = reduxAdverts || { data: [], totalElements: 0 };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("tr-TR").format(date);
  };

  if (!settings) return null;

  return (
    <HomeLayout>
      <main className="max-w-360 mx-auto pt-40 px-4 lg:px-6 pb-20">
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
                  Portalımıza Hoş Geldiniz
                </h1>
                <p className="text-pikBlue text-lg font-semibold mt-3 uppercase tracking-widest">
                  {settings.entryDescription}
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
                  {adverts.totalElements} İlan
                </span>
              </div>

              <div className="space-y-3">
                {loading ? (
                  // Loading skeleton
                  [...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 min-h-18 h-18 bg-pikLightAlt dark:bg-pikDark rounded-xl animate-pulse"
                    >
                      <div className="flex-1 pr-3">
                        <div className="h-4 bg-gray-300 dark:bg-gray-600 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded w-1/4"></div>
                      </div>
                      <div className="h-7 w-16 bg-gray-300 dark:bg-gray-600 rounded"></div>
                    </div>
                  ))
                ) : adverts.data?.length > 0 ? (
                  adverts.data.slice(0, 4).map((item) => (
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
                  ))
                ) : (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-8 text-sm">
                    Henüz ilan bulunmamaktadır.
                  </p>
                )}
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
    </HomeLayout>
  );
};

export async function getServerSideProps(context) {
  const session = await getSession(context);

  // If user is logged in, redirect to loginhome
  if (session) {
    return {
      redirect: {
        destination: "/loginhome",
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
}

export default Home;
