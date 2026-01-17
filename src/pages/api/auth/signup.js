import api from "@/lib/axios";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  try {
    const {
      name,
      surname,
      phone,
      email,
      password,
      passwordConfirm,
      customerId,
    } = req.body;

    const backendPayload = {
      Name: name,
      LastName: surname,
      NumberPhone: phone,
      EmailAddress: email,
      Password: password,
      PasswordConfirmation: passwordConfirm,
      CustomerId: parseInt(customerId),
    };

    const response = await api.post(
      "/Advert/LoginSaveCandidate",
      backendPayload
    );

    return res.status(200).json(response.data);
  } catch (error) {
    console.error("Signup API Error:", error.response?.data || error.message);

    const errorMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      "Kayıt işlemi sırasında bir hata oluştu.";

    return res
      .status(error.response?.status || 500)
      .json({ message: errorMessage });
  }
}
