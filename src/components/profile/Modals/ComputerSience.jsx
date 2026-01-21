/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import EditModal from "@/components/ui/EditModals";

const ComputerProgramModal = ({ isOpen, onClose, onSave, initialData }) => {
  // Sabit Seçenekler (Ekran görüntüsüne göre)
  const skillLevels = [
    { id: 1, name: "Az" },
    { id: 2, name: "Orta" },
    { id: 3, name: "İyi" },
    { id: 4, name: "İleri" },
  ];

  // Başlangıç State'i
  const initialFormState = {
    programName: "",
    skillLevel: "", // Seçilen becerinin ID'si veya adı
  };

  const [formData, setFormData] = useState(initialFormState);

  // Modal Açılış Mantığı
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
    // Zorunlu alan kontrolü (*)
    if (!formData.programName) {
      alert("Lütfen program adını giriniz.");
      return;
    }
    if (!formData.skillLevel) {
      alert("Lütfen kullanım becerisini seçiniz.");
      return;
    }

    onSave(formData);
  };

  return (
    <EditModal
      title={
        initialData
          ? "Bilgisayar Programını Düzenle"
          : "Bilgisayar Programları Ekle"
      }
      saveText={initialData ? "Güncelle" : "Ekle"}
      isOpen={isOpen}
      onClose={onClose}
      onSave={handleSave}
    >
      <div className="space-y-4">
        {/* Program Adı */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Program Adı <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            placeholder="Program Adı"
            value={formData.programName}
            onChange={(e) =>
              setFormData({ ...formData, programName: e.target.value })
            }
          />
        </div>

        {/* Kullanım Becerisi Select */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Kullanım Becerisi
          </label>
          <select
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            value={formData.skillLevel}
            onChange={(e) =>
              // Value'yu sayısal (ID) olarak tutmak istersen parseInt kullan
              setFormData({ ...formData, skillLevel: parseInt(e.target.value) })
            }
          >
            <option value="">Seçiniz</option>
            {skillLevels.map((level) => (
              <option key={level.id} value={level.id}>
                {level.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </EditModal>
  );
};

export default ComputerProgramModal;
