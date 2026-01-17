/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import axios from "axios";
import AuthLayout from "@/layouts/AuthLayout";
import Form from "@/components/ui/Form";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { FiLoader, FiAlertCircle, FiCheckCircle } from "react-icons/fi";

const VerifyOtp = () => {
  const router = useRouter();
  const { settings } = useSelector((state) => state.portal);

  const [email, setEmail] = useState("");
  const [saveCandidateId, setSaveCandidateId] = useState(null);

  const [otpCode, setOtpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // Session Storage'dan verileri çek
    const storedEmail = sessionStorage.getItem("otp_email");
    const storedId = sessionStorage.getItem("otp_token");

    if (storedEmail && storedId) {
      setEmail(storedEmail);
      setSaveCandidateId(storedId);
    } else {
      // Veri yoksa signup'a geri at
      router.push("/signup");
    }
  }, [router]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setError(null);

    if (!otpCode || otpCode.length < 4) {
      setError("Lütfen geçerli bir kod giriniz.");
      return;
    }

    setLoading(true);

    try {
      await axios.post("/api/auth/verify", {
        code: otpCode,
        saveCandidateId: saveCandidateId,
        customerId: settings.customerId,
      });

      setSuccess(true);

      sessionStorage.removeItem("otp_email");
      sessionStorage.removeItem("otp_token");

      setTimeout(() => {
        router.push("/login?verified=true");
      }, 2000);
    } catch (err) {
      const msg = err.response?.data?.message || "Doğrulama kodu hatalı.";
      setError(msg);
      setLoading(false);
    }
  };

  if (!settings) return null;
  if (!email) return null;

  return (
    <AuthLayout>
      <div className="text-center lg:text-left space-y-3">
        <h1 className="text-3xl font-extrabold text-pikGrayDark dark:text-pikWhite tracking-tight">
          Doğrulama Kodu
        </h1>
        <p className="text-pikBody font-medium text-sm md:text-base leading-relaxed">
          Lütfen <span className="font-bold text-pikPrimary">{email}</span>{" "}
          adresine gönderilen doğrulama kodunu giriniz.
        </p>
      </div>

      {error && (
        <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm p-4 rounded-xl flex items-center gap-2 animate-pulse">
          <FiAlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="mt-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 text-sm p-4 rounded-xl flex items-center gap-2">
          <FiCheckCircle size={18} />
          <span>
            Doğrulama başarılı! Giriş sayfasına yönlendiriliyorsunuz...
          </span>
        </div>
      )}

      {!success && (
        <Form onSubmit={handleVerify} className="space-y-6 mt-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-pikGrayDark dark:text-pikGrayAlt ml-1">
              Kodunuz
            </label>
            <Input
              type="text"
              name="otp"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              placeholder="Örn: 123456"
              className="w-full h-14 text-center text-xl tracking-[0.5em] font-bold bg-pikLightAlt! dark:bg-pikDarkAlt! border-transparent! focus:bg-white! dark:focus:bg-pikDarkAlt! focus:ring-pikPrimary!"
              required
              autoFocus
              maxLength={6}
            />
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              disabled={loading}
              className="w-full h-12 rounded-xl font-bold text-base shadow-lg shadow-pikPrimary/20 hover:shadow-pikPrimary/40 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <FiLoader className="animate-spin" />
                  <span>Kontrol Ediliyor...</span>
                </div>
              ) : (
                "Doğrula"
              )}
            </Button>
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              className="text-sm text-pikBody hover:text-pikPrimary transition-colors font-medium hover:underline"
              onClick={() => alert("Tekrar gönderme servisi eklenecek")}
            >
              Kodu tekrar gönder
            </button>
          </div>
        </Form>
      )}
    </AuthLayout>
  );
};

export default VerifyOtp;
