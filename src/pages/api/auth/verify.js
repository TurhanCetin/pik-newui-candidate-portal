import api from "@/lib/axios";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  try {
    const { code, saveCandidateId, customerId } = req.body;

    const backendPayload = {
      Code: code,
      SaveCandidateId: parseInt(saveCandidateId),
      CustomerId: parseInt(customerId),
    };

    console.log("Verify Giden Veri:", backendPayload);

    const response = await api.post("/Advert/CodeApproveEmail", backendPayload);

    console.log("Verify Gelen Cevap:", response.data);

    return res.status(200).json(response.data);
  } catch (error) {
    console.error("Verify API Error:", error.response?.data || error.message);

    const errorMessage =
      error.response?.data?.message ||
      error.response?.data?.description ||
      "Doğrulama işlemi başarısız.";

    return res
      .status(error.response?.status || 500)
      .json({ message: errorMessage });
  }
}
