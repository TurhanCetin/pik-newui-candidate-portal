import {
  FiBriefcase,
  FiMapPin,
  FiCalendar,
  FiClock,
  FiFileText,
  FiDownload,
  FiTrash2,
} from "react-icons/fi";
import { formatDate } from "@/lib/formatter";

export const ApplicationsTab = ({ applications }) => (
  <div className="p-6 md:p-9">
    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
      <FiBriefcase className="text-blue-500" /> Başvurduğum İlanlar
    </h2>
    {applications.length === 0 ? (
      <div className="text-center py-16 bg-gray-50 dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
        <p className="text-gray-500">Henüz bir başvuru yapmadınız.</p>
      </div>
    ) : (
      <div className="grid gap-4">
        {applications.map((app) => (
          <div
            key={app.advertId}
            className="flex flex-col md:flex-row items-start md:items-center justify-between p-5 border border-gray-200 dark:border-gray-700 rounded-xl hover:shadow-md transition-shadow bg-white dark:bg-gray-800"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center font-bold text-lg">
                {app.advertTitle?.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {app.advertTitle}
                </h3>
                <div className="flex gap-4 text-xs text-gray-500 mt-1">
                  <span className="flex items-center gap-1">
                    <FiMapPin /> {app.advertCityName}
                  </span>
                  <span className="flex items-center gap-1">
                    <FiCalendar /> {formatDate(app.insertDateTime)}
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-4 md:mt-0 flex gap-2">
              <button className="btn-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-md text-sm transition">
                İncele
              </button>
              <button className="btn-xs bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-md text-sm transition">
                Geri Çek
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

// --- MÜLAKATLAR SEKMESİ ---
export const InterviewsTab = ({ interviews }) => (
  <div className="p-6 md:p-9">
    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
      <FiClock className="text-purple-500" /> Mülakatlarım
    </h2>
    {!interviews || interviews.length === 0 ? (
      <div className="text-center py-16 bg-gray-50 dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
        <p className="text-gray-500">Aktif mülakat kaydınız bulunmuyor.</p>
      </div>
    ) : (
      <div className="grid gap-4">
        {interviews.map((interview) => (
          <div
            key={interview.id}
            className="p-5 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800"
          >
            <div className="flex justify-between flex-wrap gap-4">
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Tarih</div>
                <div className="font-semibold">
                  {formatDate(interview.interviewDate)}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Saat</div>
                <div className="font-semibold">
                  {interview.interviewStart} - {interview.interviewEnd}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Tür</div>
                <div className="font-semibold">
                  {interview.staffInterviewType === 1
                    ? "İK Mülakatı"
                    : interview.staffInterviewType === 2
                      ? "Teknik Mülakat"
                      : "Yönetici Mülakatı"}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-sm text-gray-500">Durum</div>
                <div>
                  {interview.isAdvertCandidate === 1 ? (
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-bold">
                      Kabul Edildi
                    </span>
                  ) : interview.isAdvertCandidate === 2 ? (
                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">
                      Reddedildi
                    </span>
                  ) : (
                    <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-bold">
                      Bekliyor
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

export const DocumentsTab = ({ documents }) => (
  <div className="p-6 md:p-9">
    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
      <FiFileText className="text-orange-500" /> Evraklarım
    </h2>

    {!documents || !Array.isArray(documents) || documents.length === 0 ? (
      <div className="text-center py-16 bg-gray-50 dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
        <p className="text-gray-500">Yüklü evrak bulunmuyor.</p>
      </div>
    ) : (
      <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-200 uppercase text-xs">
            <tr>
              <th className="px-6 py-3">Doküman Adı</th>
              <th className="px-6 py-3">Yükleme Tarihi</th>
              <th className="px-6 py-3 text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {documents?.map((docGroup) =>
              docGroup.documents?.map((subDoc) => (
                <tr
                  key={subDoc.id}
                  className="bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                    {subDoc.name}
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {formatDate(subDoc.uploadDate)}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      className="text-blue-600 hover:text-blue-800 p-1"
                      title="İndir"
                    >
                      <FiDownload size={18} />
                    </button>
                    <button
                      className="text-red-500 hover:text-red-700 p-1"
                      title="Sil"
                    >
                      <FiTrash2 size={18} />
                    </button>
                  </td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    )}
  </div>
);
