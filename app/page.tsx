import { business, waLink } from "@/lib/site";
import { faq } from "@/lib/faq";
import QuoteForm, { WhatsIcon } from "./components/QuoteForm";

const msgVisita = "Olá! Vim pelo site e queria tirar uma dúvida sobre o Carro de Boi.";
const msgMesa = "Olá! Vim pelo site e quero ir almoçar no Carro de Boi. Vocês reservam mesa?";

function Stars() {
  return (
    <span className="stars" aria-hidden="true">
      ★★★★★
    </span>
  );
}

export default function Home() {
  return (
    <>
      <div className="topbar">
        <span>🕘 Aberto todos os dias, inclusive feriados · 9h às 18h</span>
        <span className="hide-sm">📍 GO-469, km 7 · Trindade-GO</span>
      </div>

      <header className="nav">
        <a href="#inicio" className="brand">
          <img src="/img/logo.webp" alt="" width={52} height={52} />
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
        <a
          className="btn btn-whats btn-sm"
          href={waLink(msgVisita)}
          target="_blank"
          rel="noopener"
          data-track="whatsapp_click"
          data-local="nav"
          aria-label="Chamar no WhatsApp"
        >
          <WhatsIcon /> <span className="hide-sm">WhatsApp</span>
        </a>
      </header>

      <main>
        {/* HERO */}
        <section id="inicio" className="hero">
          <div className="hero-copy">
            <a
              className="rating"
              href="https://www.google.com/maps?cid=10963521217559139917"
              target="_blank"
              rel="noopener"
              data-track="reviews_click"
              data-local="hero"
            >
              <Stars /> <b>{business.rating.value}</b> no Google · {business.rating.count} avaliações
            </a>
            <h1>
              Pesca, fogão a lenha e sombra fresca <em>pertinho de Goiânia.</em>
            </h1>
            <p className="lead">
              Sem taxa de entrada: você paga só o que consumir. Traga a família, pesque
              caranha e tilápia, almoce carne de lata e costela no fogo de chão, e deixe
              o domingo passar devagar.
            </p>
            <div className="hero-ctas">
              <a
                className="btn btn-whats btn-lg"
                href={waLink(msgMesa)}
                target="_blank"
                rel="noopener"
                data-track="whatsapp_click"
                data-local="hero"
                data-label="reservar_mesa"
              >
                <WhatsIcon /> Chamar no WhatsApp
              </a>
              <a
                className="btn btn-ghost btn-lg"
                href={business.mapsUrl}
                target="_blank"
                rel="noopener"
                data-track="directions_click"
                data-local="hero"
              >
                Como chegar →
              </a>
            </div>
            <ul className="hero-facts">
              <li><b>R$ 0</b> de entrada</li>
              <li><b>7 dias</b> por semana</li>
              <li><b>Festa</b> sem aluguel do espaço</li>
            </ul>
          </div>
          <div className="hero-media">
            <img
              src="/img/costela-fogo-de-chao.webp"
              alt="Costela assando no fogo de chão no Pesque Pague Carro de Boi"
              width={796}
              height={1418}
              fetchPriority="high"
            />
            <div className="hero-badge">
              <span>Destaque da casa</span>
              <strong>Costela no fogo de chão</strong>
            </div>
          </div>
        </section>

        {/* PROGRAMA */}
        <section id="programa" className="section">
          <div className="section-head">
            <p className="kicker">Escolha o seu programa</p>
            <h2>Um lugar, quatro jeitos de aproveitar o dia</h2>
          </div>
          <div className="cards">
            <article className="card">
              <span className="card-icon" aria-hidden="true">🍽️</span>
              <h3>Almoço em família</h3>
              <p>Comida caseira goiana, à la carte, com mesa na sombra e vista para o lago.
                Criança corre, vó descansa, ninguém tem pressa.</p>
            </article>
            <article className="card">
              <span className="card-icon" aria-hidden="true">🎣</span>
              <h3>Pesca esportiva</h3>
              <p><b>{business.prices.pescaEsportiva}.</b> Caranha e tilápia. Traga seu
                equipamento e use anzol sem fisga: o peixe volta para a água.</p>
            </article>
            <article className="card">
              <span className="card-icon" aria-hidden="true">🐟</span>
              <h3>Pesque e leve</h3>
              <p>Pescou, pesou, levou. <b>{business.prices.ate5kg}</b> até 5 kg e
                <b> {business.prices.acima5kg}</b> acima disso.</p>
            </article>
            <article className="card card-accent">
              <span className="card-icon" aria-hidden="true">🎉</span>
              <h3>Sua festa aqui</h3>
              <p>Aniversário, batizado, confraternização. <b>Não cobramos o espaço</b>:
                o grupo paga só o que consumir.</p>
              <a href="#festas" className="card-link" data-track="menu_click" data-local="card_festa">Ver como funciona →</a>
            </article>
          </div>
        </section>

        {/* COZINHA */}
        <section id="cozinha" className="section section-dark">
          <div className="split">
            <div className="split-media mosaic">
              <img src="/img/buffet-carne-de-lata.webp" alt="Carne de lata servida no buffet do Carro de Boi" width={952} height={470} loading="lazy" />
              <img src="/img/costela-quadrada.webp" alt="Costela no fogo de chão" width={796} height={1000} loading="lazy" />
              <img src="/img/mesa-beira-do-lago.webp" alt="Casal almoçando em mesa na beira do lago" width={796} height={710} loading="lazy" />
            </div>
            <div className="split-copy">
              <p className="kicker kicker-gold">Da cozinha da roça</p>
              <h2>Quem vem pela pesca volta pela comida</h2>
              <p>
                É o que mais aparece nas avaliações: a carne de lata, a porção de peixe e o
                tempero de casa. Feito na hora, servido farto, com preço justo.
              </p>
              <ul className="menu-list">
                <li><b>Carne de lata</b><span>a estrela da casa</span></li>
                <li><b>Costela no fogo de chão</b><span>horas no braseiro</span></li>
                <li><b>Filé de tilápia e caranha</b><span>o mais pedido</span></li>
                <li><b>Disco de peixe</b><span>novidade para acompanhar a gelada</span></li>
                <li><b>Porções e cerveja gelada</b><span>para a tarde render</span></li>
              </ul>
              <a
                className="btn btn-gold"
                href={waLink("Olá! Vim pelo site. Qual é o cardápio de hoje?")}
                target="_blank"
                rel="noopener"
                data-track="whatsapp_click"
                data-local="cozinha"
                data-label="cardapio_hoje"
              >
                Perguntar o cardápio de hoje
              </a>
            </div>
          </div>
        </section>

        {/* PROVA SOCIAL */}
        <section id="avaliacoes" className="section">
          <div className="section-head">
            <p className="kicker">{business.rating.count} avaliações no Google · nota {business.rating.value}</p>
            <h2>O que dizem de quem já passou o dia aqui</h2>
          </div>
          <div className="quotes">
            <blockquote>
              <Stars />
              <p>“Fizemos a festa de aniversário da minha mãe lá! Eles não cobram o espaço, somente o consumo. Evento para 40 pessoas, todas elogiaram.”</p>
              <cite>Lirian · Local Guide no Google</cite>
            </blockquote>
            <blockquote>
              <Stars />
              <p>“Ótimo local para passeio, simples, rústico, agradável. Almoço com carne da lata é uma delícia.”</p>
              <cite>Domercil · Local Guide no Google</cite>
            </blockquote>
            <blockquote>
              <Stars />
              <p>“Ambiente familiar, comida deliciosa, comemos porção de caranha e tilápia.”</p>
              <cite>Avaliação no Google</cite>
            </blockquote>
          </div>
        </section>

        {/* FESTAS */}
        <section id="festas" className="section section-cream">
          <div className="split split-rev">
            <div className="split-copy">
              <p className="kicker">Festas e confraternizações</p>
              <h2>Sua festa na roça, sem pagar aluguel de salão</h2>
              <p>
                A gente prepara as mesas, decora com flores e cuida da comida. Você só
                convida. O espaço não é cobrado: o grupo paga o consumo.
              </p>
              <ul className="checks">
                <li>Aniversários, batizados, Dia das Mães e confraternização de empresa</li>
                <li>Buffet caseiro ou à la carte, você escolhe</li>
                <li>Mesas montadas e decoradas para o seu grupo</li>
                <li>Área verde e lago para quem gosta de pescar enquanto a festa acontece</li>
              </ul>
              <div className="festa-photos">
                <img src="/img/espaco-festa.webp" alt="Mesas decoradas para festa" width={796} height={440} loading="lazy" />
                <img src="/img/bolo-aniversario.webp" alt="Bolo de aniversário em festa no Carro de Boi" width={796} height={1150} loading="lazy" />
              </div>
            </div>
            <QuoteForm />
          </div>
        </section>

        {/* PREÇOS */}
        <section id="precos" className="section">
          <div className="section-head">
            <p className="kicker">Sem surpresa na conta</p>
            <h2>Preços e regras da casa</h2>
          </div>
          <div className="price-grid">
            <div className="price">
              <span>Entrada</span>
              <strong>Grátis</strong>
              <small>Pague só o que consumir</small>
            </div>
            <div className="price">
              <span>Pesca esportiva</span>
              <strong>R$ 20</strong>
              <small>por pessoa · anzol sem fisga</small>
            </div>
            <div className="price">
              <span>Peixe para levar</span>
              <strong>R$ 30/kg</strong>
              <small>até 5 kg</small>
            </div>
            <div className="price">
              <span>Peixe para levar</span>
              <strong>R$ 35/kg</strong>
              <small>acima de 5 kg</small>
            </div>
          </div>
          <div className="rules">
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
              <p className="kicker kicker-gold">Como chegar</p>
              <h2>GO-469, km 7, na saída de Trindade para Goianira</h2>
              <p>{business.hours}.</p>
              <div className="contact-list">
                <a href={business.mapsUrl} target="_blank" rel="noopener" data-track="directions_click" data-local="chegar">
                  📍 Abrir rota no Google Maps
                </a>
                {business.phones.map((p) => (
                  <a key={p.e164} href={`tel:+${p.e164}`} data-track="phone_click" data-local="chegar">
                    📞 {p.label}
                  </a>
                ))}
                <a href={business.instagram} target="_blank" rel="noopener" data-track="instagram_click" data-local="chegar">
                  📸 @pesquepaguecarrodeb
                </a>
              </div>
            </div>
            <div className="map">
              <iframe
                title="Mapa do Pesque Pague Carro de Boi"
                src={`https://www.google.com/maps?q=${business.lat},${business.lng}&z=15&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="duvidas" className="section">
          <div className="section-head">
            <p className="kicker">Perguntas frequentes</p>
            <h2>Antes de pegar a estrada</h2>
          </div>
          <div className="faq">
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA FINAL */}
        <section id="cta" className="cta-final">
          <h2>O próximo domingo já tem programa.</h2>
          <p>Chame no WhatsApp, tire sua dúvida e venha passar o dia com a gente.</p>
          <a
            className="btn btn-whats btn-lg"
            href={waLink(msgVisita)}
            target="_blank"
            rel="noopener"
            data-track="whatsapp_click"
            data-local="cta_final"
          >
            <WhatsIcon /> Falar com o Carro de Boi
          </a>
        </section>
      </main>

      <footer className="footer">
        <img src="/img/logo.webp" alt="Logo Pesque Pague Carro de Boi" width={72} height={72} loading="lazy" />
        <p>
          <b>{business.name}</b> · {business.address} · {business.city}-{business.state} · CEP {business.postalCode}
        </p>
        <p>{business.hours}</p>
        <p className="credit">
          Site por <a href="https://trackfor.com.br" target="_blank" rel="noopener">Track For</a>
        </p>
      </footer>

      <a
        className="float-whats"
        href={waLink(msgVisita)}
        target="_blank"
        rel="noopener"
        aria-label="Chamar no WhatsApp"
        data-track="whatsapp_click"
        data-local="flutuante"
      >
        <WhatsIcon />
      </a>
    </>
  );
}
