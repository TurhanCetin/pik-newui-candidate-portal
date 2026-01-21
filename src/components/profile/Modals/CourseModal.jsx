/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import EditModal from "@/components/ui/EditModals";

const CourseModal = ({ isOpen, onClose, onSave, initialData }) => {
  const initialFormState = {
    name: "",
    topic: "",
    date: "",
    duration: 0,
  };

  const [formData, setFormData] = useState(initialFormState);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          ...initialData,
          // Tarih formatı kontrolü
          date: initialData.date ? initialData.date.split("T")[0] : "",
        });
      } else {
        setFormData(initialFormState);
      }
    }
  }, [isOpen, initialData]);

  const handleSave = () => {
    if (!formData.name) {
      alert("Lütfen eğitim/sertifika adını giriniz.");
      return;
    }
    onSave(formData);
  };

  return (
    <EditModal
      title={
        initialData
          ? "Kurs/Sertifika Düzenle"
          : "Kurs, Eğitim ve Sertifika Ekle"
      }
      saveText={initialData ? "Güncelle" : "Ekle"}
      isOpen={isOpen}
      onClose={onClose}
      onSave={handleSave}
    >
      <div className="space-y-4">
        {/* Adı */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Adı <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            placeholder="Örn: React Native Eğitimi"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>

        {/* Konusu */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Konusu
          </label>
          <input
            type="text"
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            placeholder="Örn: Mobil Uygulama Geliştirme"
            value={formData.topic}
            onChange={(e) =>
              setFormData({ ...formData, topic: e.target.value })
            }
          />
        </div>

        {/* Tarihi */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Tarihi
          </label>
          <input
            type="date"
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          />
        </div>

        {/* Süresi */}
        <div className="form-group">
          <label className="block mb-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
            Süresi (Saat)
          </label>
          <input
            type="number"
            min="0"
            className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#151521] text-gray-900 dark:text-white p-2.5 rounded-lg focus:ring-2 focus:ring-green-500 outline-none transition"
            value={formData.duration}
            onChange={(e) =>
              setFormData({ ...formData, duration: parseInt(e.target.value) })
            }
          />
        </div>
      </div>
    </EditModal>
  );
};

export default CourseModal;
