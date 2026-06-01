// src/app/layout.tsx
import type { Metadata } from "next";
import localFont from "next/font/local"; 
import "./globals.css";

// Az önce src/fonts/ içine attığın Inter.ttf dosyasını çağırıyoruz!
// DİKKAT: Dosya adını Inter.ttf yaptıysan burası böyle kalacak. Farklıysa ona göre değiştir.
const inter = localFont({
  src: "../fonts/InterVariable.ttf", 
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sargyt Dolandyryş",
  description: "Yerel ağ için minimalist sipariş yönetim sistemi",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tk" suppressHydrationWarning>
      {/* inter.className diyerek indirdiğin fontu tüm sisteme zorunlu kılıyoruz */}
      <body 
        className={`${inter.className} bg-[#f8fafc] text-slate-900 antialiased`}
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}