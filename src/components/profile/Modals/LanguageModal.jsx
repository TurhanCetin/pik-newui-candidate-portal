/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import EditModal from "@/components/ui/EditModals";
import api from "@/lib/axios";

const LanguageModal = ({ isOpen, onClose, onSave, initialData }) => {
  // Başlangıç Değerleri
  const initialFormState = {
    languageId: "", // Seçilen Dilin ID'si
    languageName: "", // Seçilen Dilin Adı (Gerekirse)
    readingLevel: "", // Okuma
    writingLevel: "", // Yazma
    speakingLevel: "", // Konuşma
  };

  const [formData, setFormData] = useState(initialFormState);

  // API'den gelecek dil listesi
  const [languageOptions, setLanguageOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  // Görseldeki Seviyeler (Az, Orta, İyi, İleri)
  // Backend genelde bunları 1, 2, 3, 4 diye tutar.
  const levels = [
    { id: 1, name: "Az" },
    { id: 2, name: "Orta" },
    { id: 3, name: "İyi" },
    { id: 4, name: "İleri" },
  ];

  // Modal Açılış
  useEffect(() => {
    if (isOpen) {
      // 1. Dil listesini çek (Eğer boşsa)
      if (languageOptions.length === 0) {
        fetchLanguages();
      }

      // 2. Formu Doldur (Düzenleme Modu)
      if (initialData) {
        setFormData(initialData);
      } else {
        setFormData(initialFormState);
      }
    }
  }, [isOpen, initialData, languageOptions.length]);

  // Dilleri Getiren Fonksiyon
  const fetchLanguages = async () => {
    setLoading(true);
    try {
      const response = await api.get("Advert/GetLanguage");
      // Gelen veri direkt array olduğu için response.data kullanıyoruz
      setLanguageOptions(response.data);
    } catch (error) {
      console.error("Diller yüklenirken hata oluştu:", error);
    } finally {
      setLoading(false);
    }
  };

  // Dil seçimi değişince hem ID hem Adı set edelim
  const handleLanguageChange = (e) => {
    const selectedId = parseInt(e.target.value);
    const selectedLang = languageOptions.find((l) => l.id === selectedId);

    setFormData({
      ...formData,
      languageId: selectedId,
      languageName: selectedLang ? selectedLang.name : "",
    });
  };

  const handleSave = () => {
    // Zorunlu alan kontrolleri (*)
    if (!formData.languageId) return alert("Lütfen bir dil seçiniz.");
    if (!formData.readingLevel) return alert("Okuma seviyesi seçiniz.");
    if (!formData.writingLevel) return alert("Yazma seviyesi seçiniz.");
    if (!formData.speakingLevel) return alert("Konuşma seviyesi seçiniz.");

    onSave(formData);
  };

  return (
    <EditModal
      title={initialData ? "Yabancı Dil Düzenle" : "Yabancı Dil Ekle"}
      saveText={initialData ? "Güncelle" : "Ekle"}
      isOpen={isOpen}
      onClose={onClose}
      onSave={handleSave}
    >
      <div className="space-y-4">
        {/* Yabancı Dil Seçimi (API'den) */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Yabancı Dil <span className="text-red-500">*</span>
          </label>
          <select
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition disabled:opacity-50"
            value={formData.languageId}
            onChange={handleLanguageChange}
            disabled={loading}
          >
            <option value="">{loading ? "Yükleniyor..." : "Seçiniz"}</option>
            {!loading &&
              languageOptions.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.name}
                </option>
              ))}
          </select>
        </div>

        {/* Okuma Seviyesi */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Dil Seviyesi (Okuma) <span className="text-red-500">*</span>
          </label>
          <select
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            value={formData.readingLevel}
            onChange={(e) =>
              setFormData({
                ...formData,
                readingLevel: parseInt(e.target.value),
              })
            }
          >
            <option value="">Seçiniz</option>
            {levels.map((lvl) => (
              <option key={lvl.id} value={lvl.id}>
                {lvl.name}
              </option>
            ))}
          </select>
        </div>

        {/* Yazma Seviyesi */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Dil Seviyesi (Yazma) <span className="text-red-500">*</span>
          </label>
          <select
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            value={formData.writingLevel}
            onChange={(e) =>
              setFormData({
                ...formData,
                writingLevel: parseInt(e.target.value),
              })
            }
          >
            <option value="">Seçiniz</option>
            {levels.map((lvl) => (
              <option key={lvl.id} value={lvl.id}>
                {lvl.name}
              </option>
            ))}
          </select>
        </div>

        {/* Konuşma Seviyesi */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Dil Seviyesi (Konuşma) <span className="text-red-500">*</span>
          </label>
          <select
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            value={formData.speakingLevel}
            onChange={(e) =>
              setFormData({
                ...formData,
                speakingLevel: parseInt(e.target.value),
              })
            }
          >
            <option value="">Seçiniz</option>
            {levels.map((lvl) => (
              <option key={lvl.id} value={lvl.id}>
                {lvl.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </EditModal>
  );
};

export default LanguageModal;
