import { business, waLink } from "@/lib/site";
import { faq } from "@/lib/faq";
import QuoteForm, { WhatsIcon } from "./components/QuoteForm";
import MotionOrchestrator from "@/components/motion/MotionOrchestrator";
import LakeShader from "@/components/webgl/LakeShader";
import ShineLink from "@/components/ui/ShineLink";
import XpGallery from "@/components/xp/xp-gallery";
import XpTiltCard from "@/components/xp/xp-tilt-card";
import { XpBoot, XpPanels, XpTravelPhoto, XpFinale, type Panel, type Card } from "@/components/xp/scenes";

const msgVisita = "Olá! Vim pelo site e queria tirar uma dúvida sobre o Carro de Boi.";
const msgMesa = "Olá! Vim pelo site e quero ir almoçar no Carro de Boi. Vocês reservam mesa?";
const msgFesta = "Olá! Vim pelo site e quero fazer uma festa no Carro de Boi.";
const msgGrupo = "Olá! Vim pelo site e quero levar um grupo ao Carro de Boi em dia de semana.";
const msgPesca = "Olá! Vim pelo site e quero ir pescar no Carro de Boi.";
const REVIEWS_URL = "https://www.google.com/maps?cid=10963521217559139917";

const heroLines = [["Sua", "festa", "sem", "aluguel."], ["Seu", "domingo", "sem", "entrada."]];
const heroAccent = ["Na", "roça", "de", "Trindade."];

const pratos = [
  { img: "/img/costela-quadrada.webp", w: 796, h: 1000, nome: "Costela no fogo de chão", nota: "horas no braseiro, desmanchando", n: "01" },
  { img: "/img/buffet-carne-de-lata.webp", w: 952, h: 470, nome: "Carne de lata", nota: "a estrela das avaliações", n: "02" },
  { img: "/img/buffet-mesa.webp", w: 952, h: 204, nome: "Filé de tilápia e caranha", nota: "o mais pedido da casa", n: "03" },
  { img: "/img/mesa-beira-do-lago.webp", w: 796, h: 710, nome: "Mesa na beira do lago", nota: "porção, cerveja gelada e tarde sem relógio", n: "04" },
];

function Stars() {
  return <span className="stars" aria-hidden="true">★★★★★</span>;
}

function Tag({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="section-tag">
      <span>{n}</span>
      <span>{children}</span>
    </p>
  );
}

const programas: Panel[] = [
  { short: "Domingo", summary: "Entrada grátis e comida caseira", category: "DOMINGO EM FAMÍLIA", title: "Domingo em família", img: "/img/costela-quadrada.webp", alt: "Costela assada no fogo de chão, servida no Carro de Boi",
    text: "Entrada grátis para todo mundo, comida caseira à la carte e mesa na sombra com vista para o lago. A criançada solta o peixe, e ninguém tem pressa.",
    cta: <a href={waLink(msgMesa)} target="_blank" rel="noopener" data-track="whatsapp_click" data-local="programa" data-label="reservar_mesa">Reservar mesa →</a> },
  { short: "Pescaria", summary: business.prices.pescaEsportiva, category: "TURMA DA PESCARIA", title: "Turma da pescaria", img: "/img/mesa-beira-do-lago.webp", alt: "Mesa na beira do lago do Carro de Boi",
    text: <><b>{business.prices.pescaEsportiva}.</b> Caranha e tilápia, porção saindo da cozinha e cerveja gelada. Traga seu equipamento e use anzol sem fisga.</>,
    cta: <a href={waLink(msgPesca)} target="_blank" rel="noopener" data-track="whatsapp_click" data-local="programa" data-label="pescaria">Tirar dúvida da pesca →</a> },
  { short: "Grupos", summary: "Terça a sexta, lago tranquilo", category: "GRUPOS EM DIA DE SEMANA", title: "Grupos em dia de semana", img: "/img/buffet-carne-de-lata.webp", alt: "Buffet com carne de lata no Carro de Boi",
    text: "Excursão da terceira idade, passeio de escola, grupo da igreja ou integração da empresa: de terça a sexta o lago é mais tranquilo.",
    cta: <a href="#grupos" data-track="menu_click" data-local="card_grupos">Levar um grupo →</a> },
  { short: "Festa", summary: "Sem pagar o espaço", category: "SUA FESTA AQUI", title: "Sua festa aqui", img: "/img/bolo-aniversario.webp", alt: "Bolo de aniversário em festa no Carro de Boi",
    text: <>Aniversário de 60 anos da mãe, batizado, chá revelação, confraternização. <b>Não cobramos o espaço</b>: o grupo paga só o consumo.</>,
    cta: <a href="#festas" data-track="menu_click" data-local="card_festa">Ver como funciona →</a> },
];

const grupoCta = (local: string) => <a className="xp-card-cta" href={waLink(msgGrupo)} target="_blank" rel="noopener" data-track="whatsapp_click" data-local={local} data-label="grupo">Combinar pelo WhatsApp →</a>;
const grupos: Card[] = [
  { n: "01", name: "Excursões.", title: "Terceira idade e excursões", text: "Almoço caseiro, mesa na sombra e pesca tranquila para quem quer um dia sem correria.", items: ["Almoço caseiro", "Mesa na sombra", "Pesca tranquila"], code: "SEM CORRERIA", cta: grupoCta("grupos_excursao") },
  { n: "02", name: "Turmas.", title: "Escolas e grupos de igreja", text: "Um dia ao ar livre, com lago, natureza e comida de verdade para a turma toda.", items: ["Dia ao ar livre", "Lago e natureza", "Comida de verdade"], code: "AO AR LIVRE", cta: grupoCta("grupos_turma") },
  { n: "03", name: "Equipes.", title: "Empresas", text: "Integração da equipe ou confraternização fora do escritório, sem pagar aluguel de espaço.", items: ["Integração da equipe", "Confraternização", "Espaço sem aluguel"], code: "SEM ALUGUEL", cta: grupoCta("grupos_empresa") },
];

function PhotoTile({ src, text }: { src: string; text: string }) {
  return <div className="xp-tile-photo"><img src={src} alt="" loading="lazy" /><span>{text}</span></div>;
}
function TypeTile() {
  return <div className="xp-tile-type"><span className="xp-micro">ROÇA DE TRINDADE</span><strong>Sua festa<br />sem aluguel.<br /><em>Seu domingo sem entrada.</em></strong><span aria-hidden="true">↗</span></div>;
}
function BrandTile() {
  return <div className="xp-tile-brand"><span className="xp-micro">PESQUE PAGUE</span><img src="/img/simbolo.svg" alt="" loading="lazy" /><span className="xp-micro">CARRO DE BOI</span></div>;
}

export default function Home() {
  return (
    <MotionOrchestrator>
      {/* Filtro do vidro líquido (refração nas bordas) usado por .glass no Chromium */}
      <svg className="sr-only" aria-hidden="true" focusable="false">
        <filter id="liquid-glass" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
          <feDisplacementMap in="SourceGraphic" in2="soft" scale="38" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <div className="progress" aria-hidden="true">
        <span className="progress__line" data-progress-fill />
        <span className="progress__bobber" data-progress-bobber />
      </div>

      <header className="nav xp-glass xp-glass-dark" data-site-header>
        <a href="#inicio" className="brand">
          <img src="/img/simbolo.svg" alt="" width={44} height={44} />
          <span>
            Pesque Pague
            <strong>Carro de Boi</strong>
          </span>
        </a>
        <nav className="nav-links" aria-label="Seções">
          <a href="#programa" data-track="menu_click">O que fazer</a>
          <a href="#cozinha" data-track="menu_click">Cozinha</a>
          <a href="#festas" data-track="menu_click">Festas</a>
          <a href="#precos" data-track="menu_click">Preços</a>
          <a href="#chegar" data-track="menu_click">Como chegar</a>
        </nav>
        <a className="nav-whats glass" href={waLink(msgVisita)} target="_blank" rel="noopener" data-track="whatsapp_click" data-local="nav" aria-label="Chamar no WhatsApp">
          <WhatsIcon /> <span className="hide-sm">WhatsApp</span>
        </a>
      </header>

      <main>
        {/* HERO: lago em shader, título em máscara, foto com cortina */}
        <section id="inicio" className="hero" data-hero>
          <LakeShader />
          <div className="hero-inner">
            <div className="hero-copy" data-hero-copy>
              <a className="rating glass" href={REVIEWS_URL} target="_blank" rel="noopener" data-track="reviews_click" data-local="hero" data-hero-meta>
                <Stars /> <b>{business.rating.value}</b> no Google · {business.rating.count} avaliações
              </a>
              <h1 aria-label="Sua festa sem aluguel. Seu domingo sem entrada. Na roça de Trindade.">
                {heroLines.map((line, i) => (
                  <span className="h1-line" key={i} aria-hidden="true">
                    {line.map((w) => (
                      <span className="mask" key={w}><span data-hero-word>{w}</span></span>
                    ))}
                  </span>
                ))}
                <span className="h1-line h1-accent" aria-hidden="true">
                  {heroAccent.map((w) => (
                    <span className="mask" key={w}><span data-hero-word>{w}</span></span>
                  ))}
                </span>
              </h1>
              <p className="lead" data-hero-meta>
                Aqui você paga só o que consumir: comida caseira no fogão a lenha, pesca no lago
                e mesa na sombra para a família inteira. Festa de aniversário, batizado ou
                confraternização sem pagar o salão.
              </p>
              <div className="hero-ctas" data-hero-meta>
                <ShineLink href={waLink(msgFesta)} target="_blank" track="whatsapp_click" local="hero" label="festa" size="lg" icon={<WhatsIcon />}>
                  Quero fazer minha festa
                </ShineLink>
                <ShineLink href={waLink(msgMesa)} target="_blank" track="whatsapp_click" local="hero" label="reservar_mesa" variant="glass" size="lg">
                  Reservar mesa →
                </ShineLink>
              </div>
              <ul className="hero-facts" data-hero-meta>
                <li className="glass"><b>R$ 0</b> de entrada</li>
                <li className="glass"><b>7 dias</b> · 9h às 18h</li>
                <li className="glass"><b>Festa</b> sem salão</li>
              </ul>
            </div>
            <figure className="hero-photo" data-hero-photo data-tilt>
              <img src="/img/costela-fogo-de-chao.webp" alt="Costela assando no fogo de chão no Pesque Pague Carro de Boi" width={796} height={1418} fetchPriority="high" />
              <span className="image-curtain" data-image-curtain aria-hidden="true" />
              <figcaption className="hero-badge glass">
                <span>Destaque da casa</span>
                <strong>Costela no fogo de chão</strong>
              </figcaption>
            </figure>
          </div>
          <p className="hero-hint" aria-hidden="true">toque na água ↓</p>
        </section>

        {/* PROGRAMA: lista fixa da XP, fotos que crescem do canto */}
        <XpPanels
          id="programa"
          head={<><Tag n="01">Para cada tipo de dia</Tag><h2>O que você vem fazer aqui?</h2></>}
          panels={programas}
        />

        {/* MANIFESTO: a foto gira e pousa sob o texto (XP) */}
        <section className="manifesto-section xp-travel">
          <div className="manifesto-left">
            <Tag n="—">Na roça de Trindade</Tag>
            <p className="manifesto" data-manifesto data-xp-travel-target>
              Em Trindade, o carro de boi sempre levou a família inteira junto.
              Aqui é igual: cheiro de lenha, barulho de água, ninguém paga na porteira
              e todo mundo cabe na mesa.
            </p>
          </div>
          <div className="manifesto-right">
            <XpTravelPhoto src="/img/espaco-festa.webp" alt="Mesas montadas e decoradas no Carro de Boi" />
            <h3>Ninguém paga<br /><em>na porteira.</em></h3>
            <p>Entrada grátis. {business.hours}. Você paga só o que consumir.</p>
            <a className="manifesto-link" href="#precos" data-track="menu_click" data-local="manifesto">Ver preços e regras da casa ↓</a>
          </div>
        </section>

        {/* GALERIA DA XP: cresce até a tela cheia */}
        <XpGallery
          label="Um dia no Carro de Boi"
          columns={[
            [<PhotoTile key="a" src="/img/costela-fogo-de-chao.webp" text="Costela no fogo de chão." />, <TypeTile key="b" />, <PhotoTile key="c" src="/img/mesas-festa.webp" text="Mesa montada para a festa." />],
            [<PhotoTile key="a" src="/img/mesa-beira-do-lago.webp" text="Tarde sem relógio na beira do lago." />, <BrandTile key="b" />, <PhotoTile key="c" src="/img/bolo-aniversario.webp" text="Aniversário sem pagar o salão." />],
            [<PhotoTile key="a" src="/img/costela-quadrada.webp" text="Horas no braseiro." />, <PhotoTile key="b" src="/img/espaco-festa.webp" text="Espaço para 20 a 100 pessoas." />, <TypeTile key="c" />],
          ]}
          caption={<h2>Um dia inteiro<br /><em>na roça.</em></h2>}
        />

        {/* COZINHA: reel horizontal no desktop */}
        <section id="cozinha" className="reel" data-reel>
          <div className="reel-head">
            <Tag n="02">Da cozinha da roça</Tag>
            <h2 data-title-reveal>Quem vem pela pesca volta pela comida</h2>
            <p>É o que mais aparece nas avaliações: a carne de lata, a porção de peixe e o tempero de casa.</p>
            <span className="reel-progress" aria-hidden="true"><i data-reel-progress /></span>
          </div>
          <div className="reel-track" data-reel-track>
            {pratos.map((p) => (
              <article className="dish" key={p.n}>
                <figure className="dish-media" data-reel-curtain>
                  <img src={p.img} alt={p.nome} width={p.w} height={p.h} loading="lazy" />
                  <span className="fabric" data-fabric aria-hidden="true" />
                </figure>
                <div className="dish-copy">
                  <span>{p.n}</span>
                  <h3>{p.nome}</h3>
                  <p>{p.nota}</p>
                </div>
              </article>
            ))}
            <article className="dish dish-cta">
              <p>Cardápio muda com o dia.</p>
              <ShineLink href={waLink("Olá! Vim pelo site. Qual é o cardápio de hoje?")} target="_blank" track="whatsapp_click" local="cozinha" label="cardapio_hoje" variant="gold">
                Perguntar o cardápio de hoje
              </ShineLink>
            </article>
          </div>
        </section>

        {/* PROVA SOCIAL */}
        <section id="avaliacoes" className="section">
          <Tag n="03">{business.rating.count} avaliações · nota {business.rating.value}</Tag>
          <div className="section-head">
            <h2 data-title-reveal>
              Festa para 40 pessoas e{" "}
              <span className="highlighted-text" data-highlighted-text>
                <span className="highlighted-text__wash" data-highlighted-text-wash aria-hidden="true" />
                <span className="highlighted-text__content">ninguém pagou o salão</span>
              </span>
            </h2>
          </div>
          <div className="quotes">
            <blockquote data-reveal data-tilt>
              <Stars />
              <p>“Fizemos a festa de aniversário da minha mãe lá! Eles não cobram o espaço, somente o consumo. Evento para 40 pessoas, todas elogiaram.”</p>
              <cite>Lirian · Local Guide no Google</cite>
            </blockquote>
            <blockquote data-reveal data-tilt>
              <Stars />
              <p>“Ótimo local para passeio, simples, rústico, agradável. Almoço com carne da lata é uma delícia.”</p>
              <cite>Domercil · Local Guide no Google</cite>
            </blockquote>
            <blockquote data-reveal data-tilt>
              <Stars />
              <p>“Ambiente familiar, comida deliciosa, comemos porção de caranha e tilápia.”</p>
              <cite>Avaliação no Google</cite>
            </blockquote>
          </div>
        </section>

        {/* FESTAS: zoom que cobre a tela */}
        <section id="festas" className="zoom" data-zoom-section>
          <div className="zoom-sticky">
            <span className="zoom-word zoom-word--left" data-zoom-left aria-hidden="true">Sua festa</span>
            <span className="zoom-word zoom-word--right" data-zoom-right aria-hidden="true">sem aluguel</span>
            <figure className="zoom-media" data-zoom-media>
              <img src="/img/espaco-festa.webp" alt="Mesas decoradas para festa no Carro de Boi" width={796} height={440} loading="lazy" />
            </figure>
            <div className="zoom-copy" data-zoom-copy>
              <Tag n="04">Festas e confraternizações</Tag>
              <h2>Sua festa na roça, sem pagar aluguel de salão</h2>
            </div>
          </div>
        </section>

        <section className="festa-form">
          <div className="split split-rev">
            <div className="split-copy">
              <p className="lead-dark" data-reveal>
                Um salão ou chácara para festa na Grande Goiânia custa de <b>R$ 800 a R$ 1.500 por dia</b>.
                Aqui o espaço é <b>R$ 0</b>: o grupo paga só o que consumir, e essa diferença fica no seu bolso.
              </p>
              <ol className="steps" data-reveal>
                <li><b>1.</b> Mande a data e o número de pessoas no formulário ao lado.</li>
                <li><b>2.</b> Escolha o cardápio: buffet caseiro ou à la carte.</li>
                <li><b>3.</b> Chegue e aproveite: as mesas já estão montadas e decoradas.</li>
              </ol>
              <ul className="checks">
                <li data-reveal>Aniversários, bodas, batizados, chá revelação, grupos de igreja e confraternização de empresa</li>
                <li data-reveal>Buffet caseiro ou à la carte, você escolhe</li>
                <li data-reveal>Mesas montadas e decoradas para 20 a 100 pessoas (confirme a capacidade para a sua data)</li>
                <li data-reveal>Área verde e lago para quem gosta de pescar enquanto a festa acontece</li>
              </ul>
              <div className="festa-photos">
                <figure data-image-reveal="band" data-parallax><img src="/img/mesas-festa.webp" alt="Mesas com toalhas floridas" width={398} height={468} loading="lazy" /></figure>
                <figure data-image-reveal data-parallax><img src="/img/bolo-aniversario.webp" alt="Bolo de aniversário em festa no Carro de Boi" width={796} height={1150} loading="lazy" /></figure>
              </div>
            </div>
            <div className="glass glass--panel" data-reveal>
              <QuoteForm />
            </div>
          </div>
        </section>

        {/* GRUPOS EM DIA DE SEMANA: final da XP com cartões em 3D */}
        <XpFinale
          id="grupos"
          label="Grupos de terça a sexta"
          ticket="CARRO DE BOI · TERÇA A SEXTA"
          statement={<><Tag n="05">Grupos de terça a sexta</Tag><h2>Leve o seu grupo<br />num <mark><em>dia tranquilo.</em></mark></h2><p>O Carro de Boi abre todos os dias. Em dia de semana, o lago e a sombra são quase só do seu grupo.</p></>}
          cards={grupos}
        />
        <div className="center-cta grupos-cta">
          <ShineLink href={waLink(msgGrupo)} target="_blank" track="whatsapp_click" local="grupos" label="grupo" icon={<WhatsIcon />}>
            Quero levar um grupo
          </ShineLink>
        </div>

        {/* PREÇOS: linha de pesca que se desenha */}
        <section id="precos" className="section prices">
          <Tag n="06">Sem surpresa na conta</Tag>
          <div className="section-head">
            <h2 data-title-reveal>Preços e regras da casa</h2>
          </div>
          <div className="price-wrap">
            <svg className="thread" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true">
              <path data-thread-path d="M0 30 C 180 110, 300 -10, 450 60 S 750 110, 900 40 S 1120 20, 1180 70" />
              {[[150, 70], [450, 60], [750, 82], [1060, 38]].map(([x, y]) => (
                <circle key={x} data-thread-point cx={x} cy={y} r="7" />
              ))}
            </svg>
            <div className="price-grid">
              <div className="price glass-light" data-reveal>
                <span>Entrada</span>
                <strong>Grátis</strong>
                <small>Pague só o que consumir</small>
              </div>
              <div className="price glass-light" data-reveal>
                <span>Pesca esportiva</span>
                <strong>R$ <b data-count="20">20</b></strong>
                <small>por pessoa · anzol sem fisga</small>
              </div>
              <div className="price glass-light" data-reveal>
                <span>Peixe para levar</span>
                <strong>R$ <b data-count="30">30</b>/kg</strong>
                <small>até 5 kg</small>
              </div>
              <div className="price glass-light" data-reveal>
                <span>Peixe para levar</span>
                <strong>R$ <b data-count="35">35</b>/kg</strong>
                <small>acima de 5 kg</small>
              </div>
            </div>
          </div>
          <div className="rules" data-reveal>
            <p><b>Bom saber antes de vir:</b></p>
            <ul>
              <li>🎣 Não alugamos vara nem tralha de pesca: traga o seu equipamento.</li>
              <li>🚫 Não é permitido entrar com bebidas, alimentos, caixas de som, caixas térmicas ou narguilé.</li>
              <li>💳 Aceitamos cartões.</li>
            </ul>
          </div>
        </section>

        {/* COMO CHEGAR */}
        <section id="chegar" className="section section-dark">
          <div className="split">
            <div className="split-copy">
              <Tag n="07">Como chegar</Tag>
              <h2 data-title-reveal>GO-469, km 7, na saída de Trindade para Goianira</h2>
              <p data-reveal>{business.hours}. Veio à missa no Santuário? O almoço caseiro fica na estrada para Goianira.</p>
              <div className="contact-list">
                <a className="glass" href={business.mapsUrl} target="_blank" rel="noopener" data-track="directions_click" data-local="chegar" data-reveal>📍 Abrir rota no Google Maps</a>
                {business.phones.map((p) => (
                  <a className="glass" key={p.e164} href={`tel:+${p.e164}`} data-track="phone_click" data-local="chegar" data-reveal>📞 {p.label}</a>
                ))}
                <a className="glass" href={business.instagram} target="_blank" rel="noopener" data-track="instagram_click" data-local="chegar" data-reveal>📸 @pesquepaguecarrodeb</a>
              </div>
            </div>
            <div className="map" data-image-reveal="from-right">
              <iframe title="Mapa do Pesque Pague Carro de Boi" src={`https://www.google.com/maps?q=${business.lat},${business.lng}&z=15&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="duvidas" className="section">
          <Tag n="08">Perguntas frequentes</Tag>
          <div className="section-head">
            <h2 data-title-reveal>Antes de pegar a estrada</h2>
          </div>
          <div className="faq">
            {faq.map(([q, a]) => (
              <details key={q} data-reveal>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA FINAL */}
        <section id="cta" className="cta-final">
          <XpTiltCard className="cta-symbol"><img src="/img/simbolo.svg" alt="" width={160} height={160} loading="lazy" /></XpTiltCard>
          <h2 data-title-reveal>O próximo feriado já tem programa.</h2>
          <p data-reveal>Chame no WhatsApp para reservar a mesa ou marcar a data da sua festa.</p>
          <ShineLink href={waLink(msgVisita)} target="_blank" track="whatsapp_click" local="cta_final" size="lg" icon={<WhatsIcon />}>
            Falar com o Carro de Boi
          </ShineLink>
        </section>
      </main>

      <footer className="footer">
        <img src="/img/simbolo-negativo.svg" alt="Símbolo do Pesque Pague Carro de Boi" width={72} height={72} loading="lazy" />
        <p><b>{business.name}</b> · {business.address} · {business.city}-{business.state} · CEP {business.postalCode}</p>
        <p>{business.hours}</p>
        <p className="credit">Site por <a href="https://trackfor.com.br" target="_blank" rel="noopener">Track For</a></p>
      </footer>

      <a className="float-whats glass" href={waLink(msgVisita)} target="_blank" rel="noopener" aria-label="Chamar no WhatsApp" data-track="whatsapp_click" data-local="flutuante">
        <WhatsIcon />
      </a>
      <XpBoot />
    </MotionOrchestrator>
  );
}
