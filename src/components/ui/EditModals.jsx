import { FiX, FiSave } from "react-icons/fi";

const EditModal = ({
  title,
  isOpen,
  onClose,
  onSave,
  loading = false,
  saveText = "Kaydet",
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-opacity">
      <div className="bg-white dark:bg-[#1E1E2D] rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700 shrink-0">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-500 transition-colors"
          >
            <FiX size={24} />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto">{children}</div>

        <div className="p-6 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-3 shrink-0 bg-gray-50 dark:bg-[#1E1E2D] rounded-b-xl">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700 rounded-lg transition disabled:opacity-50"
          >
            Vazgeç
          </button>
          <button
            onClick={onSave}
            disabled={loading}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center gap-2 shadow-lg shadow-green-500/30 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              "İşleniyor..."
            ) : (
              <>
                <FiSave /> {saveText}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditModal;
