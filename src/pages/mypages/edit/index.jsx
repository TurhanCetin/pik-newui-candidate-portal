import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useSelector } from "react-redux";
import { useRouter } from "next/router";
import HomeLayout from "@/layouts/HomeLayout";
import api from "@/lib/axios"; // Axios yolunun doğru olduğundan emin ol
import {
  FiSave,
  FiArrowLeft,
  FiPlus,
  FiTrash2,
  FiEdit2,
  FiCamera,
  FiUploadCloud,
  FiDownload,
} from "react-icons/fi";

import Image from "next/image";
import EducationModal from "@/components/profile/Modals/EducationModal";
import CourseModal from "@/components/profile/Modals/CourseModal";
import ComputerProgramModal from "@/components/profile/Modals/ComputerSience";
import ExperienceModal from "@/components/profile/Modals/ExperienceModal";
import LanguageModal from "@/components/profile/Modals/LanguageModal";
import ReferenceModal from "@/components/profile/Modals/ReferenceModal";

// --- SKELETON LOADER ---
const EditSkeleton = () => {
  return (
    <div className="w-full h-full flex flex-col animate-pulse relative">
      <div className="h-48 w-full bg-gray-300 dark:bg-gray-800"></div>
      <div className="container mx-auto px-4 -mt-20 z-10 pb-10">
        <div className="bg-white dark:bg-[#1E1E2D] p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="col-span-1 h-16 bg-gray-200 dark:bg-gray-700 rounded-lg"
              ></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const EditResume = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const { settings } = useSelector((state) => state.portal);
  const cvFileInputRef = useRef(null);
  const hasLoadedData = useRef(false);

  // --- STATES ---
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [candidate, setCandidate] = useState({});
  const [formFields, setFormFields] = useState([]);

  // Modal Yönetimi
  const [activeModal, setActiveModal] = useState(null);
  // 'university', 'experience', 'language', 'education', 'course', 'reference', 'computer'
  const [editIndex, setEditIndex] = useState(null);

  // Maaş (Min-Max)
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");

  // Lookups (Ana sayfa dropdownları için)
  const [lookups, setLookups] = useState({
    provinces: [],
    districts: [],
    firms: [],
    sources: [],
  });

  // --- 1. VERİ ÇEKME ---
  useEffect(() => {
    if (!session?.user?.id || !settings?.customerId) return;

    const fetchData = async () => {
      // Sadece ilk yüklemede veri çek
      // Sekme değiştirme veya desktop değiştirme durumunda tekrar çekme
      if (hasLoadedData.current) {
        return;
      }

      setLoading(true);
      try {
        // A. Aday Bilgisi
        const resCandidate = await api.get(
          "/organization/GetCandidateByIdDto",
          {
            params: { userId: session.user.id },
          },
        );
        const data = resCandidate.data || {};
        setCandidate(data);

        // Maaş parçalama
        if (data.salaryExpectation) {
          const parts = data.salaryExpectation.split("-");
          if (parts.length > 0) setSalaryMin(parts[0]);
          if (parts.length > 1) setSalaryMax(parts[1]);
        }

        // B. Form Alanları
        const resFields = await api.get("/Advert/FormFields", {
          params: { customerId: settings.customerId },
        });
        setFormFields(resFields.data || []);

        // C. Lookups
        const [provRes, firmRes, sourceRes] = await Promise.all([
          api.get("/Common/GetProvinceList"),
          api.get("/Advert/GetFirm", {
            params: { customerId: settings.customerId },
          }),
          api.get("/Advert/ResourcesGetList"),
        ]);

        setLookups((prev) => ({
          ...prev,
          provinces: provRes.data,
          firms: firmRes.data,
          sources: sourceRes.data,
        }));

        if (data.provinceCode) {
          fetchDistricts(data.provinceCode);
        }

        // Veri yüklendi olarak işaretle
        hasLoadedData.current = true;
      } catch (error) {
        console.error("Veri yükleme hatası:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [session, settings]);

  // --- HELPER FUNCTIONS ---
  const fetchDistricts = async (provinceId) => {
    if (!provinceId || provinceId == "0") {
      setLookups((prev) => ({ ...prev, districts: [] }));
      return;
    }
    try {
      const res = await api.get(
        `/Common/GetDistrictList?provinceId=${provinceId}`,
      );
      setLookups((prev) => ({ ...prev, districts: res.data }));
    } catch (e) {
      console.error(e);
    }
  };

  const handleProvinceChange = (e) => {
    const val = e.target.value;
    setCandidate({ ...candidate, provinceCode: val, districtId: null });
    fetchDistricts(val);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setCandidate((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  useEffect(() => {
    if (!loading) {
      setCandidate((prev) => ({
        ...prev,
        salaryExpectation: `${salaryMin}-${salaryMax}`,
      }));
    }
  }, [salaryMin, salaryMax]);

  // --- MODAL ACTIONS ---
  const openAddModal = (modalName) => {
    setEditIndex(null);
    setActiveModal(modalName);
  };

  const openEditModal = (modalName, index) => {
    setEditIndex(index);
    setActiveModal(modalName);
  };

  const closeModal = () => {
    setActiveModal(null);
    setEditIndex(null);
  };

  const handleSaveSubItem = (arrayName, itemData) => {
    let updatedList = candidate[arrayName] ? [...candidate[arrayName]] : [];
    if (editIndex !== null) {
      updatedList[editIndex] = itemData; // Güncelle
    } else {
      updatedList.push(itemData); // Ekle
    }
    setCandidate({ ...candidate, [arrayName]: updatedList });
    closeModal();
  };

  const removeSubItem = (arrayName, index) => {
    if (!window.confirm("Silmek istediğinize emin misiniz?")) return;
    const updatedArray = candidate[arrayName].filter((_, i) => i !== index);
    setCandidate({ ...candidate, [arrayName]: updatedArray });
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) alert("Dosya yükleme API'si buraya bağlanacak.");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/Organization/UpdateCandidate", candidate);
      alert("Bilgileriniz başarıyla güncellendi!");
      router.push("/mypages");
    } catch (err) {
      console.error(err);
      alert("Kaydetme sırasında bir hata oluştu.");
    } finally {
      setSaving(false);
    }
  };

  // --- RENDER FIELD (TÜM INPUTLAR) ---
  const renderField = (field) => {
    const fid = field.fieldId;
    const required = field.required;

    // CSS Sınıfları
    const inputClass =
      "w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] dark:text-white focus:ring-2 focus:ring-[#E30613] outline-none transition";
    const labelClass = `block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 ${required ? 'after:content-["*"] after:ml-0.5 after:text-red-500' : ""}`;
    const groupClass = "col-span-1";
    const radioClass = "w-5 h-5 text-[#E30613] focus:ring-[#E30613]";

    switch (fid) {
      // --- KİŞİSEL BİLGİLER ---
      case 1:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Ad</label>
            <input
              type="text"
              name="name"
              className={inputClass}
              value={candidate.name || ""}
              onChange={handleChange}
              maxLength={70}
            />
          </div>
        );
      case 2:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Soyad</label>
            <input
              type="text"
              name="surname"
              className={inputClass}
              value={candidate.surname || ""}
              onChange={handleChange}
              maxLength={70}
            />
          </div>
        );
      case 3:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Kimlik No</label>
            <input
              type="text"
              name="identityNumber"
              className={inputClass}
              value={candidate.identityNumber || ""}
              onChange={handleChange}
              maxLength={11}
            />
          </div>
        );
      case 4:
        return (
          <div className={groupClass}>
            <label className={labelClass}>E-Posta</label>
            <input
              type="email"
              name="emailAddress"
              className={inputClass}
              value={candidate.emailAddress || ""}
              onChange={handleChange}
            />
          </div>
        );
      case 5:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Telefon</label>
            <input
              type="text"
              name="phoneNumber"
              className={inputClass}
              value={candidate.phoneNumber || ""}
              onChange={handleChange}
              placeholder="05..."
            />
          </div>
        );
      case 6:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Cinsiyet</label>
            <select
              name="gender"
              className={inputClass}
              value={candidate.gender || ""}
              onChange={handleChange}
            >
              <option value="">Seçiniz</option>
              <option value={1}>Erkek</option>
              <option value={2}>Kadın</option>
            </select>
          </div>
        );
      case 7:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Doğum Tarihi</label>
            <input
              type="date"
              name="birthDate"
              className={inputClass}
              value={
                candidate.birthDate ? candidate.birthDate.split("T")[0] : ""
              }
              onChange={handleChange}
            />
          </div>
        );

      // --- ADRES / İLETİŞİM ---
      case 15:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Şehir</label>
            <select
              name="provinceCode"
              className={inputClass}
              value={candidate.provinceCode || "0"}
              onChange={handleProvinceChange}
            >
              <option value="0">Seçiniz</option>
              {lookups.provinces.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        );
      case 16:
        return (
          <div className={groupClass}>
            <label className={labelClass}>İlçe</label>
            <select
              name="districtId"
              className={inputClass}
              value={candidate.districtId || "0"}
              onChange={handleChange}
              disabled={!candidate.provinceCode}
            >
              <option value="0">Seçiniz</option>
              {lookups.districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        );
      case 12:
        return (
          <div className="col-span-1 md:col-span-2">
            <label className={labelClass}>Adres</label>
            <textarea
              name="address"
              rows={3}
              className={inputClass}
              value={candidate.address || ""}
              onChange={handleChange}
            />
          </div>
        );

      // --- [TABLO] EĞİTİM / MEZUNİYET (Field 10) ---
      case 10:
      case 59:
        return (
          <div className="col-span-1 md:col-span-2 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 my-4 bg-gray-50/50 dark:bg-gray-800/30">
            <div className="flex justify-between items-center mb-4">
              <label className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
                🎓 Mezuniyet Bilgileri
              </label>
              <button
                type="button"
                onClick={() => openAddModal("education")}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg flex items-center gap-2 text-sm"
              >
                <FiPlus /> Ekle
              </button>
            </div>
            {candidate.candidateUniverstySections?.length > 0 ? (
              <div className="overflow-x-auto bg-white dark:bg-[#1E1E2D] rounded-lg shadow-sm">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100 dark:bg-gray-800 font-bold">
                    <tr>
                      <th className="p-3">Okul</th>
                      <th className="p-3">Bölüm</th>
                      <th className="p-3">Tarih</th>
                      <th className="p-3 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidate.candidateUniverstySections.map((item, i) => (
                      <tr
                        key={i}
                        className="border-b dark:border-gray-700 last:border-0"
                      >
                        <td className="p-3">{item.school}</td>
                        <td className="p-3">
                          {item.universtySectionName ||
                            item.universtySectionNameOther}
                        </td>
                        <td className="p-3">
                          {item.startingDate?.split("T")[0]}
                        </td>
                        <td className="p-3 text-right flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal("university", i)}
                            className="text-blue-500 p-2"
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              removeSubItem("candidateUniverstySections", i)
                            }
                            className="text-red-500 p-2"
                          >
                            <FiTrash2 />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center">
                Eğitim bilgisi yok.
              </p>
            )}
          </div>
        );

      // --- [TABLO] YABANCI DİL (Field 18) ---
      case 18:
        return (
          <div className="col-span-1 md:col-span-2 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 my-4 bg-gray-50/50 dark:bg-gray-800/30">
            <div className="flex justify-between items-center mb-4">
              <label className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
                🗣️ Yabancı Diller
              </label>
              <button
                type="button"
                onClick={() => openAddModal("language")}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg flex items-center gap-2 text-sm"
              >
                <FiPlus /> Ekle
              </button>
            </div>
            {candidate.candidateLanguages?.length > 0 ? (
              <div className="overflow-x-auto bg-white dark:bg-[#1E1E2D] rounded-lg shadow-sm">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100 dark:bg-gray-800 font-bold">
                    <tr>
                      <th className="p-3">Dil</th>
                      <th className="p-3">Seviyeler (O/Y/K)</th>
                      <th className="p-3 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidate.candidateLanguages.map((item, i) => (
                      <tr
                        key={i}
                        className="border-b dark:border-gray-700 last:border-0"
                      >
                        <td className="p-3 font-medium">
                          {item.language || item.languageName}
                        </td>
                        <td className="p-3">
                          {item.readingLevel} / {item.writingLevel} /{" "}
                          {item.speakingLevel}
                        </td>
                        <td className="p-3 text-right flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal("language", i)}
                            className="text-blue-500 p-2"
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              removeSubItem("candidateLanguages", i)
                            }
                            className="text-red-500 p-2"
                          >
                            <FiTrash2 />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center">
                Dil eklenmemiş.
              </p>
            )}
          </div>
        );

      // --- [TABLO] İŞ DENEYİMİ (Field 22) ---
      case 22:
        return (
          <div className="col-span-1 md:col-span-2 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 my-4 bg-gray-50/50 dark:bg-gray-800/30">
            <div className="flex justify-between items-center mb-4">
              <label className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
                💼 İş Deneyimleri
              </label>
              <button
                type="button"
                onClick={() => openAddModal("experience")}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg flex items-center gap-2 text-sm"
              >
                <FiPlus /> Ekle
              </button>
            </div>
            {candidate.candidateExperiences?.length > 0 ? (
              <div className="overflow-x-auto bg-white dark:bg-[#1E1E2D] rounded-lg shadow-sm">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100 dark:bg-gray-800 font-bold">
                    <tr>
                      <th className="p-3">Firma</th>
                      <th className="p-3">Pozisyon</th>
                      <th className="p-3">Tarih</th>
                      <th className="p-3 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidate.candidateExperiences.map((item, i) => (
                      <tr
                        key={i}
                        className="border-b dark:border-gray-700 last:border-0"
                      >
                        <td className="p-3 font-medium">{item.institution}</td>
                        <td className="p-3">{item.position}</td>
                        <td className="p-3">{item.entryDate?.split("T")[0]}</td>
                        <td className="p-3 text-right flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal("experience", i)}
                            className="text-blue-500 p-2"
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              removeSubItem("candidateExperiences", i)
                            }
                            className="text-red-500 p-2"
                          >
                            <FiTrash2 />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center">
                İş deneyimi eklenmemiş.
              </p>
            )}
          </div>
        );

      // --- [TABLO] KURS / SERTİFİKA (Field 25 - Tahmini ID) ---
      // Field ID'si 25 değilse kendi ID'ne göre güncelle
      case 25:
        return (
          <div className="col-span-1 md:col-span-2 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 my-4 bg-gray-50/50 dark:bg-gray-800/30">
            <div className="flex justify-between items-center mb-4">
              <label className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
                📜 Kurs ve Sertifikalar
              </label>
              <button
                type="button"
                onClick={() => openAddModal("course")}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg flex items-center gap-2 text-sm"
              >
                <FiPlus /> Ekle
              </button>
            </div>
            {candidate.candidateCourses?.length > 0 ? (
              <div className="overflow-x-auto bg-white dark:bg-[#1E1E2D] rounded-lg shadow-sm">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100 dark:bg-gray-800 font-bold">
                    <tr>
                      <th className="p-3">Adı</th>
                      <th className="p-3">Konusu</th>
                      <th className="p-3">Tarih</th>
                      <th className="p-3 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidate.candidateCourses.map((item, i) => (
                      <tr
                        key={i}
                        className="border-b dark:border-gray-700 last:border-0"
                      >
                        <td className="p-3">{item.name}</td>
                        <td className="p-3">{item.topic}</td>
                        <td className="p-3">{item.date?.split("T")[0]}</td>
                        <td className="p-3 text-right flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal("course", i)}
                            className="text-blue-500 p-2"
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSubItem("candidateCourses", i)}
                            className="text-red-500 p-2"
                          >
                            <FiTrash2 />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center">
                Kurs/Sertifika yok.
              </p>
            )}
          </div>
        );

      // --- [TABLO] BİLGİSAYAR BİLGİSİ (Field 23 - Tahmini ID) ---
      case 23:
        return (
          <div className="col-span-1 md:col-span-2 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 my-4 bg-gray-50/50 dark:bg-gray-800/30">
            <div className="flex justify-between items-center mb-4">
              <label className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
                💻 Bilgisayar Bilgisi
              </label>
              <button
                type="button"
                onClick={() => openAddModal("computer")}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg flex items-center gap-2 text-sm"
              >
                <FiPlus /> Ekle
              </button>
            </div>
            {candidate.candidateComputerSciences?.length > 0 ? (
              <div className="overflow-x-auto bg-white dark:bg-[#1E1E2D] rounded-lg shadow-sm">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100 dark:bg-gray-800 font-bold">
                    <tr>
                      <th className="p-3">Program</th>
                      <th className="p-3">Seviye</th>
                      <th className="p-3 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidate.candidateComputerSciences.map((item, i) => (
                      <tr
                        key={i}
                        className="border-b dark:border-gray-700 last:border-0"
                      >
                        <td className="p-3">{item.programName}</td>
                        <td className="p-3">{item.skillLevel}</td>
                        <td className="p-3 text-right flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal("computer", i)}
                            className="text-blue-500 p-2"
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              removeSubItem("candidateComputerSciences", i)
                            }
                            className="text-red-500 p-2"
                          >
                            <FiTrash2 />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center">
                Bilgisayar bilgisi yok.
              </p>
            )}
          </div>
        );

      // --- [TABLO] REFERANSLAR (Field 24) ---
      case 24:
        return (
          <div className="col-span-1 md:col-span-2 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 my-4 bg-gray-50/50 dark:bg-gray-800/30">
            <div className="flex justify-between items-center mb-4">
              <label className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
                👥 Referanslar
              </label>
              <button
                type="button"
                onClick={() => openAddModal("reference")}
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg flex items-center gap-2 text-sm"
              >
                <FiPlus /> Ekle
              </button>
            </div>
            {candidate.candidateReferences?.length > 0 ? (
              <div className="overflow-x-auto bg-white dark:bg-[#1E1E2D] rounded-lg shadow-sm">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-100 dark:bg-gray-800 font-bold">
                    <tr>
                      <th className="p-3">Ad Soyad</th>
                      <th className="p-3">Kurum</th>
                      <th className="p-3">Telefon</th>
                      <th className="p-3 text-right">İşlem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {candidate.candidateReferences.map((item, i) => (
                      <tr
                        key={i}
                        className="border-b dark:border-gray-700 last:border-0"
                      >
                        <td className="p-3">{item.nameSurname}</td>
                        <td className="p-3">{item.institution}</td>
                        <td className="p-3">{item.phone}</td>
                        <td className="p-3 text-right flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal("reference", i)}
                            className="text-blue-500 p-2"
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              removeSubItem("candidateReferences", i)
                            }
                            className="text-red-500 p-2"
                          >
                            <FiTrash2 />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center">
                Referans eklenmemiş.
              </p>
            )}
          </div>
        );

      // --- DİĞER STANDART ALANLAR ---
      case 15:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Şehir</label>
            <select
              name="provinceCode"
              className={inputClass}
              value={candidate.provinceCode || "0"}
              onChange={handleProvinceChange}
            >
              <option value="0">Seçiniz</option>
              {lookups.provinces.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        );
      case 16:
        return (
          <div className={groupClass}>
            <label className={labelClass}>İlçe</label>
            <select
              name="districtId"
              className={inputClass}
              value={candidate.districtId || "0"}
              onChange={handleChange}
              disabled={!candidate.provinceCode}
            >
              <option value="0">Seçiniz</option>
              {lookups.districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        );
      case 12:
        return (
          <div className="col-span-1 md:col-span-2">
            <label className={labelClass}>Adres</label>
            <textarea
              name="address"
              rows={3}
              className={inputClass}
              value={candidate.address || ""}
              onChange={handleChange}
            />
          </div>
        );
      case 13: // CV Dosyası
        return (
          <div className="col-span-1 md:col-span-2 border border-dashed border-gray-300 rounded-xl p-6 bg-gray-50 dark:bg-gray-800/30">
            <div className="flex justify-between mb-4">
              <label className={labelClass}>Yüklü CV Dosyaları</label>
              <button
                type="button"
                onClick={() => cvFileInputRef.current.click()}
                className="text-[#E30613] flex items-center gap-2 font-medium hover:underline"
              >
                <FiUploadCloud /> Yeni CV Yükle
              </button>
              <input
                type="file"
                ref={cvFileInputRef}
                className="hidden"
                accept=".pdf,.doc,.docx"
                onChange={handleFileUpload}
              />
            </div>
            {candidate.candidateCvFiles?.length > 0 ? (
              <div className="space-y-2">
                {candidate.candidateCvFiles.map((file, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center bg-white dark:bg-gray-700 p-3 rounded shadow-sm"
                  >
                    <span className="text-sm truncate">{file.name}</span>
                    <div className="flex gap-3">
                      <a
                        href={file.path}
                        target="_blank"
                        className="text-green-500 hover:text-green-600"
                      >
                        <FiDownload />
                      </a>
                      <button
                        type="button"
                        onClick={() => alert("Silme API çağrılacak")}
                        className="text-red-500 hover:text-red-600"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">Dosya bulunamadı.</p>
            )}
          </div>
        );
      case 35:
        return (
          <div className="col-span-1 md:col-span-2">
            <label className={labelClass}>Açıklama</label>
            <textarea
              name="description"
              rows={3}
              className={inputClass}
              value={candidate.description || ""}
              onChange={handleChange}
            />
          </div>
        );

      // --- EHLİYET & ASKERLİK ---
      case 11:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Sürücü Belgesi</label>
            <input
              type="text"
              name="drivingLicenses"
              className={inputClass}
              value={candidate.drivingLicenses || ""}
              onChange={handleChange}
              placeholder="B, A2..."
            />
          </div>
        );
      case 14:
        if (parseInt(candidate.gender) !== 1) return null;
        return (
          <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 border rounded-xl p-4 bg-gray-50 dark:bg-gray-800/20">
            <div>
              <label className={labelClass}>Askerlik Durumu</label>
              <select
                name="military"
                className={inputClass}
                value={candidate.military || 0}
                onChange={handleChange}
              >
                <option value={0}>Yapılmadı</option>
                <option value={1}>Tecilli</option>
                <option value={2}>Muaf</option>
                <option value={3}>Yapıldı</option>
              </select>
            </div>
            {parseInt(candidate.military) === 1 && (
              <div>
                <label className={labelClass}>Tecil Tarihi</label>
                <input
                  type="date"
                  name="militaryDefermentDate"
                  className={inputClass}
                  value={candidate.militaryDefermentDate?.split("T")[0] || ""}
                  onChange={handleChange}
                />
              </div>
            )}
            {parseInt(candidate.military) === 2 && (
              <div className="md:col-span-2">
                <label className={labelClass}>Muafiyet Açıklaması</label>
                <input
                  type="text"
                  name="militaryExempDescription"
                  className={inputClass}
                  value={candidate.militaryExempDescription || ""}
                  onChange={handleChange}
                />
              </div>
            )}
          </div>
        );

      // --- KİŞİSEL DETAYLAR (Tüm Inputlar) ---
      case 50:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Baba Adı</label>
            <input
              type="text"
              name="fatherName"
              className={inputClass}
              value={candidate.fatherName || ""}
              onChange={handleChange}
            />
          </div>
        );
      case 54:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Anne Adı</label>
            <input
              type="text"
              name="motherName"
              className={inputClass}
              value={candidate.motherName || ""}
              onChange={handleChange}
            />
          </div>
        );
      case 31:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Doğum Yeri</label>
            <input
              type="text"
              name="yourPlaceOfBirth"
              className={inputClass}
              value={candidate.yourPlaceOfBirth || ""}
              onChange={handleChange}
            />
          </div>
        );
      case 32:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Uyruk</label>
            <input
              type="text"
              disabled
              value="T.C."
              className={`${inputClass} bg-gray-100 cursor-not-allowed`}
            />
          </div>
        );
      case 43:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Boy (cm)</label>
            <input
              type="number"
              name="lenght"
              className={inputClass}
              value={candidate.lenght || ""}
              onChange={handleChange}
            />
          </div>
        );
      case 44:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Kilo (kg)</label>
            <input
              type="number"
              name="weight"
              className={inputClass}
              value={candidate.weight || ""}
              onChange={handleChange}
            />
          </div>
        );
      case 95:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Kan Grubu</label>
            <select
              name="bloodGroup"
              className={inputClass}
              value={candidate.bloodGroup || ""}
              onChange={handleChange}
            >
              <option value={0}>AB Rh+</option>
              <option value={1}>AB Rh-</option>
              <option value={2}>A Rh+</option>
              <option value={3}>A Rh-</option>
              <option value={4}>B Rh+</option>
              <option value={5}>B Rh-</option>
              <option value={6}>O Rh+</option>
              <option value={7}>O Rh-</option>
            </select>
          </div>
        );
      case 96:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Beden</label>
            <input
              type="text"
              name="bodySize"
              className={inputClass}
              value={candidate.bodySize || ""}
              onChange={handleChange}
            />
          </div>
        );
      case 97:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Ayak No</label>
            <input
              type="number"
              name="shoeSize"
              className={inputClass}
              value={candidate.shoeSize || ""}
              onChange={handleChange}
            />
          </div>
        );

      // ÇALIŞMA DURUMU & SEYAHAT
      case 17:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Çalışma Durumu</label>
            <select
              name="isWorking"
              className={inputClass}
              value={candidate.isWorking === true ? 1 : 0}
              onChange={(e) =>
                setCandidate({ ...candidate, isWorking: e.target.value == 1 })
              }
            >
              <option value={0}>Çalışmıyor</option>
              <option value={1}>Çalışıyor</option>
            </select>
          </div>
        );
      case 28:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Seyahat Engeli</label>
            <div className="flex gap-4">
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isTravel === true}
                  onChange={() =>
                    setCandidate({ ...candidate, isTravel: true })
                  }
                />{" "}
                Var
              </label>
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isTravel === false}
                  onChange={() =>
                    setCandidate({ ...candidate, isTravel: false })
                  }
                />{" "}
                Yok
              </label>
            </div>
          </div>
        );
      case 87:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Emekli</label>
            <div className="flex gap-4">
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isRetired === true}
                  onChange={() =>
                    setCandidate({ ...candidate, isRetired: true })
                  }
                />{" "}
                Evet
              </label>
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isRetired === false}
                  onChange={() =>
                    setCandidate({ ...candidate, isRetired: false })
                  }
                />{" "}
                Hayır
              </label>
            </div>
          </div>
        );
      case 33:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Sigara</label>
            <div className="flex gap-4">
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isSmoking === true}
                  onChange={() =>
                    setCandidate({ ...candidate, isSmoking: true })
                  }
                />{" "}
                Var
              </label>
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isSmoking === false}
                  onChange={() =>
                    setCandidate({ ...candidate, isSmoking: false })
                  }
                />{" "}
                Yok
              </label>
            </div>
          </div>
        );
      case 30:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Medeni Durum</label>
            <div className="flex gap-4">
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isMarial === true}
                  onChange={() =>
                    setCandidate({ ...candidate, isMarial: true })
                  }
                />{" "}
                Evli
              </label>
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isMarial === false}
                  onChange={() =>
                    setCandidate({ ...candidate, isMarial: false })
                  }
                />{" "}
                Bekar
              </label>
            </div>
          </div>
        );

      // MAAŞ, KAYNAK
      case 29:
        return (
          <div className="col-span-1 md:col-span-2">
            <label className={labelClass}>Maaş Beklentisi</label>
            <div className="flex gap-4">
              <input
                type="text"
                placeholder="Min"
                className={inputClass}
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
              />
              <input
                type="text"
                placeholder="Max"
                className={inputClass}
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
              />
            </div>
          </div>
        );
      case 34:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Kaynak</label>
            <select
              name="source"
              className={inputClass}
              value={candidate.source || "0"}
              onChange={handleChange}
            >
              <option value="0">Seçiniz</option>
              {lookups.sources.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        );
      case 27:
        return (
          <div className="col-span-1 md:col-span-2">
            <label className={labelClass}>Ön Yazı</label>
            <textarea
              name="coverLetter"
              rows={4}
              className={inputClass}
              value={candidate.coverLetter || ""}
              onChange={handleChange}
            />
          </div>
        );
      case 36:
        if (!candidate.isSourceConsultancy) return null;
        return (
          <div className={groupClass}>
            <label className={labelClass}>Firma Adı</label>
            <input
              type="text"
              name="firmName"
              className={inputClass}
              value={candidate.firmName || ""}
              onChange={handleChange}
            />
          </div>
        );

      // DİĞER
      case 40:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Firmada Tanıdık</label>
            <div className="flex gap-4">
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isAnyoneCompany === true}
                  onChange={() =>
                    setCandidate({ ...candidate, isAnyoneCompany: true })
                  }
                />{" "}
                Var
              </label>
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isAnyoneCompany === false}
                  onChange={() =>
                    setCandidate({ ...candidate, isAnyoneCompany: false })
                  }
                />{" "}
                Yok
              </label>
            </div>
          </div>
        );
      case 41:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Tanıdık Adı</label>
            <input
              type="text"
              name="relativeName"
              className={inputClass}
              value={candidate.relativeName || ""}
              onChange={handleChange}
            />
          </div>
        );
      case 42:
        return (
          <div className={groupClass}>
            <label className={labelClass}>Yakınlık Derecesi</label>
            <input
              type="text"
              name="relativePhone"
              className={inputClass}
              value={candidate.relativePhone || ""}
              onChange={handleChange}
            />
          </div>
        );

      case 20:
        return (
          <div className="col-span-1 md:col-span-2">
            <label className={labelClass}>Sağlık Sorunu</label>
            <div className="flex gap-4 mb-2">
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isHealt === 0}
                  onChange={() => setCandidate({ ...candidate, isHealt: 0 })}
                />{" "}
                Var
              </label>
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isHealt === 1}
                  onChange={() => setCandidate({ ...candidate, isHealt: 1 })}
                />{" "}
                Yok
              </label>
            </div>
            {candidate.isHealt === 0 && (
              <input
                type="text"
                className={inputClass}
                placeholder="Açıklayınız"
                value={candidate.healthProblem || ""}
                onChange={(e) =>
                  setCandidate({ ...candidate, healthProblem: e.target.value })
                }
              />
            )}
          </div>
        );
      case 21:
        return (
          <div className="col-span-1 md:col-span-2">
            <label className={labelClass}>Sabıka Kaydı</label>
            <div className="flex gap-4 mb-2">
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isDisability === 0}
                  onChange={() =>
                    setCandidate({ ...candidate, isDisability: 0 })
                  }
                />{" "}
                Var
              </label>
              <label className="flex gap-2">
                <input
                  type="radio"
                  className={radioClass}
                  checked={candidate.isDisability === 1}
                  onChange={() =>
                    setCandidate({ ...candidate, isDisability: 1 })
                  }
                />{" "}
                Yok
              </label>
            </div>
            {candidate.isDisability === 0 && (
              <input
                type="text"
                className={inputClass}
                placeholder="Açıklayınız"
                value={candidate.criminalConvictionInformation || ""}
                onChange={(e) =>
                  setCandidate({
                    ...candidate,
                    criminalConvictionInformation: e.target.value,
                  })
                }
              />
            )}
          </div>
        );

      default:
        return null;
    }
  };

  if (loading)
    return (
      <HomeLayout>
        <EditSkeleton />
      </HomeLayout>
    );

  return (
    <HomeLayout>
      <div className="h-[calc(100vh-80px)] flex flex-col overflow-hidden">
        <div className="w-full max-w-[1600px] mx-auto px-6 pt-24 h-full flex flex-col">
          <div className="flex-1 overflow-y-auto custom-scrollbar z-10 w-full">
            <div className="w-full max-w-[1600px] mx-auto px-6 pt-12 pb-20 flex flex-col">
              {/* STICKY HEADER */}
              <div className="sticky top-0 z-50 mb-6 shadow-lg">
                <div className="bg-white dark:bg-[#1E1E2D] rounded-2xl border border-gray-200 dark:border-gray-700 p-6 flex flex-wrap justify-between items-center gap-4">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => router.back()}
                      className="p-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-full transition text-gray-600 dark:text-gray-200"
                    >
                      <FiArrowLeft size={24} />
                    </button>
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Bilgilerimi Güncelle
                      </h1>
                      <p className="text-sm text-gray-500">
                        Profilinizdeki eksik bilgileri tamamlayın.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleSubmit}
                    disabled={saving}
                    className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl shadow-lg shadow-green-500/30 flex items-center gap-2 font-semibold transition-all active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {saving ? (
                      "Kaydediliyor..."
                    ) : (
                      <>
                        <FiSave size={20} /> Kaydet
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* FORM KARTI */}
              <div className="bg-white dark:bg-[#1E1E2D] rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-8">
                <form>
                  <div className="flex flex-col items-center mb-10 border-b border-gray-100 dark:border-gray-700 pb-8">
                    <div className="relative w-32 h-32 mb-4 group">
                      <Image
                        src={candidate.image || "/userImage.png"}
                        alt="Profil"
                        width={128}
                        height={128}
                        className="rounded-full object-cover border-4 border-white shadow-md w-32 h-32"
                      />
                      <label className="absolute bottom-0 right-0 p-3 bg-[#E30613] text-white rounded-full cursor-pointer hover:bg-red-700 shadow-lg transition-transform transform group-hover:scale-110">
                        <FiCamera size={18} />
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={(e) =>
                            alert("Resim yükleme API çağrılacak")
                          }
                        />
                      </label>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    {/* Tüm alanlar formFields listesine göre render edilir */}
                    {formFields.map((f) => renderField(f))}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ExperienceModal
        isOpen={activeModal === "experience"}
        onClose={closeModal}
        initialData={
          editIndex !== null ? candidate.candidateExperiences[editIndex] : null
        }
        onSave={(data) => handleSaveSubItem("candidateExperiences", data)}
      />

      <LanguageModal
        isOpen={activeModal === "language"}
        onClose={closeModal}
        initialData={
          editIndex !== null ? candidate.candidateLanguages[editIndex] : null
        }
        onSave={(data) => handleSaveSubItem("candidateLanguages", data)}
      />

      <EducationModal
        isOpen={activeModal === "education"}
        onClose={closeModal}
        initialData={
          editIndex !== null ? candidate.candidateEducations?.[editIndex] : null
        }
        onSave={(data) => handleSaveSubItem("candidateEducations", data)}
      />

      <CourseModal
        isOpen={activeModal === "course"}
        onClose={closeModal}
        initialData={
          editIndex !== null ? candidate.candidateCourses?.[editIndex] : null
        }
        onSave={(data) => handleSaveSubItem("candidateCourses", data)}
      />

      <ComputerProgramModal
        isOpen={activeModal === "computer"}
        onClose={closeModal}
        initialData={
          editIndex !== null
            ? candidate.candidateComputerSciences?.[editIndex]
            : null
        }
        onSave={(data) => handleSaveSubItem("candidateComputerSciences", data)}
      />

      <ReferenceModal
        isOpen={activeModal === "reference"}
        onClose={closeModal}
        initialData={
          editIndex !== null ? candidate.candidateReferences?.[editIndex] : null
        }
        onSave={(data) => handleSaveSubItem("candidateReferences", data)}
      />
    </HomeLayout>
  );
};

export async function getServerSideProps(context) {
  const { getSession } = await import("next-auth/react");
  const session = await getSession(context);
  if (!session)
    return { redirect: { destination: "/login", permanent: false } };
  return { props: {} };
}

export default EditResume;
