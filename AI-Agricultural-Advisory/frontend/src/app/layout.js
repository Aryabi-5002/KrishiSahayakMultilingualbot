import "./globals.css";
import ReduxProvider from "../redux/Provider";
import Script from "next/script";

export const metadata = {
  title: "Krishi Sahayak",
  description: "AI-powered multilingual agricultural advisory system",
  icons: {
    icon: "/pwa-192x192.png",
    apple: "/pwa-192x192.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ReduxProvider>
          {children}
        </ReduxProvider>
      </body>

      <Script
        id="pwa-service-worker"
        strategy="afterInteractive"
      >
        {`
          if ("serviceWorker" in navigator) {
            window.addEventListener("load", function () {
              navigator.serviceWorker.register("/sw.js")
                .then(function (registration) {
                  console.log(
                    "Krishi Sahayak service worker registered:",
                    registration.scope
                  );
                })
                .catch(function (error) {
                  console.error(
                    "Service worker registration failed:",
                    error
                  );
                });
            });
          }
        `}
      </Script>
    </html>
  );
}