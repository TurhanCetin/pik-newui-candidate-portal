import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import axios from "axios";
import AuthLayout from "@/layouts/AuthLayout";
import FormComponent from "@/components/ui/Form"; // FormComponent import edildi
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import { FiFileText, FiCheck, FiLoader, FiAlertCircle } from "react-icons/fi";

const SignUp = () => {
  const router = useRouter();
  const { settings } = useSelector((state) => state.portal);

  const [activeModalKey, setActiveModalKey] = useState(null);
  const [isTermsAccepted, setIsTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    phone: "",
    email: "",
    password: "",
    passwordConfirm: "",
  });

  // Handle Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.passwordConfirm) {
      setError("Şifreler birbiriyle uyuşmuyor.");
      return;
    }

    if (!isTermsAccepted) {
      setError("Lütfen üyelik sözleşmesi ve koşulları onaylayınız.");
      return;
    }

    setLoading(true);

    try {
      // BFF (Backend for Frontend) API Route
      const response = await axios.post("/api/auth/signup", {
        ...formData,
        customerId: settings.customerId,
      });

      const responseData = response.data;

      if (responseData.status === true) {
        sessionStorage.setItem("otp_email", formData.email);
        sessionStorage.setItem("otp_token", responseData.data);
        router.push({
          pathname: "/signup/verify-otp",
        });
      } else {
        throw new Error(
          responseData.description || "Kayıt işlemi onaylanamadı."
        );
      }
    } catch (err) {
      console.error("Signup Error:", err);
      const msg =
        err.response?.data?.message || err.message || "Bir hata oluştu.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  // Doküman Listesi Logic
  const legalDocuments = useMemo(() => {
    if (!settings) return [];
    const potentialDocs = [
      { key: "kvkk", label: "KVKK Metni", content: settings.kvkk },
      {
        key: "clarification",
        label: "Aydınlatma Metni",
        content: settings.clarificationText,
      },
      {
        key: "consent",
        label: "Açık Rıza Metni",
        content: settings.consentText,
      },
    ];
    return potentialDocs.filter(
      (doc) => doc.content && doc.content.trim().length > 0
    );
  }, [settings]);

  const currentDoc = legalDocuments.find((doc) => doc.key === activeModalKey);
  const handleModalConfirm = () => setActiveModalKey(null);

  if (!settings) return null;

  return (
    <AuthLayout>
      {/* BAŞLIK ALANI */}
      <div className="text-center lg:text-left space-y-3">
        <h1 className="text-4xl font-extrabold text-pikGrayDark dark:text-pikWhite tracking-tight">
          Üye Ol
        </h1>
        <p className="text-pikBody font-medium text-sm md:text-base">
          Hesabınız var mı?{" "}
          <Link
            href="/login"
            className="text-pikPrimary hover:text-pikBlueAccent transition-colors font-bold hover:underline"
          >
            Giriş Yap
          </Link>
        </p>
      </div>

      {/* HATA MESAJI */}
      {error && (
        <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm p-4 rounded-xl flex items-center gap-2 animate-pulse">
          <FiAlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* FORM COMPONENT KULLANIMI */}
      <FormComponent className="space-y-5 mt-6" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-pikGrayDark dark:text-pikGrayAlt ml-1">
              Ad
            </label>
            <Input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Adınız"
              className="w-full h-12 bg-pikLightAlt! dark:bg-pikDarkAlt! border-transparent! focus:bg-white! dark:focus:bg-pikDarkAlt! focus:ring-pikPrimary!"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-bold text-pikGrayDark dark:text-pikGrayAlt ml-1">
              Soyad
            </label>
            <Input
              type="text"
              name="surname"
              value={formData.surname}
              onChange={handleChange}
              placeholder="Soyadınız"
              className="w-full h-12 bg-pikLightAlt! dark:bg-pikDarkAlt! border-transparent! focus:bg-white! dark:focus:bg-pikDarkAlt! focus:ring-pikPrimary!"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-bold text-pikGrayDark dark:text-pikGrayAlt ml-1">
            Telefon
          </label>
          <Input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="0 (5xx) xxx xx xx"
            className="w-full h-12 bg-pikLightAlt! dark:bg-pikDarkAlt! border-transparent! focus:bg-white! dark:focus:bg-pikDarkAlt! focus:ring-pikPrimary!"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-bold text-pikGrayDark dark:text-pikGrayAlt ml-1">
            E-Posta
          </label>
          <Input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="ornek@email.com"
            className="w-full h-12 bg-pikLightAlt! dark:bg-pikDarkAlt! border-transparent! focus:bg-white! dark:focus:bg-pikDarkAlt! focus:ring-pikPrimary!"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-bold text-pikGrayDark dark:text-pikGrayAlt ml-1">
            Şifre
          </label>
          <Input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            className="w-full h-12 bg-pikLightAlt! dark:bg-pikDarkAlt! border-transparent! focus:bg-white! dark:focus:bg-pikDarkAlt! focus:ring-pikPrimary!"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-bold text-pikGrayDark dark:text-pikGrayAlt ml-1">
            Şifre Onay
          </label>
          <Input
            type="password"
            name="passwordConfirm"
            value={formData.passwordConfirm}
            onChange={handleChange}
            placeholder="••••••••"
            className="w-full h-12 bg-pikLightAlt! dark:bg-pikDarkAlt! border-transparent! focus:bg-white! dark:focus:bg-pikDarkAlt! focus:ring-pikPrimary!"
          />
        </div>

        {/* CHECKBOX */}
        <div className="flex items-start gap-3 pt-2 pl-1">
          <div className="relative flex items-center mt-0.5">
            <input
              type="checkbox"
              id="terms"
              checked={isTermsAccepted}
              onChange={(e) => setIsTermsAccepted(e.target.checked)}
              className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-pikBorder bg-pikLightAlt checked:bg-pikPrimary checked:border-pikPrimary focus:ring-2 focus:ring-pikPrimary/30 transition-all"
            />
            <svg
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity"
              viewBox="0 0 14 14"
              fill="none"
            >
              <path
                d="M11.6666 3.5L5.24992 9.91667L2.33325 7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <label
            htmlFor="terms"
            className="text-sm text-pikBody leading-snug cursor-pointer select-none"
          >
            <span className="font-medium">
              {legalDocuments.length > 0 ? (
                <>
                  {legalDocuments.map((doc, index) => (
                    <span key={doc.key}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          setActiveModalKey(doc.key);
                        }}
                        className="text-pikPrimary font-bold hover:underline focus:outline-none"
                      >
                        {doc.label}
                      </button>
                      {index < legalDocuments.length - 2 && ", "}
                      {index === legalDocuments.length - 2 && " ve "}
                    </span>
                  ))}
                  &apos;ni okudum, onaylıyorum.
                </>
              ) : (
                <span>Kayıt koşullarını okudum, onaylıyorum.</span>
              )}
            </span>
          </label>
        </div>

        <div className="pt-6 flex justify-end">
          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            className="w-full md:w-auto md:min-w-40 h-12 rounded-xl font-bold text-base shadow-lg shadow-pikPrimary/20 hover:shadow-pikPrimary/40 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <FiLoader className="animate-spin" />
                <span>Kaydediliyor...</span>
              </div>
            ) : (
              "Gönder"
            )}
          </Button>
        </div>
      </FormComponent>

      {/* MODAL */}
      <Modal
        open={!!activeModalKey}
        onClose={() => setActiveModalKey(null)}
        header={
          <div className="flex items-center gap-3 pb-2 border-b border-pikBorder dark:border-white/10 w-full">
            <div className="w-10 h-10 rounded-full bg-pikPrimary/10 flex items-center justify-center text-pikPrimary">
              <FiFileText size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-pikGrayDark dark:text-pikWhite">
                {currentDoc?.label}
              </h2>
              <p className="text-xs text-pikBody">
                Lütfen metni dikkatlice okuyunuz.
              </p>
            </div>
          </div>
        }
        size="lg"
      >
        <div className="p-1 max-h-[60vh] overflow-y-auto pr-3 custom-scrollbar">
          <div className="bg-pikLightAlt/50 dark:bg-black/20 p-5 rounded-xl border border-pikBorder/50 dark:border-white/5">
            {currentDoc && (
              <div
                className="text-sm text-pikGrayDark dark:text-gray-300 leading-7 text-justify [&>p]:mb-4 [&>p:last-child]:mb-0 [&>h1]:text-lg [&>h1]:font-bold [&>h1]:mb-3 [&>h2]:text-base [&>h2]:font-bold [&>h2]:mb-2 [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-4 [&>.marker]:bg-yellow-200 [&>.marker]:text-black [&>.marker]:px-1"
                dangerouslySetInnerHTML={{ __html: currentDoc.content }}
              />
            )}
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-pikBorder dark:border-white/10 flex justify-end gap-3">
          <Button
            variant="ghost"
            onClick={() => setActiveModalKey(null)}
            className="text-pikBody hover:text-pikGrayDark dark:hover:text-pikWhite"
          >
            Kapat
          </Button>
          <Button
            variant="primary"
            onClick={handleModalConfirm}
            icon={FiCheck}
            className="px-6 shadow-lg shadow-pikPrimary/20"
          >
            Okudum, Anladım
          </Button>
        </div>
      </Modal>
    </AuthLayout>
  );
};

export default SignUp;
