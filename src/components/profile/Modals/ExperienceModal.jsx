/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import EditModal from "@/components/ui/EditModals";

const ExperienceModal = ({ isOpen, onClose, onSave, initialData }) => {
  // Görseldeki "Çalışma Şekli" dropdown seçenekleri
  const workTypes = [
    "Tam Zamanlı",
    "Yarı Zamanlı",
    "Stajyer",
    "Serbest Zamanlı (Freelance)",
    "Dönemsel / Proje Bazlı",
  ];

  const initialFormState = {
    institution: "",
    position: "",
    workType: "", // Görseldeki "Çalışma Şekli"
    entryDate: "",
    leaveDate: "",
    isContinue: false,
    leaveReason: "",
  };

  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          ...initialData,
          // Tarih formatı düzenlemesi (backend'den ISO gelirse)
          entryDate: initialData.entryDate
            ? initialData.entryDate.split("T")[0]
            : "",
          leaveDate: initialData.leaveDate
            ? initialData.leaveDate.split("T")[0]
            : "",
        });
      } else {
        setFormData(initialFormState);
      }
    }
  }, [isOpen, initialData]);

  // Devam Ediyor switch kontrolü
  const handleContinueChange = (e) => {
    const isChecked = e.target.checked;
    setFormData({
      ...formData,
      isContinue: isChecked,
      // Devam ediyorsa çıkış tarihi ve nedenini temizle
      leaveDate: isChecked ? "" : formData.leaveDate,
      leaveReason: isChecked ? "" : formData.leaveReason,
    });
  };

  const handleSave = () => {
    if (!formData.institution) return alert("Kurum adı giriniz.");
    if (!formData.entryDate) return alert("Giriş tarihi giriniz.");
    // Devam etmiyorsa Çıkış Tarihi zorunlu
    if (!formData.isContinue && !formData.leaveDate)
      return alert("Çıkış tarihi giriniz.");

    onSave(formData);
  };

  return (
    <EditModal
      title={initialData ? "İş Deneyimi Düzenle" : "Ayrılma Nedeni Ekle"}
      saveText={initialData ? "Güncelle" : "Ekle"}
      isOpen={isOpen}
      onClose={onClose}
      onSave={handleSave}
    >
      <div className="space-y-4">
        {/* Kurum Adı */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Kurum Adı <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            placeholder="Kurum Adı"
            value={formData.institution}
            onChange={(e) =>
              setFormData({ ...formData, institution: e.target.value })
            }
          />
        </div>

        {/* Pozisyon */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Pozisyon
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            placeholder="Pozisyon"
            value={formData.position}
            onChange={(e) =>
              setFormData({ ...formData, position: e.target.value })
            }
          />
        </div>

        {/* Çalışma Şekli */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Çalışma Şekli
          </label>
          <select
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            value={formData.workType}
            onChange={(e) =>
              setFormData({ ...formData, workType: e.target.value })
            }
          >
            <option value="">Çalışma Şekli Seçiniz.</option>
            {workTypes.map((type, i) => (
              <option key={i} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Giriş Tarihi */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Giriş Tarihi
          </label>
          <input
            type="date"
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            value={formData.entryDate}
            onChange={(e) =>
              setFormData({ ...formData, entryDate: e.target.value })
            }
          />
        </div>

        {/* Devam Ediyor Switch (Görseldeki gibi Toggle) */}
        <div className="flex items-center gap-3 py-2">
          <div className="relative inline-block w-12 align-middle select-none">
            <input
              type="checkbox"
              id="toggle-working"
              className="sr-only peer"
              checked={formData.isContinue}
              onChange={handleContinueChange}
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-green-600"></div>
          </div>
          <label
            htmlFor="toggle-working"
            className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer"
          >
            Hala Devam Ediyor
          </label>
        </div>

        {/* Çıkış Tarihi (Sadece devam etmiyorsa görünür) */}
        {!formData.isContinue && (
          <div className="form-group">
            <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
              Çıkış Tarihi <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
              value={formData.leaveDate}
              onChange={(e) =>
                setFormData({ ...formData, leaveDate: e.target.value })
              }
            />
          </div>
        )}

        {/* Ayrılma Nedeni */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Ayrılma Nedeni
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            placeholder="Ayrılma Nedeni"
            value={formData.leaveReason}
            onChange={(e) =>
              setFormData({ ...formData, leaveReason: e.target.value })
            }
            disabled={formData.isContinue} // Devam ediyorsa devre dışı bırakılabilir
          />
        </div>
      </div>
    </EditModal>
  );
};

export default ExperienceModal;
