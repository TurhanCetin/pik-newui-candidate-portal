// components/profile/ProfileHeader.js
import Image from "next/image";
import { FiPhone, FiMail, FiMapPin, FiTrash2 } from "react-icons/fi";

const tabs = [
  { id: 0, name: "Özgeçmişim" },
  { id: 1, name: "Başvurduğum İlanlar" },
  { id: 2, name: "Mülakatlar" },
  { id: 3, name: "Evraklarım" },
];

const ProfileHeader = ({ candidate, activeTab, setActiveTab }) => {
  return (
    <div className="bg-white dark:bg-[#1E1E2D] rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="p-6 md:p-9">
        <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
          <div className="shrink-0">
            <div className="relative w-24 h-24">
              <Image
                src={candidate?.image || "/userImage.png"}
                alt={candidate?.displayName}
                width={96}
                height={96}
                className="w-full h-full rounded-lg object-cover border border-gray-200 dark:border-gray-600 shadow-sm"
                onError={(e) => {
                  e.target.src = "/userImage.png";
                }}
              />
            </div>
          </div>

          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              {candidate?.displayName}
            </h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-gray-500 dark:text-gray-400">
              {candidate?.phoneNumber && (
                <div className="flex items-center gap-1.5">
                  <FiPhone className="text-gray-400" /> {candidate.phoneNumber}
                </div>
              )}
              {candidate?.emailAddress && (
                <div className="flex items-center gap-1.5">
                  <FiMail className="text-gray-400" /> {candidate.emailAddress}
                </div>
              )}
              {candidate?.provinceName && (
                <div className="flex items-center gap-1.5">
                  <FiMapPin className="text-gray-400" />{" "}
                  {candidate.provinceName}
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              className="btn btn-sm btn-light-danger text-red-500 hover:bg-red-50 px-4 py-2 rounded-lg font-medium transition"
              title="Hesabı Sil"
            >
              <FiTrash2 size={18} />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-t border-gray-200 dark:border-gray-700 mt-8 -mx-6 md:-mx-9 px-6 md:px-9 pt-2">
          <div className="flex overflow-x-auto scrollbar-hide gap-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-4 font-semibold text-sm whitespace-nowrap transition-all border-b-2 ${
                  activeTab === tab.id
                    ? "border-green-500 text-green-600 dark:text-green-400"
                    : "border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200"
                }`}
              >
                {tab.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;
