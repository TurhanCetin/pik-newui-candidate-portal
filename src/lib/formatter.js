export const getGender = (val) =>
  val === 1 ? "Erkek" : val === 2 ? "Kadın" : "-";

export const getMilitaryStatus = (val) => {
  const map = { 0: "Yapılmadı", 1: "Tecilli", 2: "Muaf", 3: "Yapıldı" };
  return map[val] || "-";
};

export const getYesNo = (val) =>
  val === true ? "Evet" : val === false ? "Hayır" : "Belirtilmedi";

export const getWorkingStatus = (val) =>
  val === false ? "Çalışmıyor" : val === true ? "Çalışıyor" : "Belirtilmedi";

export const getMaritalStatus = (val) =>
  val === true ? "Evli" : val === false ? "Bekar" : "Belirtilmedi";

export const getBloodGroup = (val) => {
  const groups = [
    "AB Rh+",
    "AB Rh-",
    "A Rh+",
    "A Rh-",
    "B Rh+",
    "B Rh-",
    "O Rh+",
    "O Rh-",
  ];
  return groups[val] || "";
};

export const getLanguageLevel = (val) => {
  const levels = ["Başlangıç", "Orta", "İyi", "İleri"];
  return levels[val] || "-";
};

export const formatDate = (dateString) => {
  if (!dateString) return "";
  return new Date(dateString).toLocaleDateString("tr-TR");
};
