import "@/styles/globals.css";
import { SessionProvider, useSession, signOut } from "next-auth/react";
import { useEffect } from "react";
import { ToastContainer } from "react-toastify";
import { ThemeProvider } from "next-themes";
import GlobalInitializer from "@/components/GlobalInitializer";
import { Provider } from "react-redux";
import { store } from "@/store/store";

function AuthWatcher({ children }) {
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.error === "RefreshAccessTokenError") {
      signOut({ callbackUrl: "/login" });
    }
  }, [session]);

  return children;
}

export default function MyApp({
  Component,
  pageProps: { session, ...pageProps },
}) {
  return (
    <Provider store={store}>
      <SessionProvider session={session}>
        <AuthWatcher>
          <GlobalInitializer>
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
              <Component {...pageProps} />
              <ToastContainer style={{ zIndex: 9999 }} />
            </ThemeProvider>
          </GlobalInitializer>
        </AuthWatcher>
      </SessionProvider>
    </Provider>
  );
}
