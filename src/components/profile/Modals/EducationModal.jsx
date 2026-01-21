/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import EditModal from "@/components/ui/EditModals";
import api from "@/lib/axios";

const EducationModals = ({ isOpen, onClose, onSave, initialData }) => {
  // --- Sabit Veriler ---
  const educationLevels = [
    { id: 1, name: "İlkokul" },
    { id: 2, name: "Ortaokul" },
    { id: 3, name: "Lise" },
    { id: 4, name: "Ön Lisans" },
    { id: 5, name: "Lisans" },
    { id: 6, name: "Yüksek Lisans" },
    { id: 7, name: "Doktora" },
  ];

  const educationTypes = ["Örgün", "Uzaktan", "İkinci Öğretim"];
  const languages = [
    "Türkçe",
    "%30 İngilizce",
    "%100 İngilizce",
    "Almanca",
    "Fransızca",
  ];

  // --- State Yönetimi ---
  const initialFormState = {
    educationLevel: "", // id (1-7)
    provinceId: "",
    schoolName: "", // Manuel giriş için (Lise ve altı)
    schoolId: "", // Select seçimi için (Üni ve üstü)
    facultyId: "",
    departmentId: "", // section (Bölüm)
    diplomaGrade: "",
    educationType: "",
    scholarship: 0,
    language: "",
    startingDate: "",
    endDate: "",
    isContinue: false,
  };

  const [formData, setFormData] = useState(initialFormState);

  // --- API Data State'leri ---
  const [provinces, setProvinces] = useState([]);
  const [schools, setSchools] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [departments, setDepartments] = useState([]); // Bölümler (UniverstySectionList)

  // --- Loading State'leri ---
  const [loading, setLoading] = useState({
    provinces: false,
    schools: false,
    faculties: false,
    departments: false,
  });

  // --- 1. MODAL AÇILIŞ (Initial Load) ---
  useEffect(() => {
    if (isOpen) {
      // Temel listeleri çek
      fetchProvinces();
      fetchDepartments();

      if (initialData) {
        setFormData({
          ...initialData,
          startingDate: initialData.startingDate?.split("T")[0] || "",
          endDate: initialData.endDate?.split("T")[0] || "",
        });
        // NOT: Edit modunda, seçili ID'lere göre alt listeleri (okul, fakülte)
        // tetiklemek için ek useEffect'ler veya mantık gerekebilir.
        // Şimdilik form verisini dolduruyoruz.
      } else {
        setFormData(initialFormState);
      }
    }
  }, [isOpen, initialData]);

  // --- 2. ZİNCİRLEME API ÇAĞRILARI (Dependencies) ---

  // A) Şehir veya Eğitim Seviyesi değişince OKULLARI çek
  useEffect(() => {
    // Sadece Üniversite ve üzeri (Level > 3) ve Şehir seçiliyse çek
    if (formData.educationLevel > 3 && formData.provinceId) {
      fetchSchools(formData.provinceId, formData.educationLevel);
    } else {
      setSchools([]); // Şartlar bozulursa listeyi temizle
    }
  }, [formData.provinceId, formData.educationLevel]);

  // B) Okul değişince FAKÜLTELERİ çek
  useEffect(() => {
    if (formData.schoolId && formData.educationLevel > 3) {
      fetchFaculties(formData.schoolId);
    } else {
      setFaculties([]);
    }
  }, [formData.schoolId]);

  // --- API Fonksiyonları ---

  const fetchProvinces = async () => {
    setLoading((prev) => ({ ...prev, provinces: true }));
    try {
      const res = await api.get("/Common/GetProvinceList");
      setProvinces(res.data); // code, name, id
    } catch (err) {
      console.error(err);
    } finally {
      setLoading((prev) => ({ ...prev, provinces: false }));
    }
  };

  const fetchDepartments = async () => {
    setLoading((prev) => ({ ...prev, departments: true }));
    try {
      const res = await api.get("organization/GetUniverstySectionList");
      setDepartments(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading((prev) => ({ ...prev, departments: false }));
    }
  };

  const fetchSchools = async (cityId, levelId) => {
    setLoading((prev) => ({ ...prev, schools: true }));
    try {
      // School/GetSchoolByProvince?id=2&type=4
      const res = await api.get(
        `School/GetSchoolByProvince?id=${cityId}&type=${levelId}`,
      );
      setSchools(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading((prev) => ({ ...prev, schools: false }));
    }
  };

  const fetchFaculties = async (schoolId) => {
    setLoading((prev) => ({ ...prev, faculties: true }));
    try {
      // School/GetFacultyBySchoolId?id=49281
      const res = await api.get(`School/GetFacultyBySchoolId?id=${schoolId}`);
      setFaculties(res.data); // schoolId, name, id
    } catch (err) {
      console.error(err);
    } finally {
      setLoading((prev) => ({ ...prev, faculties: false }));
    }
  };

  // --- Event Handlers ---

  // Eğitim seviyesi değişince alt seçimleri sıfırla
  const handleLevelChange = (e) => {
    const val = parseInt(e.target.value);
    setFormData({
      ...formData,
      educationLevel: val,
      schoolId: "",
      schoolName: "",
      facultyId: "",
    });
  };

  const handleContinueChange = (e) => {
    setFormData({
      ...formData,
      isContinue: e.target.checked,
      endDate: e.target.checked ? "" : formData.endDate,
    });
  };

  const handleSave = () => {
    // Basit Validasyon
    if (!formData.educationLevel) return alert("Eğitim seviyesi seçiniz.");
    if (!formData.provinceId) return alert("Şehir seçiniz.");

    // Üniversite ise Okul ID, Lise ise Okul Adı kontrolü
    if (formData.educationLevel > 3 && !formData.schoolId)
      return alert("Okul seçiniz.");
    if (formData.educationLevel <= 3 && !formData.schoolName)
      return alert("Okul adı giriniz.");

    onSave(formData);
  };

  // Üniversite mi? (Dropdown mu Text mi görünecek kontrolü)
  const isUniversity = formData.educationLevel > 3;

  return (
    <EditModal
      title={initialData ? "Eğitim Bilgisi Düzenle" : "Eğitim Bilgisi Ekle"}
      saveText={initialData ? "Güncelle" : "Ekle"}
      isOpen={isOpen}
      onClose={onClose}
      onSave={handleSave}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 1. Eğitim Seviyesi */}
        <div className="form-group col-span-2 md:col-span-1">
          <label className="label">
            Eğitim Seviyesi <span className="text-red-500">*</span>
          </label>
          <select
            className="input-field"
            value={formData.educationLevel}
            onChange={handleLevelChange}
          >
            <option value="">Seçiniz</option>
            {educationLevels.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>

        {/* 2. Şehir */}
        <div className="form-group col-span-2 md:col-span-1">
          <label className="label">Şehir</label>
          <select
            className="input-field"
            value={formData.provinceId}
            onChange={(e) =>
              setFormData({ ...formData, provinceId: e.target.value })
            }
            disabled={loading.provinces}
          >
            <option value="">
              {loading.provinces ? "Yükleniyor..." : "Seçiniz"}
            </option>
            {provinces.map((p) => (
              // API response'a göre p.id veya p.code kontrol edilmeli
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Okul (Conditional Input) */}
        <div className="form-group col-span-2">
          <label className="label">Okul Adı</label>
          {isUniversity ? (
            // Dropdown (Üni ve üzeri)
            <select
              className="input-field"
              value={formData.schoolId}
              onChange={(e) =>
                setFormData({ ...formData, schoolId: e.target.value })
              }
              disabled={!formData.provinceId || loading.schools}
            >
              <option value="">
                {loading.schools ? "Okullar yükleniyor..." : "Seçiniz"}
              </option>
              {schools.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          ) : (
            // Text Input (Lise ve altı)
            <input
              type="text"
              className="input-field"
              placeholder="Okul adını giriniz"
              value={formData.schoolName}
              onChange={(e) =>
                setFormData({ ...formData, schoolName: e.target.value })
              }
              disabled={!formData.educationLevel} // Seviye seçmeden açılmasın
            />
          )}
        </div>

        {/* 4. Fakülte (Sadece Üniversite ise görünür) */}
        {isUniversity && (
          <div className="form-group col-span-2">
            <label className="label">Fakülte</label>
            <select
              className="input-field"
              value={formData.facultyId}
              onChange={(e) =>
                setFormData({ ...formData, facultyId: e.target.value })
              }
              disabled={!formData.schoolId || loading.faculties}
            >
              <option value="">
                {loading.faculties ? "Yükleniyor..." : "Seçiniz"}
              </option>
              {faculties.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* 5. Bölüm (Mezun Olunan Bölüm) */}
        <div className="form-group col-span-2">
          <label className="label">
            Bölüm <span className="text-red-500">*</span>
          </label>
          {/* Eğer bölüm de text olacaksa input, select ise aşağısı */}
          <select
            className="input-field"
            value={formData.departmentId}
            onChange={(e) =>
              setFormData({ ...formData, departmentId: e.target.value })
            }
          >
            <option value="">Seçiniz</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {/* 6. Diploma Notu & Öğrenim Tipi */}
        <div className="form-group">
          <label className="label">Diploma Notu</label>
          <input
            type="text"
            className="input-field"
            placeholder="Örn: 3.50"
            value={formData.diplomaGrade}
            onChange={(e) =>
              setFormData({ ...formData, diplomaGrade: e.target.value })
            }
          />
        </div>
        <div className="form-group">
          <label className="label">Öğrenim Tipi</label>
          <select
            className="input-field"
            value={formData.educationType}
            onChange={(e) =>
              setFormData({ ...formData, educationType: e.target.value })
            }
          >
            <option value="">Seçiniz</option>
            {educationTypes.map((t, i) => (
              <option key={i} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* 7. Burs & Dil */}
        <div className="form-group">
          <label className="label">Burs (%)</label>
          <input
            type="number"
            className="input-field"
            placeholder="0"
            min="0"
            max="100"
            value={formData.scholarship}
            onChange={(e) =>
              setFormData({ ...formData, scholarship: e.target.value })
            }
          />
        </div>
        <div className="form-group">
          <label className="label">Öğrenim Dili</label>
          <select
            className="input-field"
            value={formData.language}
            onChange={(e) =>
              setFormData({ ...formData, language: e.target.value })
            }
          >
            <option value="">Seçiniz</option>
            {languages.map((l, i) => (
              <option key={i} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        {/* 8. Tarihler */}
        <div className="form-group">
          <label className="label">Başlangıç Tarihi</label>
          <input
            type="date"
            className="input-field"
            value={formData.startingDate}
            onChange={(e) =>
              setFormData({ ...formData, startingDate: e.target.value })
            }
          />
        </div>

        {!formData.isContinue && (
          <div className="form-group">
            <label className="label">Bitiş Tarihi</label>
            <input
              type="date"
              className="input-field"
              value={formData.endDate}
              onChange={(e) =>
                setFormData({ ...formData, endDate: e.target.value })
              }
            />
          </div>
        )}

        {/* Checkbox */}
        <div className="col-span-2 mt-2">
          <label className="inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="w-5 h-5 text-green-600 rounded border-gray-300 focus:ring-green-500"
              checked={formData.isContinue}
              onChange={handleContinueChange}
            />
            <span className="ml-2 text-gray-700 dark:text-gray-300">
              Hala Devam Ediyor
            </span>
          </label>
        </div>
      </div>

      {/* Tailwind Style Helper (Kendi CSS yapına göre düzenleyebilirsin) */}
      <style jsx>{`
        .label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 600;
          font-size: 0.875rem;
          color: #374151;
        }
        .dark .label {
          color: #d1d5db;
        }
        .input-field {
          width: 100%;
          padding: 0.5rem;
          border-radius: 0.5rem;
          border: 1px solid #d1d5db;
          background-color: white;
          color: #111827;
          outline: none;
          transition: all 0.2s;
        }
        .dark .input-field {
          background-color: #151521;
          border-color: #4b5563;
          color: white;
        }
        .input-field:focus {
          ring: 2px;
          ring-color: #10b981;
          border-color: #10b981;
        }
        .input-field:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </EditModal>
  );
};

export default EducationModals;
