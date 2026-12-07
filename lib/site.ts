// Dados do negócio: fonte = Instagram (@pesquepaguecarrodeb, destaques "Informações" e "Telefone")
// e Perfil da Empresa no Google (nota e telefone), lidos em 2026-12-07.
// ⚠️ Confirmar preços e telefones com o cliente antes de publicar.

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://pesquepaguecarrodeboi.com.br";

// GTM do cliente: deixar vazio até criar o container. Com vazio, nada carrega.
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? "";

export const business = {
  name: "Pesque Pague Carro de Boi",
  city: "Trindade",
  state: "GO",
  address: "GO-469, km 7, saída para Goianira",
  postalCode: "75380-000",
  plusCode: "CH23+6X Trindade, Goiás",
  lat: -16.5994259,
  lng: -49.4450835,
  hours: "Todos os dias, inclusive feriados, das 9h às 18h",
  phones: [
    { label: "(62) 98187-3272", e164: "5562981873272" },
    { label: "(62) 98483-7633", e164: "5562984837633" },
  ],
  instagram: "https://www.instagram.com/pesquepaguecarrodeb/",
  facebook: "https://www.facebook.com/share/1ChnzF7xdm/",
  mapsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=-16.5994259,-49.4450835",
  rating: { value: "4,6", count: "600" },
  prices: {
    entrada: "Grátis",
    pescaEsportiva: "R$ 20 por pessoa",
    ate5kg: "R$ 30/kg",
    acima5kg: "R$ 35/kg",
  },
};

export const WHATSAPP = business.phones[0].e164;

export function waLink(text: string) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
}
