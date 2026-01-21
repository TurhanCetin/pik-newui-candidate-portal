import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import HomeLayout from "@/layouts/HomeLayout";
import api from "@/lib/axios";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ResumeTab from "@/components/profile/ResumeTab";
import {
  ApplicationsTab,
  DocumentsTab,
  InterviewsTab,
} from "@/components/profile/ActivityTab";

const MyPages = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const { settings } = useSelector((state) => state.portal);

  // Tab state
  const [activeTab, setActiveTab] = useState(0);

  // --- ANA DATA STATES ---
  const [candidate, setCandidate] = useState(null);
  const [formFields, setFormFields] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- TAB STATES (Applications, Interviews, Documents) ---
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [documents, setDocuments] = useState([]);

  // --- YENİ EKLENEN LOOKUP STATES (Dropdown ve Listeler) ---
  const [provinceList, setProvinceList] = useState([]); // Common/GetProvinceList
  const [cvList, setCvList] = useState([]); // Advert/GetCandidateCV
  const [languageList, setLanguageList] = useState([]); // Advert/GetLanguage
  const [firmList, setFirmList] = useState([]); // Advert/GetFirm
  const [sourceList, setSourceList] = useState([]); // Advert/ResourcesGetList
  const [universitySections, setUniversitySections] = useState([]); // organization/GetUniverstySectionList

  // --- 1. ANA VERİ VE FORM ALANLARI ---
  useEffect(() => {
    if (!session?.user?.id || !settings?.customerId) return;

    const fetchCandidateData = async () => {
      setLoading(true);
      try {
        // Aday Temel Bilgileri
        const candidateRes = await api.get(
          "/organization/GetCandidateByIdDto",
          {
            params: { userId: session.user.id },
          },
        );
        setCandidate(candidateRes.data);

        // Form Alanları (Hangi alanlar gösterilecek)
        try {
          const fieldsRes = await api.get("/Advert/FormFields", {
            params: { customerId: settings.customerId },
          });
          if (fieldsRes.data?.length > 0) {
            setFormFields(fieldsRes.data);
          } else {
            // Fallback (Boş gelirse varsayılanlar)
            setFormFields([
              { fieldId: 1 },
              { fieldId: 2 },
              { fieldId: 3 },
              { fieldId: 4 },
              { fieldId: 5 },
              { fieldId: 6 },
              { fieldId: 7 },
              { fieldId: 31 },
              { fieldId: 30 },
              { fieldId: 10 },
              { fieldId: 17 },
              { fieldId: 22 },
              { fieldId: 18 },
              { fieldId: 26 },
              { fieldId: 25 },
              { fieldId: 24 },
              { fieldId: 11 },
              { fieldId: 14 },
              { fieldId: 15 },
              { fieldId: 16 },
              { fieldId: 12 },
              { fieldId: 29 },
              { fieldId: 13 },
            ]);
          }
        } catch (fieldsError) {
          console.error("FormFields error", fieldsError);
        }
      } catch (error) {
        console.error("Candidate fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCandidateData();
  }, [session?.user?.id, settings?.customerId]);

  // --- 2. TABLARA GÖRE VERİ ÇEKME ---
  useEffect(() => {
    if (!session?.user?.id || !settings?.customerId) return;

    const fetchTabData = async () => {
      // TAB 0: ÖZGEÇMİŞ (Ekstra Lookuplar burada çekiliyor)
      if (activeTab === 0) {
        try {
          // 1. Şehir Listesi
          if (provinceList.length === 0) {
            const resProv = await api.get("/Common/GetProvinceList");
            setProvinceList(resProv.data);
          }

          // 2. Adayın Yüklediği CV'ler (Advert/GetCandidateCV)
          if (cvList.length === 0) {
            const resCv = await api.get("/Advert/GetCandidateCV", {
              params: {
                userId: session.user.id,
                customerId: settings.customerId,
              },
            });
            setCvList(resCv.data);
          }

          // 3. Yabancı Diller (Advert/GetLanguage)
          if (languageList.length === 0) {
            const resLang = await api.get("/Advert/GetLanguage");
            setLanguageList(resLang.data);
          }

          // 4. Firmalar (Advert/GetFirm)
          if (firmList.length === 0) {
            const resFirm = await api.get("/Advert/GetFirm", {
              params: { customerId: settings.customerId },
            });
            setFirmList(resFirm.data);
          }

          // 5. Kaynaklar (Advert/ResourcesGetList)
          if (sourceList.length === 0) {
            const resSource = await api.get("/Advert/ResourcesGetList");
            setSourceList(resSource.data);
          }

          // 6. Üniversite Bölümleri (organization/GetUniverstySectionList)
          // Not: Bu liste çok büyük olabilir, ihtiyaç halinde çağrılması daha iyi olabilir ama isteğe göre ekliyoruz.
          if (universitySections.length === 0) {
            const resUni = await api.get(
              "/organization/GetUniverstySectionList",
            );
            setUniversitySections(resUni.data);
          }
        } catch (err) {
          console.error("Resume lookup fetch error:", err);
        }
      }
      // TAB 1: BAŞVURULAR
      else if (activeTab === 1 && applications.length === 0) {
        const res = await api.get("/Advert/GetUserIdAdvert", {
          params: { userId: session.user.id, customerId: settings.customerId },
        });
        setApplications(res.data);
      }
      // TAB 2: MÜLAKATLAR
      else if (activeTab === 2 && interviews.length === 0) {
        const res = await api.get("/organization/GetWasHiredCandidate", {
          params: { userId: session.user.id, customerId: settings.customerId },
        });
        setInterviews(res.data);
      }
      // TAB 3: EVRAKLAR
      else if (activeTab === 3 && documents.length === 0) {
        const res = await api.get("/Organization/GetCandidateDocumentFiles", {
          params: { candidateId: candidate?.id },
        });
        setDocuments(res.data);
      }
    };

    fetchTabData();
  }, [activeTab, session?.user?.id, settings?.customerId, candidate?.id]);

  if (loading) {
    return (
      <HomeLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mb-4"></div>
          <p className="text-gray-500">Bilgileriniz yükleniyor...</p>
        </div>
      </HomeLayout>
    );
  }

  return (
    <HomeLayout>
      <div className="h-[calc(100vh-80px)] flex flex-col overflow-hidden">
        <div className="w-full max-w-[1600px] mx-auto px-6 pt-24 h-full flex flex-col">
          {/* Header (Sabit) */}
          <div className="flex-none mb-6">
            <ProfileHeader
              candidate={candidate}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
            />
          </div>

          {/* İçerik (Scroll) */}
          <div className="flex-1 overflow-y-auto custom-scrollbar bg-white dark:bg-[#1E1E2D] rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 mb-8">
            {activeTab === 0 && (
              <ResumeTab
                candidate={candidate}
                formFields={formFields}
                cvList={cvList} // CV Listesini ResumeTab'a gönderiyoruz
              />
            )}
            {activeTab === 1 && <ApplicationsTab applications={applications} />}
            {activeTab === 2 && <InterviewsTab interviews={interviews} />}
            {activeTab === 3 && <DocumentsTab documents={documents} />}
          </div>
        </div>
      </div>
    </HomeLayout>
  );
};

export async function getServerSideProps(context) {
  const { getSession } = await import("next-auth/react");
  const session = await getSession(context);

  if (!session) {
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
}

export default MyPages;
