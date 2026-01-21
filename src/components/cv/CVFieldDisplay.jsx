// CV Field Display Component
export const CVFieldDisplay = ({ field, candidate }) => {
  const { fieldId } = field;

  // Helper function for date formatting
  const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("tr-TR");
  };

  // Helper for language level
  const getLanguageLevel = (level) => {
    switch (level) {
      case 0:
        return "Başlangıç";
      case 1:
        return "Orta";
      case 2:
        return "İyi";
      case 3:
        return "İleri";
      default:
        return "";
    }
  };

  // Helper for computer skill level
  const getSkillLevel = (level) => {
    switch (level) {
      case 0:
        return "Başlangıç";
      case 1:
        return "Orta";
      case 2:
        return "İyi";
      case 3:
        return "Uzman";
      default:
        return "";
    }
  };

  // Render based on fieldId
  switch (fieldId) {
    case 1: // Name
      return candidate.name ? (
        <FieldRow label="Ad" value={candidate.name} />
      ) : null;

    case 2: // Surname
      return candidate.surname ? (
        <FieldRow label="Soyad" value={candidate.surname} />
      ) : null;

    case 3: // ID Number
      return candidate.identityNumber ? (
        <FieldRow label="Kimlik Numarası" value={candidate.identityNumber} />
      ) : null;

    case 4: // Email
      return candidate.emailAddress ? (
        <FieldRow label="E-Posta" value={candidate.emailAddress} />
      ) : null;

    case 5: // Phone
      return candidate.phoneNumber ? (
        <FieldRow label="Telefon" value={candidate.phoneNumber} />
      ) : null;

    case 6: // Gender
      if (!candidate.gender) return null;
      const genderText =
        candidate.gender === 1
          ? "Erkek"
          : candidate.gender === 2
            ? "Kadın"
            : "";
      return <FieldRow label="Cinsiyet" value={genderText} />;

    case 7: // Birth Date
      return candidate.birthDate ? (
        <FieldRow
          label="Doğum Tarihi"
          value={formatDate(candidate.birthDate)}
        />
      ) : null;

    case 10: // Education
      if (!candidate.candidateUniverstySections?.length) return null;
      return (
        <div className="mb-7">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Mezuniyet Bilgisi
          </label>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Okul
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Bölüm
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Başlangıç
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Bitiş
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {candidate.candidateUniverstySections
                  .filter((edu) => !edu.isDeleted)
                  .map((edu, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {edu.school || ""}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {edu.universtySectionId === 10000
                          ? edu.universtySectionNameOther
                          : edu.universtySectionName || ""}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {formatDate(edu.startingDate)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {edu.isContinue
                          ? "Devam Ediyor"
                          : formatDate(edu.endDate)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    case 11: // Driver's License
      return candidate.drivingLicenses ? (
        <FieldRow label="Sürücü Belgesi" value={candidate.drivingLicenses} />
      ) : null;

    case 12: // Address
      return candidate.address ? (
        <FieldRow label="Adres" value={candidate.address} />
      ) : null;

    case 13: // CV Files
      if (!candidate.CV?.length) return null;
      return (
        <div className="mb-7">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            CV Dosyaları
          </label>
          <div className="space-y-2">
            {candidate.CV.map((cv, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
              >
                <svg
                  className="w-5 h-5 text-green-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <a
                  href={cv.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex-1"
                >
                  {cv.name}
                </a>
              </div>
            ))}
          </div>
        </div>
      );

    case 14: // Military Status (only for males)
      if (candidate.gender !== 1) return null;
      const militaryStatus =
        candidate.military === 0
          ? "Yapılmadı"
          : candidate.military === 1
            ? "Tecilli"
            : candidate.military === 2
              ? "Muaf"
              : candidate.military === 3
                ? "Yapıldı"
                : "";
      return <FieldRow label="Askerlik Durumu" value={militaryStatus} />;

    case 15: // Province
      return candidate.provinceName ? (
        <FieldRow label="Şehir" value={candidate.provinceName} />
      ) : null;

    case 16: // District
      return candidate.districtName ? (
        <FieldRow label="İlçe" value={candidate.districtName} />
      ) : null;

    case 17: // Working Status
      const workingStatus =
        candidate.isWorking === true
          ? "Çalışıyor"
          : candidate.isWorking === false
            ? "Çalışmıyor"
            : "Belirtilmedi";
      return <FieldRow label="Çalışma Durumu" value={workingStatus} />;

    case 18: // Languages
      if (!candidate.candidateLanguages?.length) return null;
      return (
        <div className="mb-7">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Yabancı Dil
          </label>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Dil
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Okuma
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Yazma
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Konuşma
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {candidate.candidateLanguages
                  .filter((lang) => !lang.isDeleted)
                  .map((lang, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {lang.language}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {getLanguageLevel(lang.languageReading)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {getLanguageLevel(lang.languageWriting)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {getLanguageLevel(lang.languageSpeaking)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    case 22: // Experience
      if (!candidate.candidateExperiences?.length) return null;
      return (
        <div className="mb-7">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Deneyim
          </label>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Şirket
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Pozisyon
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Tarih
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Ayrılma Nedeni
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {candidate.candidateExperiences
                  .filter((exp) => !exp.isDeleted)
                  .map((exp, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {exp.institution}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {exp.position}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {formatDate(exp.entryDate)} -{" "}
                        {exp.leaveDate
                          ? formatDate(exp.leaveDate)
                          : "Devam Ediyor"}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {exp.leaveReason || ""}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    case 24: // References
      if (!candidate.candidateReferences?.length) return null;
      return (
        <div className="mb-7">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Referanslar
          </label>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Kurum
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Ad Soyad
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Telefon
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {candidate.candidateReferences
                  .filter((ref) => !ref.isDeleted)
                  .map((ref, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {ref.institution}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {ref.fullName}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {ref.phoneNumber}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    case 25: // Certifications
      if (!candidate.candidateCourseTrainingAndCertificate?.length) return null;
      return (
        <div className="mb-7">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Kurs, Eğitim ve Sertifika
          </label>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Adı
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Konusu
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Tarih
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Süre
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {candidate.candidateCourseTrainingAndCertificate
                  .filter((cert) => !cert.isDeleted)
                  .map((cert, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {cert.name}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {cert.subject}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {formatDate(cert.date)}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {cert.time}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    case 26: // Computer Programs
      if (!candidate.candidateComputerPrograms?.length) return null;
      return (
        <div className="mb-7">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Bilgisayar Programları
          </label>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Program
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                    Seviye
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {candidate.candidateComputerPrograms
                  .filter((prog) => !prog.isDeleted)
                  .map((prog, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {prog.programName}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                        {getSkillLevel(prog.useSkill)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    case 29: // Salary Expectation
      return candidate.salaryExpectation &&
        candidate.salaryExpectation !== "undefined-undefined" ? (
        <FieldRow label="Maaş Beklentisi" value={candidate.salaryExpectation} />
      ) : null;

    case 30: // Marital Status
      const maritalStatus =
        candidate.isMarial === true
          ? "Evli"
          : candidate.isMarial === false
            ? "Bekar"
            : "Belirtilmedi";
      return <FieldRow label="Medeni Durum" value={maritalStatus} />;

    case 31: // Birthplace
      return candidate.yourPlaceOfBirth ? (
        <FieldRow label="Doğum Yeri" value={candidate.yourPlaceOfBirth} />
      ) : null;

    default:
      return null;
  }
};

// Simple field row component
const FieldRow = ({ label, value }) => (
  <div className="mb-3">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <div className="md:col-span-2">
        <span className="text-sm text-gray-900 dark:text-gray-100">
          {value}
        </span>
      </div>
    </div>
  </div>
);
