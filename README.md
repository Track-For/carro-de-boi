# Pesque Pague Carro de Boi · landing page (MVP)

Next.js 16 com export estático (`out/`). Uma página com SEO/GEO (schema Restaurant + FAQPage, sitemap, robots, llms.txt) e tracking (dataLayer + Consent Mode v2).

- Dados do negócio: `lib/site.ts` (preços, telefones, endereço). Conferir com o cliente antes de publicar.
- FAQ (página + schema): `lib/faq.ts`
- GTM: definir `NEXT_PUBLIC_GTM_ID`. Sem ele, nenhum script de terceiros carrega.
- Eventos no dataLayer: `whatsapp_click`, `phone_click`, `directions_click`, `instagram_click`, `reviews_click`, `menu_click`, `generate_lead` (formulário de festa), `section_view`, `consent_update`. Todos com `click_location`.
- Fotos: tiradas do Instagram do cliente (@pesquepaguecarrodeb) para o MVP. Trocar por fotos originais em alta.

```
npm install
npm run dev     # desenvolvimento
npm run build   # gera out/
```
