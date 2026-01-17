import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/router";
import Link from "next/link";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import AuthLayout from "@/layouts/AuthLayout";
import FormComponent from "@/components/ui/Form";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { FiLoader } from "react-icons/fi";

const LoginPage = () => {
  const router = useRouter();
  const { settings } = useSelector((state) => state.portal);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const response = await signIn("credentials", {
      email,
      password,
      customerId: settings?.customerId,
      redirect: false,
    });

    if (response.ok) {
      setLoading(false);
      router.push("/loginhome");
    } else {
      setLoading(false);
      toast.error("Giriş yapılamadı: " + response.error);
    }
  };

  return (
    <AuthLayout>
      {/* BAŞLIK */}
      <div className="text-center lg:text-left space-y-3">
        <h1 className="text-4xl font-extrabold text-pikGrayDark dark:text-pikWhite tracking-tight">
          Giriş Yap
        </h1>
        <p className="text-pikBody font-medium text-sm md:text-base">
          Hesabınız yok mu?{" "}
          <Link
            href="/signup"
            className="text-pikPrimary hover:text-pikBlueAccent transition-colors font-bold hover:underline"
          >
            Üye Ol
          </Link>
        </p>
      </div>

      {/* FORM COMPONENT */}
      <FormComponent onSubmit={handleSubmit} className="space-y-6 mt-6">
        <div className="space-y-1.5">
          <label className="text-sm font-bold text-pikGrayDark dark:text-pikGrayAlt ml-1">
            E-Posta
          </label>
          <Input
            type="email"
            name="emailAdress"
            required
            placeholder="ornek@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-12 bg-pikLightAlt! dark:bg-pikDarkAlt! border-transparent! focus:bg-white! dark:focus:bg-pikDarkAlt! focus:ring-pikPrimary!"
          />
        </div>

        <div className="pt-4 flex justify-end">
          <Button
            type="submit"
            variant="primary"
            disabled={loading}
            className="w-full md:w-auto md:min-w-40 h-12 rounded-xl font-bold text-base shadow-lg shadow-pikPrimary/20 hover:shadow-pikPrimary/40 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <FiLoader className="animate-spin" />
                <span>Giriş Yapılıyor...</span>
              </div>
            ) : (
              "Giriş Yap"
            )}
          </Button>
        </div>
      </FormComponent>
    </AuthLayout>
  );
};

export default LoginPage;
