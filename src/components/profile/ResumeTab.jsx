import { FiUser, FiDownload } from "react-icons/fi";
import {
  formatDate,
  getGender,
  getMilitaryStatus,
  getYesNo,
  getWorkingStatus,
  getMaritalStatus,
  getBloodGroup,
  getLanguageLevel,
} from "@/lib/formatter";
import Button from "../ui/Button";
import { useRouter } from "next/navigation";

const InfoRow = ({ label, value }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4 border-b border-gray-100 dark:border-gray-800 last:border-0">
    <dt className="font-medium text-gray-500 dark:text-gray-400">{label}</dt>
    <dd className="col-span-2 font-semibold text-gray-900 dark:text-white">
      {value || "-"}
    </dd>
  </div>
);

const TableWrapper = ({ headers, children }) => (
  <div className="overflow-x-auto my-4 border border-gray-200 dark:border-gray-700 rounded-lg">
    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
      <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
        <tr>
          {headers.map((h, i) => (
            <th key={i} className="px-6 py-3">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

const ResumeField = ({ field, candidate: c, cvList }) => {
  const fid = field.fieldId;

  switch (fid) {
    case 1:
      return <InfoRow label="Ad" value={c?.name} />;
    case 2:
      return <InfoRow label="Soyad" value={c?.surname} />;
    case 3:
      return <InfoRow label="Kimlik Numarası" value={c?.identityNumber} />;
    case 4:
      return <InfoRow label="E-Posta" value={c?.emailAddress} />;
    case 5:
      return <InfoRow label="Telefon" value={c?.phoneNumber} />;
    case 6:
      return <InfoRow label="Cinsiyet" value={getGender(c?.gender)} />;
    case 7:
      return <InfoRow label="Doğum Tarihi" value={formatDate(c?.birthDate)} />;
    case 10:
      return (
        <div className="py-4 border-b border-gray-100 dark:border-gray-800">
          <dt className="font-medium text-gray-500 dark:text-gray-400 mb-2">
            Mezuniyet Bilgileri
          </dt>
          {c?.candidateUniverstySections?.length > 0 ? (
            <TableWrapper headers={["Okul", "Bölüm", "Başlangıç", "Bitiş"]}>
              {c.candidateUniverstySections.map((u, i) => (
                <tr
                  key={i}
                  className="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
                >
                  <td className="px-6 py-4">{u.school}</td>
                  <td className="px-6 py-4">
                    {u.universtySectionId === 10000
                      ? u.universtySectionNameOther
                      : u.universtySectionName}
                  </td>
                  <td className="px-6 py-4">{formatDate(u.startingDate)}</td>
                  <td className="px-6 py-4">
                    {u.isContinue ? "Devam Ediyor" : formatDate(u.endDate)}
                  </td>
                </tr>
              ))}
            </TableWrapper>
          ) : (
            <span className="text-gray-400 text-sm">Bilgi yok</span>
          )}
        </div>
      );
    case 14:
      if (c?.gender !== 1) return null;
      return (
        <>
          <InfoRow
            label="Askerlik Durumu"
            value={getMilitaryStatus(c?.military)}
          />
          {c?.military === 1 && (
            <InfoRow
              label="Tecil Tarihi"
              value={formatDate(c?.militaryDefermentDate)}
            />
          )}
          {c?.military === 2 && (
            <InfoRow
              label="Muafiyet Açıklaması"
              value={c?.militaryExempDescription}
            />
          )}
        </>
      );
    case 11:
      return <InfoRow label="Sürücü Belgesi" value={c?.drivingLicenses} />;
    case 15:
      return <InfoRow label="Şehir" value={c?.provinceName} />;
    case 16:
      return <InfoRow label="İlçe" value={c?.districtName} />;
    case 12:
      return <InfoRow label="Adres" value={c?.address} />;

    case 13:
      const displayCvList = cvList?.length > 0 ? cvList : c?.candidateCvFiles;

      return (
        <div className="py-4 border-b border-gray-100 dark:border-gray-800">
          <dt className="font-medium text-gray-500 dark:text-gray-400 mb-2">
            Yüklü CV&apos;ler
          </dt>
          {displayCvList?.length > 0 ? (
            <div className="flex flex-col gap-2">
              {displayCvList.map((file, i) => (
                <a
                  key={i}
                  href={file.path}
                  target="_blank"
                  className="flex items-center gap-2 text-blue-600 hover:underline"
                >
                  <FiDownload /> {file.name}
                </a>
              ))}
            </div>
          ) : (
            <span className="text-gray-400 text-sm">Dosya yok</span>
          )}
        </div>
      );

    case 17:
      return (
        <InfoRow
          label="Çalışma Durumu"
          value={getWorkingStatus(c?.isWorking)}
        />
      );
    case 18:
      return (
        <div className="py-4 border-b border-gray-100 dark:border-gray-800">
          <dt className="font-medium text-gray-500 dark:text-gray-400 mb-2">
            Yabancı Dil
          </dt>
          {c?.candidateLanguages?.length > 0 ? (
            <TableWrapper headers={["Dil", "Okuma", "Yazma", "Konuşma"]}>
              {c.candidateLanguages.map((l, i) => (
                <tr
                  key={i}
                  className="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
                >
                  <td className="px-6 py-4 font-medium">{l.language}</td>
                  <td className="px-6 py-4">
                    {getLanguageLevel(l.languageReading)}
                  </td>
                  <td className="px-6 py-4">
                    {getLanguageLevel(l.languageWriting)}
                  </td>
                  <td className="px-6 py-4">
                    {getLanguageLevel(l.languageSpeaking)}
                  </td>
                </tr>
              ))}
            </TableWrapper>
          ) : (
            <span className="text-gray-400 text-sm">Bilgi yok</span>
          )}
        </div>
      );
    case 19:
      return (
        <>
          <InfoRow
            label="Engellilik Durumu"
            value={
              c?.isHandicap === 1
                ? "Yok"
                : c?.isHandicap === 0
                  ? "Var"
                  : "Belirtilmedi"
            }
          />
          {c?.isHandicap === 0 && c?.candidateHandicaps?.length > 0 && (
            <div className="py-2">
              <TableWrapper headers={["Derece", "Açıklama"]}>
                {c.candidateHandicaps.map((h, i) => (
                  <tr key={i} className="bg-white dark:bg-gray-800">
                    <td className="px-6 py-4">{h.phase}. Derece</td>
                    <td className="px-6 py-4">{h.description}</td>
                  </tr>
                ))}
              </TableWrapper>
            </div>
          )}
        </>
      );
    case 20:
      return (
        <InfoRow
          label="Sağlık Sorunu"
          value={c?.isHealt === 0 ? c?.healthProblem : "Yok"}
        />
      );
    case 21:
      return (
        <InfoRow
          label="Sabıka Kaydı"
          value={
            c?.isDisability === 0 ? c?.criminalConvictionInformation : "Yok"
          }
        />
      );
    case 22:
      return (
        <div className="py-4 border-b border-gray-100 dark:border-gray-800">
          <dt className="font-medium text-gray-500 dark:text-gray-400 mb-2">
            İş Deneyimleri
          </dt>
          {c?.candidateExperiences?.length > 0 ? (
            <TableWrapper
              headers={["Firma", "Pozisyon", "Tarih", "Ayrılma Nedeni"]}
            >
              {c.candidateExperiences.map((e, i) => (
                <tr
                  key={i}
                  className="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
                >
                  <td className="px-6 py-4 font-bold">{e.institution}</td>
                  <td className="px-6 py-4">{e.position}</td>
                  <td className="px-6 py-4">
                    {formatDate(e.entryDate)} -{" "}
                    {e.leaveDate ? formatDate(e.leaveDate) : "Devam Ediyor"}
                  </td>
                  <td className="px-6 py-4">{e.leaveReason}</td>
                </tr>
              ))}
            </TableWrapper>
          ) : (
            <span className="text-gray-400 text-sm">Bilgi yok</span>
          )}
        </div>
      );
    case 24:
      return (
        <div className="py-4 border-b border-gray-100 dark:border-gray-800">
          <dt className="font-medium text-gray-500 dark:text-gray-400 mb-2">
            Referanslar
          </dt>
          {c?.candidateReferences?.length > 0 ? (
            <TableWrapper headers={["Kurum", "Ad Soyad", "Telefon"]}>
              {c.candidateReferences.map((r, i) => (
                <tr
                  key={i}
                  className="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
                >
                  <td className="px-6 py-4">{r.institution}</td>
                  <td className="px-6 py-4">{r.fullName}</td>
                  <td className="px-6 py-4">{r.phoneNumber}</td>
                </tr>
              ))}
            </TableWrapper>
          ) : (
            <span className="text-gray-400 text-sm">Bilgi yok</span>
          )}
        </div>
      );
    case 25:
      return (
        <div className="py-4 border-b border-gray-100 dark:border-gray-800">
          <dt className="font-medium text-gray-500 dark:text-gray-400 mb-2">
            Kurs & Sertifikalar
          </dt>
          {c?.candidateCourseTrainingAndCertificate?.length > 0 ? (
            <TableWrapper headers={["Adı", "Konusu", "Tarih", "Süre"]}>
              {c.candidateCourseTrainingAndCertificate.map((ct, i) => (
                <tr
                  key={i}
                  className="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
                >
                  <td className="px-6 py-4">{ct.name}</td>
                  <td className="px-6 py-4">{ct.subject}</td>
                  <td className="px-6 py-4">{formatDate(ct.date)}</td>
                  <td className="px-6 py-4">{ct.time}</td>
                </tr>
              ))}
            </TableWrapper>
          ) : (
            <span className="text-gray-400 text-sm">Bilgi yok</span>
          )}
        </div>
      );
    case 26:
      return (
        <div className="py-4 border-b border-gray-100 dark:border-gray-800">
          <dt className="font-medium text-gray-500 dark:text-gray-400 mb-2">
            Bilgisayar Bilgisi
          </dt>
          {c?.candidateComputerPrograms?.length > 0 ? (
            <TableWrapper headers={["Program", "Seviye"]}>
              {c.candidateComputerPrograms.map((cp, i) => (
                <tr
                  key={i}
                  className="bg-white border-b dark:bg-gray-800 dark:border-gray-700"
                >
                  <td className="px-6 py-4">{cp.programName}</td>
                  <td className="px-6 py-4">{getLanguageLevel(cp.useSkill)}</td>
                </tr>
              ))}
            </TableWrapper>
          ) : (
            <span className="text-gray-400 text-sm">Bilgi yok</span>
          )}
        </div>
      );
    case 27:
      return <InfoRow label="Ön Yazı" value={c?.coverLetter} />;
    case 28:
      return <InfoRow label="Seyahat Engeli" value={getYesNo(c?.isTravel)} />;
    case 29:
      return <InfoRow label="Maaş Beklentisi" value={c?.salaryExpectation} />;
    case 30:
      return (
        <InfoRow label="Medeni Durum" value={getMaritalStatus(c?.isMarial)} />
      );
    case 31:
      return <InfoRow label="Doğum Yeri" value={c?.yourPlaceOfBirth} />;
    case 32:
      return <InfoRow label="Uyruk" value="T.C." />;
    case 33:
      return (
        <InfoRow label="Sigara Kullanımı" value={getYesNo(c?.isSmoking)} />
      );
    case 34:
      return <InfoRow label="Kaynak" value={c?.sourceName} />;
    case 35:
      return <InfoRow label="Açıklama" value={c?.description} />;
    case 36:
      if (c?.isSourceConsultancy)
        return <InfoRow label="Firma Adı" value={c?.firmName} />;
      return null;
    case 38:
      return (
        <InfoRow
          label="Maaş Sayısı"
          value={
            c?.salaryCount === 1
              ? "12"
              : c?.salaryCount === 2
                ? "14"
                : c?.salaryCount === 3
                  ? "16"
                  : "-"
          }
        />
      );
    case 40:
      return (
        <InfoRow label="Firmada Tanıdık" value={getYesNo(c?.isAnyoneCompany)} />
      );
    case 41:
      return <InfoRow label="Tanıdık Adı" value={c?.relativeName} />;
    case 42:
      return <InfoRow label="Tanıdık Derecesi" value={c?.relativePhone} />;
    case 43:
      return <InfoRow label="Boy" value={c?.lenght} />;
    case 44:
      return <InfoRow label="Kilo" value={c?.weight} />;
    case 45:
      return (
        <InfoRow
          label="Geçmiş Ameliyat"
          value={getYesNo(c?.isPreviousSurgey)}
        />
      );
    case 46:
      return <InfoRow label="Renk Körlüğü" value={getYesNo(c?.isColor)} />;
    case 47:
      return <InfoRow label="Acil Durum Kişisi" value={c?.referanceName} />;
    case 48:
      return <InfoRow label="Acil Durum Tel" value={c?.referancePhone} />;
    case 49:
      return (
        <InfoRow
          label="Baba Durumu"
          value={c?.isFatherAlive ? "Sağ" : "Vefat"}
        />
      );
    case 50:
      return <InfoRow label="Baba Adı" value={c?.fatherName} />;
    case 51:
      return <InfoRow label="Baba Tel" value={c?.fatherPhone} />;
    case 52:
      return <InfoRow label="Baba D.Tarihi" value={c?.fatherBirthDate} />;
    case 53:
      return (
        <InfoRow
          label="Anne Durumu"
          value={c?.isMotherAlive ? "Sağ" : "Vefat"}
        />
      );
    case 54:
      return <InfoRow label="Anne Adı" value={c?.motherName} />;
    case 55:
      return <InfoRow label="Anne Tel" value={c?.motherPhone} />;
    case 56:
      return <InfoRow label="Anne D.Tarihi" value={c?.motherBirthDate} />;
    case 57:
      return (
        <InfoRow
          label="Ebeveyn Beraberliği"
          value={getYesNo(c?.isParentTogether)}
        />
      );
    case 58:
      return <InfoRow label="Kardeş Sayısı" value={c?.otherSiblings} />;
    case 60:
      return <InfoRow label="Eş Mesleği" value={c?.partnerJob} />;
    case 61:
      return <InfoRow label="Çocuk Sayısı" value={c?.numberChildren} />;
    case 62:
      return <InfoRow label="Hobiler" value={c?.hobbies} />;
    case 63:
      return <InfoRow label="Takım Oyuncusu" value={c?.teamPlayer} />;
    case 80:
      return (
        <InfoRow label="Daha Önce Mülakat" value={c?.examInterviewCompany} />
      );
    case 81:
      return (
        <>
          <InfoRow label="Gönüllü Çalışma" value={getYesNo(c?.isVoluntary)} />
          {c?.isVoluntary && (
            <InfoRow label="Gönüllü Yeri" value={c?.eventPointNameCompany} />
          )}
        </>
      );
    case 82:
      return (
        <InfoRow
          label="İlgi Çekici Etken"
          value={c?.interestingFactorCompany}
        />
      );
    case 83:
      return (
        <InfoRow
          label="Katkılarınız"
          value={c?.skillAbilityExperienceCompany}
        />
      );
    case 84:
      return <InfoRow label="Gelecek Planları" value={c?.planFutureCompany} />;
    case 87:
      return <InfoRow label="Emeklilik" value={getYesNo(c?.isRetired)} />;
    case 95:
      return <InfoRow label="Kan Grubu" value={getBloodGroup(c?.bloodGroup)} />;
    case 96:
      return <InfoRow label="Beden" value={c?.bodySize} />;
    case 97:
      return <InfoRow label="Ayak No" value={c?.shoeSize} />;
    case 98:
      return <InfoRow label="Kafa Ölçüsü" value={c?.headSize} />;
    case 99:
      return <InfoRow label="Eldiven Ölçüsü" value={c?.gloveSize} />;
    case 101:
      return <InfoRow label="Tercih Edilen Adres" value={c?.firstDayAddress} />;

    default:
      return null;
  }
};

const ResumeTab = ({ candidate, formFields, cvList }) => {
  const router = useRouter();
  return (
    <div className="relative p-7">
      <div className="sticky top-0 z-20 bg-white dark:bg-[#1E1E2D] flex justify-between items-center mb-8 border-b border-gray-100 dark:border-gray-800 pb-4 pt-2">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <FiUser className="text-green-500" /> Özgeçmiş Detayları
        </h2>
        <Button
          onClick={() => router.push("/mypages/edit")}
          className="px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-semibold shadow-lg shadow-green-500/30 transition-all"
        >
          Özgeçmiş Güncelle
        </Button>
      </div>

      <dl className="space-y-1">
        {formFields && formFields.length > 0 ? (
          formFields.map((field, idx) => (
            <ResumeField
              key={idx}
              field={field}
              candidate={candidate}
              cvList={cvList}
            />
          ))
        ) : (
          <p className="text-gray-500 text-center py-10">
            Görüntülenecek bilgi bulunamadı.
          </p>
        )}
      </dl>
    </div>
  );
};

export default ResumeTab;
