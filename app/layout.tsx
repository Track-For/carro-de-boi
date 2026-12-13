import type { Metadata, Viewport } from "next";
import { Fraunces, Figtree } from "next/font/google";
import "@/components/xp/xp.css";
import "./globals.css";
import { SITE_URL, GTM_ID, business } from "@/lib/site";
import Tracking from "./components/Tracking";
import ConsentBanner from "./components/ConsentBanner";
import { faq } from "@/lib/faq";

const display = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
  variable: "--font-display",
  display: "swap",
});
const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const title = "Pesque Pague Carro de Boi | Festa sem aluguel e domingo na roça em Trindade-GO";
const description =
  "Pesque-pague em Trindade-GO, aberto todos os dias das 9h às 18h. Entrada grátis, festa sem aluguel do espaço, comida caseira no fogão a lenha, pesca esportiva e grupos em dia de semana.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: SITE_URL,
    siteName: business.name,
    title,
    description,
    images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: business.name }],
  },
  icons: { icon: "/icon.png", apple: "/apple-touch-icon.png" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#14325c" };



const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["Restaurant", "TouristAttraction"],
      "@id": `${SITE_URL}/#negocio`,
      name: business.name,
      description,
      url: SITE_URL,
      image: [`${SITE_URL}/img/og.jpg`, `${SITE_URL}/img/costela-fogo-de-chao.webp`],
      logo: `${SITE_URL}/img/logo.webp`,
      telephone: "+55-62-98187-3272",
      servesCuisine: ["Brasileira", "Comida caseira goiana", "Peixe"],
      priceRange: "$$",
      paymentAccepted: "Dinheiro, cartão de crédito, cartão de débito",
      isAccessibleForFree: true,
      address: {
        "@type": "PostalAddress",
        streetAddress: business.address,
        addressLocality: business.city,
        addressRegion: business.state,
        postalCode: business.postalCode,
        addressCountry: "BR",
      },
      geo: { "@type": "GeoCoordinates", latitude: business.lat, longitude: business.lng },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          opens: "09:00",
          closes: "18:00",
        },
      ],
      sameAs: [business.instagram, business.facebook],
      amenityFeature: [
        { "@type": "LocationFeatureSpecification", name: "Pesca esportiva", value: true },
        { "@type": "LocationFeatureSpecification", name: "Pesque e leve", value: true },
        { "@type": "LocationFeatureSpecification", name: "Espaço para eventos", value: true },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: faq.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${body.variable}`}>
      <head>
        {/* Consent Mode v2: tudo negado até o visitante aceitar (LGPD) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});
try{var c=localStorage.getItem('ppcb_consent');if(c==='granted'){gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});}}catch(e){}`,
          }}
        />
        {GTM_ID ? (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`,
            }}
          />
        ) : null}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        {children}
        <Tracking />
        <ConsentBanner />
      </body>
    </html>
  );
}

