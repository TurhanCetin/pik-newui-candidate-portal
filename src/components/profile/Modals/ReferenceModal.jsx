/* eslint-disable react-hooks/exhaustive-deps */
import EditModal from "@/components/ui/EditModals";
import { useState, useEffect } from "react";

const ReferenceModal = ({ isOpen, onClose, onSave, initialData }) => {
  // Başlangıç Değerleri
  const initialFormState = {
    institution: "",
    nameSurname: "",
    phone: "",
  };

  const [formData, setFormData] = useState(initialFormState);

  // Modal Açılış (Ekleme mi Düzenleme mi?)
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData(initialData);
      } else {
        setFormData(initialFormState);
      }
    }
  }, [isOpen, initialData]);

  // Kaydetme İşlemi
  const handleSave = () => {
    // Validasyonlar (Görselde * olduğu için hepsi zorunlu)
    if (!formData.institution) return alert("Lütfen kurum adını giriniz.");
    if (!formData.nameSurname) return alert("Lütfen ad soyad giriniz.");
    if (!formData.phone) return alert("Lütfen telefon numarasını giriniz.");

    onSave(formData);
  };

  return (
    <EditModal
      title={initialData ? "Referans Düzenle" : "Referans Ekle"}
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
            placeholder="Kurum Adı..."
            value={formData.institution}
            onChange={(e) =>
              setFormData({ ...formData, institution: e.target.value })
            }
          />
        </div>

        {/* Ad Soyad */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Ad Soyad <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            placeholder="Ad Soyad..."
            value={formData.nameSurname}
            onChange={(e) =>
              setFormData({ ...formData, nameSurname: e.target.value })
            }
          />
        </div>

        {/* Telefon Numarası */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Telefon Numarası <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            placeholder="Telefon Numarası..."
            value={formData.phone}
            onChange={(e) =>
              setFormData({ ...formData, phone: e.target.value })
            }
          />
        </div>
      </div>
    </EditModal>
  );
};

export default ReferenceModal;
