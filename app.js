// --------- ESTADO GLOBAL ---------
let currentLang = "pt";
let currentCategory = "tudo";
let searchTerm = "";
let favoritos = new Set(); // "categoria|nome"
let itemAtual = null;      // item aberto no modal
let lastFocusEl = null;

const LS_KEY_FAVS = "vb_favoritos_v1";
const LS_KEY_LANG = "vb_lang_v1";

// --------- ELEMENTOS DOM ---------
const cardsContainer = document.getElementById("cards-container");
const filterButtons = document.querySelectorAll(".filter-btn");
const langButtons = document.querySelectorAll(".lang-btn");
const searchInput = document.getElementById("search-input");
const scrollTopBtn = document.getElementById("scroll-top");
const shareFavsBtn = document.getElementById("btn-share-favs");

// Modal
const modal = document.getElementById("detail-modal");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalTitle = document.getElementById("modal-title");
const modalCategory = document.getElementById("modal-category");
const modalDesc = document.getElementById("modal-desc");
const modalMapText = document.getElementById("modal-map-text");
const modalOpenMapsBtn = document.getElementById("modal-open-maps");
const modalMapIframe = document.getElementById("modal-map-iframe");
const favToggleBtn = document.getElementById("fav-toggle");
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

// QR Modal
const qrModal = document.getElementById("qr-modal");
const qrCloseBtn = document.getElementById("qr-close-btn");
const qrTitle = document.getElementById("qr-title");
const qrText = document.getElementById("qr-text");
const qrHint = document.getElementById("qr-hint");
const qrCanvas = document.getElementById("qr-canvas");
const qrCopyBtn = document.getElementById("qr-copy");
const qrClearBtn = document.getElementById("qr-clear");


// Outros textos estáticos
const brandTitleEl = document.getElementById("brand-title");
const brandTaglineEl = document.getElementById("brand-tagline");
const h1El = document.getElementById("main-heading");
const subtitleEl = document.getElementById("subtitle");
const btnMain = document.getElementById("btn-cat-main");
const btnFavs = document.getElementById("btn-cat-favs");
const btnPraias = document.getElementById("btn-cat-praias");
const btnLocais = document.getElementById("btn-cat-locais");
const btnSuper = document.getElementById("btn-cat-super");
const btnRest = document.getElementById("btn-cat-rest");
const btnChurras = document.getElementById("btn-cat-churras");
const btnBares = document.getElementById("btn-cat-bares");
const btnEventos = document.getElementById("btn-cat-eventos");
const btnFast = document.getElementById("btn-cat-fast");
const btnMapAll = document.getElementById("btn-map-all");
const contactBtn = document.getElementById("contact-btn");
const footer1 = document.getElementById("footer-line1");
const footer2 = document.getElementById("footer-line2");
const tabInfo = document.getElementById("tab-info");
const tabPhotos = document.getElementById("tab-photos");
const tabMap = document.getElementById("tab-map");
const tabEvent = document.getElementById("tab-event");
const eventDateEl = document.getElementById("event-date");
const eventMetaEl = document.getElementById("event-meta");
const eventAddCalBtn = document.getElementById("event-add-calendar");
const eventCopyBtn = document.getElementById("event-copy");
const eventNoteEl = document.getElementById("event-note");

// Ícones por categoria
const iconByCat = {
  Praias: "🏖️",
  Locais: "📌",
  Supermercados: "🛒",
  Restaurantes: "🍽️",
  Churrasqueiras: "🔥",
  Bares: "🍹",
  FastFood: "🍔",
  Eventos: "📅"
};

// Imagens por categoria (URLs genéricas mas reais)


// Imagem "offline" por categoria (SVG embutido) — fica bonito e funciona sem fotos
const imgByCat = {
  Praias: svgDataUri("Praias", "#0ea5e9", "#22c55e", "🏖️"),
  Locais: svgDataUri("Locais", "#a855f7", "#22d3ee", "📌"),
  Supermercados: svgDataUri("Supermercados", "#22c55e", "#bef264", "🛒"),
  Restaurantes: svgDataUri("Restaurantes", "#fb923c", "#ec4899", "🍽️"),
  Churrasqueiras: svgDataUri("Churrasqueiras", "#f97316", "#b91c1c", "🔥"),
  Bares: svgDataUri("Bares", "#0ea5e9", "#6366f1", "🍹"),
  FastFood: svgDataUri("Fast food", "#ec4899", "#facc15", "🍔"),
  Eventos: svgDataUri("Eventos", "#22c55e", "#0ea5e9", "📅")
};

function svgDataUri(title, c1, c2, emoji) {
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${c1}"/>
        <stop offset="1" stop-color="${c2}"/>
      </linearGradient>
      <filter id="s" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="rgba(0,0,0,0.35)"/>
      </filter>
    </defs>
    <rect width="800" height="420" rx="36" fill="url(#g)"/>
    <circle cx="660" cy="120" r="90" fill="rgba(255,255,255,0.22)"/>
    <circle cx="120" cy="320" r="140" fill="rgba(255,255,255,0.12)"/>
    <text x="58" y="130" font-size="78" font-family="Poppins, Arial, sans-serif" font-weight="800" fill="rgba(255,255,255,0.95)" filter="url(#s)">${emoji}</text>
    <text x="150" y="130" font-size="48" font-family="Poppins, Arial, sans-serif" font-weight="800" fill="rgba(255,255,255,0.95)" filter="url(#s)">${escapeXml(title)}</text>
    <text x="150" y="185" font-size="22" font-family="Poppins, Arial, sans-serif" font-weight="600" fill="rgba(255,255,255,0.88)">VanBerto's Beach House • Baleal</text>
  </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg.trim());
}

function escapeXml(s) {
  return String(s).replace(/[<>&'"]/g, ch => ({ "<":"&lt;", ">":"&gt;", "&":"&amp;", "'":"&apos;", '"':"&quot;" }[ch]));
}


// --------- DADOS (PT + EN + ES + FR + dicas VanBerto's + horários) ---------
const data = {
  Praias: [
    {
      nome: "Praia do Baleal – Norte e Sul",
      descPT: "Praia icónica de Peniche, excelente para surf e famílias. A nossa praia — fica mesmo aqui ao pé!",
      descEN: "Iconic beach in Peniche, great for surfing and families. Our beach — right on the doorstep!",
      descES: "Playa icónica de Peniche, perfecta para surf y familias. ¡Está justo aquí al lado!",
      descFR: "Plage iconique de Peniche, excellente pour le surf et les familles. Notre plage — juste à côté !",
      tipVB: "O lado Norte é melhor para surf, o Sul é mais calmo e ideal para famílias com crianças.",
      mapa: "Praia do Baleal Peniche"
    },
    {
      nome: "Praia de Peniche de Cima",
      descPT: "Areia extensa, ótima para caminhadas e banhos tranquilos.",
      descEN: "Long sandy beach, perfect for walks and swimming.",
      descES: "Playa extensa, ideal para paseos y baños tranquilos.",
      descFR: "Grande plage de sable, parfaite pour les promenades et la baignade.",
      tipVB: "Ótima para caminhadas ao amanhecer — o silêncio e a luz são únicos.",
      mapa: "Praia de Peniche de Cima"
    },
    {
      nome: "Praia da Gamboa",
      descPT: "Ambiente muito calmo e familiar, ideal para relaxar.",
      descEN: "Calm and family-friendly beach, ideal to relax.",
      descES: "Ambiente muy tranquilo y familiar, ideal para relajarse.",
      descFR: "Plage calme et familiale, idéale pour se détendre.",
      tipVB: "O bar da Gamboa tem o melhor pôr do sol de Peniche — não percas!",
      mapa: "Praia da Gamboa Peniche"
    },
    {
      nome: "Praia da Consolação",
      descPT: "Conhecida pelas rochas ricas em iodo e águas terapêuticas. Ótima para snorkel.",
      descEN: "Known for iodine-rich rocks and therapeutic waters. Great for snorkelling.",
      descES: "Famosa por sus rocas ricas en yodo y aguas terapéuticas. Ideal para snorkel.",
      descFR: "Connue pour ses rochers riches en iode et ses eaux thérapeutiques. Idéale pour le snorkeling.",
      tipVB: "Perfeita para quem tem problemas respiratórios — o iodo faz maravilhas!",
      mapa: "Praia da Consolação Peniche"
    },
    {
      nome: "Praia dos Supertubos",
      descPT: "Onda tubular de nível mundial, palco do campeonato WSL. Espetáculo mesmo sem entrar na água!",
      descEN: "World-class tubular wave, WSL championship spot. Amazing to watch even from the shore!",
      descES: "Ola tubular de clase mundial, sede del campeonato WSL. ¡Espectacular incluso desde la orilla!",
      descFR: "Vague tubulaire de classe mondiale, site du championnat WSL. Spectaculaire même depuis la plage !",
      tipVB: "Mesmo que não surfes, vale a pena ir ver os tubos. De outubro a fevereiro as ondas são gigantescas.",
      mapa: "Praia dos Supertubos"
    },
    {
      nome: "Praia do Portinho da Areia Sul",
      descPT: "Pequena baía abrigada, muito fotogénica e ideal para snorkel.",
      descEN: "Small sheltered bay, very picturesque and great for snorkelling.",
      descES: "Pequeña bahía resguardada, muy fotogénica e ideal para snorkel.",
      descFR: "Petite baie abritée, très photogénique et idéale pour le snorkeling.",
      tipVB: "Uma das praias mais bonitas da zona — leva a câmara porque as fotos ficam incríveis!",
      mapa: "Portinho da Areia Sul Peniche"
    },
    {
      nome: "Praia do Molhe Leste",
      descPT: "Boa para surf e pôr do sol junto ao molhe do porto.",
      descEN: "Popular for surf and sunsets near the harbour pier.",
      descES: "Popular para surf y atardeceres junto al muelle.",
      descFR: "Populaire pour le surf et les couchers de soleil près de la digue.",
      tipVB: "Fica mesmo ao lado do porto — combinam bem um passeio pela doca e um gelado no final.",
      mapa: "Praia do Molhe Leste"
    },
    {
      nome: "Praia de São Bernardino",
      descPT: "Praia familiar e sossegada, a poucos minutos de Peniche.",
      descEN: "Quiet family beach, a short drive from Peniche.",
      descES: "Playa familiar y tranquila, a pocos minutos de Peniche.",
      descFR: "Plage familiale et calme, à quelques minutes de Peniche.",
      tipVB: "Menos conhecida pelos turistas — se quiseres praia sossegada é esta!",
      mapa: "Praia de São Bernardino"
    }
  ],
  Locais: [
    {
      nome: "Ilha do Baleal",
      descPT: "Ilhote ligado por istmo de areia, perfeito para fotos e passeios ao pôr do sol.",
      descEN: "Small island connected by a sand isthmus, perfect for photos and sunset walks.",
      descES: "Pequeña isla unida por un istmo de arena, perfecta para fotos y paseos al atardecer.",
      descFR: "Petit îlot relié par un isthme de sable, parfait pour les photos et les promenades au coucher du soleil.",
      tipVB: "Fica mesmo à frente do VanBerto's! Dá uma volta ao ilhote — demora 20 minutos e vale cada segundo.",
      mapa: "Ilha do Baleal"
    },
    {
      nome: "Berlengas",
      descPT: "Reserva natural com águas cristalinas e muito peixe. Acesso de barco a partir de Peniche (45 min).",
      descEN: "Natural reserve with crystal clear waters. Boat trip from Peniche (45 min).",
      descES: "Reserva natural con aguas cristalinas. Barco desde Peniche (45 min).",
      descFR: "Réserve naturelle aux eaux cristallines. Bateau depuis Peniche (45 min).",
      tipVB: "Reserva o barco com antecedência — enche rápido no verão! Vale muito a pena, é um dia inesquecível.",
      mapa: "Ilhas Berlengas"
    },
    {
      nome: "Fortaleza de Peniche – Museu da Resistência",
      descPT: "Antiga prisão política do Estado Novo, hoje museu de memória com vista para o mar.",
      descEN: "Former political prison during the dictatorship, now a moving memory museum.",
      descES: "Antigua prisión política, hoy museo de memoria con vistas al mar.",
      descFR: "Ancienne prison politique, aujourd'hui musée de mémoire avec vue sur la mer.",
      tipVB: "Um sítio muito especial. A vista do topo das muralhas para as Berlengas é de cortar a respiração.",
      mapa: "Fortaleza de Peniche"
    },
    {
      nome: "Farol do Cabo Carvoeiro",
      descPT: "Miradouro com vista deslumbrante sobre o Atlântico e as ilhas Berlengas.",
      descEN: "Stunning viewpoint over the Atlantic and the Berlengas islands.",
      descES: "Mirador con vistas impresionantes al Atlántico y las islas Berlengas.",
      descFR: "Belvédère avec une vue imprenable sur l'Atlantique et les îles Berlengas.",
      tipVB: "Obrigatório ao final da tarde — o pôr do sol daqui é simplesmente mágico. Leva um casaco!",
      mapa: "Cabo Carvoeiro"
    },
    {
      nome: "Castelo de Óbidos",
      descPT: "Vila medieval encantadora com muralhas intactas, a cerca de 25 minutos de Peniche.",
      descEN: "Charming medieval walled village, about 25 minutes away.",
      descES: "Encantadora villa medieval amurallada, a unos 25 minutos.",
      descFR: "Charmant village médiéval fortifié, à environ 25 minutes.",
      tipVB: "Experimenta a ginjinha em copinhos de chocolate — é a tradição local. Visita de manhã para evitar as multidões.",
      mapa: "Castelo de Óbidos"
    },
    {
      nome: "Dino Parque da Lourinhã",
      descPT: "Parque temático com dinossauros em tamanho real, ótimo para famílias.",
      descEN: "Outdoor dinosaur theme park, great for families.",
      descES: "Parque temático con dinosaurios a tamaño real, ideal para familias.",
      descFR: "Parc à thème avec des dinosaures grandeur nature, idéal pour les familles.",
      tipVB: "As crianças ficam loucas! Fica a 20 minutos — uma boa saída para um dia diferente.",
      mapa: "Dino Parque Lourinhã"
    },
    {
      nome: "Jardim Buddha Eden",
      descPT: "Grande jardim oriental com esculturas, lagos e budas gigantes.",
      descEN: "Huge oriental garden with giant sculptures, lakes and buddhas.",
      descES: "Enorme jardín oriental con esculturas gigantes, lagos y budas.",
      descFR: "Immense jardin oriental avec des sculptures géantes, des lacs et des bouddhas.",
      tipVB: "Um sítio surpreendente que pouca gente conhece — as fotos ficam incríveis e é muito tranquilo.",
      mapa: "Buddha Eden Bombarral"
    },
    {
      nome: "Praia da Foz do Arelho",
      descPT: "Onde a lagoa de Óbidos encontra o mar — ótima para famílias e desportos náuticos.",
      descEN: "Where the Óbidos lagoon meets the sea — great for families and water sports.",
      descES: "Donde la laguna de Óbidos se encuentra con el mar — ideal para familias y deportes náuticos.",
      descFR: "Là où le lagon d'Óbidos rencontre la mer — idéal pour les familles et les sports nautiques.",
      tipVB: "A lagoa é mais quente e calma que o mar — perfeita para crianças pequenas.",
      mapa: "Praia da Foz do Arelho"
    },
    {
      nome: "Museu da Renda de Bilros",
      descPT: "Museu dedicado à famosa renda de bilros de Peniche — uma arte artesanal única.",
      descEN: "Museum dedicated to Peniche's unique bobbin lace handicraft tradition.",
      descES: "Museo dedicado al encaje de bolillos de Peniche, una artesanía única.",
      descFR: "Musée dédié à la dentelle aux fuseaux de Peniche, un artisanat unique.",
      tipVB: "Adorámos visitar — as senhoras ainda fazem renda ao vivo. Uma arte incrível de se ver.",
      mapa: "Museu da Renda de Bilros Peniche"
    }
  ],
  Supermercados: [
    {
      nome: "Continente",
      descPT: "Maior supermercado de Peniche, com grande variedade de produtos.",
      descEN: "Largest supermarket in Peniche with a wide variety.",
      descES: "El supermercado más grande de Peniche, con gran variedad.",
      descFR: "Le plus grand supermarché de Peniche, avec une grande variété.",
      tipVB: "Tem tudo — frutas, peixe, bebidas, produtos de higiene. É a nossa escolha principal.",
      horarios: ["Fechado","08:00–21:00","08:00–21:00","08:00–21:00","08:00–21:00","08:00–21:00","08:00–21:00"],
      mapa: "Continente Peniche"
    },
    {
      nome: "Pingo Doce",
      descPT: "Bons produtos frescos e preços competitivos.",
      descEN: "Good fresh produce and competitive prices.",
      descES: "Buenos productos frescos y precios competitivos.",
      descFR: "Bons produits frais et prix compétitifs.",
      tipVB: "Os produtos de marca própria são muito bons e baratos.",
      horarios: ["09:00–20:00","08:00–21:00","08:00–21:00","08:00–21:00","08:00–21:00","08:00–21:00","08:00–21:00"],
      mapa: "Pingo Doce Peniche"
    },
    {
      nome: "Lidl",
      descPT: "Opção económica com produtos essenciais e boas promoções semanais.",
      descEN: "Budget-friendly with essentials and good weekly deals.",
      descES: "Opción económica con esenciales y buenas ofertas semanales.",
      descFR: "Option économique avec l'essentiel et de bonnes promotions hebdomadaires.",
      tipVB: "Ótimo para fruta, iogurtes e snacks. As promoções de quinta-feira são sempre uma surpresa!",
      horarios: ["09:00–20:00","08:00–21:00","08:00–21:00","08:00–21:00","08:00–21:00","08:00–21:00","08:00–21:00"],
      mapa: "Lidl Peniche"
    },
    {
      nome: "Intermarché",
      descPT: "Supermercado completo com talho, peixaria e posto de combustível.",
      descEN: "Full supermarket with butcher, fishmonger and petrol station.",
      descES: "Supermercado completo con carnicería, pescadería y gasolinera.",
      descFR: "Supermarché complet avec boucherie, poissonnerie et station-service.",
      tipVB: "O peixe fresco daqui é muito bom — Peniche é terra de pesca e nota-se na qualidade!",
      horarios: ["09:00–19:00","08:00–20:00","08:00–20:00","08:00–20:00","08:00–20:00","08:00–20:00","08:00–20:00"],
      mapa: "Intermarché Peniche"
    },
    {
      nome: "Aldi",
      descPT: "Prático para compras rápidas do dia-a-dia com bons preços.",
      descEN: "Practical for quick everyday shopping at good prices.",
      descES: "Práctico para compras rápidas del día a día a buenos precios.",
      descFR: "Pratique pour les courses rapides du quotidien à bons prix.",
      tipVB: "Muito perto do centro — ideal quando só precisas de algumas coisas.",
      horarios: ["09:00–20:00","08:00–21:00","08:00–21:00","08:00–21:00","08:00–21:00","08:00–21:00","08:00–21:00"],
      mapa: "Aldi Peniche"
    }
  ],
  Restaurantes: [
    {
      nome: "Tasca do Joel",
      descPT: "Restaurante clássico de Peniche para peixe fresco e marisco. Ambiente familiar e autêntico.",
      descEN: "Classic Peniche restaurant for fresh fish and seafood. Family and authentic feel.",
      descES: "Restaurante clásico de Peniche para pescado fresco y marisco. Ambiente familiar y auténtico.",
      descFR: "Restaurant classique de Peniche pour poisson frais et fruits de mer. Ambiance familiale et authentique.",
      tipVB: "Um dos nossos favoritos! O peixe grelhado e as amêijoas à Bulhão Pato são imperdíveis.",
      mapa: "Tasca do Joel Peniche"
    },
    {
      nome: "Taberna do Ganhão",
      descPT: "Petiscos e pratos típicos portugueses num espaço acolhedor e descontraído.",
      descEN: "Traditional Portuguese tapas and dishes in a warm, relaxed space.",
      descES: "Tapas y platos típicos portugueses en un espacio acogedor y relajado.",
      descFR: "Tapas et plats typiques portugais dans un espace chaleureux et décontracté.",
      tipVB: "Perfeito para um jantar tardio com amigos. O polvo à lagareiro é divinal!",
      mapa: "Taberna do Ganhão Peniche"
    },
    {
      nome: "O Pedro",
      descPT: "Excelente peixe grelhado e comida tradicional portuguesa com preços honestos.",
      descEN: "Excellent grilled fish and local cuisine at honest prices.",
      descES: "Excelente pescado a la brasa y cocina tradicional portuguesa a precios honestos.",
      descFR: "Excellent poisson grillé et cuisine locale à prix honnêtes.",
      tipVB: "Muito bom e sempre cheio — reserva mesa com antecedência no verão!",
      mapa: "Restaurante O Pedro Peniche"
    },
    {
      nome: "D Raiz",
      descPT: "Cozinha moderna com sabores regionais e ingredientes locais.",
      descEN: "Modern cuisine with regional flavours and local ingredients.",
      descES: "Cocina moderna con sabores regionales e ingredientes locales.",
      descFR: "Cuisine moderne aux saveurs régionales et aux ingrédients locaux.",
      tipVB: "Para uma refeição mais especial — a carta muda com a estação e está sempre deliciosa.",
      mapa: "D Raiz Peniche"
    },
    {
      nome: "Italiano O Outro",
      descPT: "Massas artesanais e pizzas num ambiente descontraído. Ótimo para famílias.",
      descEN: "Handmade pasta and pizzas in a relaxed atmosphere. Great for families.",
      descES: "Pasta artesanal y pizzas en ambiente relajado. Perfecto para familias.",
      descFR: "Pâtes maison et pizzas dans une ambiance décontractée. Idéal pour les familles.",
      tipVB: "A nossa escolha quando queremos pizza — as massas frescas são feitas na hora!",
      mapa: "Italiano O Outro Peniche"
    },
    {
      nome: "Mundano Baleal",
      descPT: "Restaurante jovem com vista para o mar, cocktails e ambiente animado.",
      descEN: "Trendy spot with sea view, cocktails and a lively vibe.",
      descES: "Restaurante moderno con vista al mar, cócteles y ambiente animado.",
      descFR: "Restaurant tendance avec vue sur la mer, cocktails et ambiance animée.",
      tipVB: "Ótimo para um jantar com vista para o oceano. Os cocktails são muito bons!",
      mapa: "Mundano Baleal"
    },
    {
      nome: "Maresia",
      descPT: "Restaurante mesmo na praia do Baleal, com boa comida e ambiente de verão.",
      descEN: "Right on Baleal beach, good food and summer vibes.",
      descES: "Justo en la playa de Baleal, buena comida y ambiente veraniego.",
      descFR: "Directement sur la plage de Baleal, bonne cuisine et ambiance estivale.",
      tipVB: "Adoramos o pequeno-almoço aqui ao fim de semana — os ovos Benedict são de outro mundo!",
      mapa: "Maresia Baleal"
    },
    {
      nome: "Miyabi Sushi",
      descPT: "Sushi fresco e variado, uma boa alternativa ao peixe grelhado.",
      descEN: "Fresh and varied sushi, a great alternative to grilled fish.",
      descES: "Sushi fresco y variado, una buena alternativa al pescado a la brasa.",
      descFR: "Sushis frais et variés, une bonne alternative au poisson grillé.",
      tipVB: "Surpreendentemente bom para uma cidade de praia! O sushi de peixe local é muito fresco.",
      mapa: "Miyabi Sushi Peniche"
    },
    {
      nome: "Marisqueira Mirandum",
      descPT: "Marisqueira muito procurada pelos visitantes, com marisco fresquíssimo.",
      descEN: "Very popular seafood restaurant with the freshest shellfish.",
      descES: "Marisquería muy popular entre los visitantes, con marisco fresquísimo.",
      descFR: "Restaurant de fruits de mer très populaire, avec des produits ultra-frais.",
      tipVB: "As lagostas e as gambas são espetaculares — para uma refeição especial!",
      mapa: "Marisqueira Mirandum Peniche"
    },
    {
      nome: "Marisqueira dos Cortiçais",
      descPT: "Marisco tradicional muito apreciado pelos locais — um sinal de qualidade.",
      descEN: "Traditional seafood, highly appreciated by locals — always a good sign.",
      descES: "Marisco tradicional muy apreciado por los lugareños — siempre buena señal.",
      descFR: "Fruits de mer traditionnels très appréciés des locaux — toujours bon signe.",
      tipVB: "O sítio preferido dos pescadores locais — quando os locais comem lá, é sempre bom sinal!",
      mapa: "Marisqueira dos Cortiçais Peniche"
    },
    {
      nome: "Bateira",
      descPT: "Restaurante descontraído junto ao mar com bons petiscos e refeições.",
      descEN: "Relaxed beachside spot for snacks and full meals.",
      descES: "Lugar relajado junto al mar para tapas y comidas completas.",
      descFR: "Endroit décontracté en bord de mer pour grignoter ou dîner.",
      tipVB: "Ótimo para um almoço rápido depois da praia — o prego no pão é muito bom!",
      mapa: "Restaurante Bateira Peniche"
    }
  ],
  Churrasqueiras: [
    {
      nome: "A Caseirinha",
      descPT: "Frango de churrasco muito saboroso — um clássico em Peniche.",
      descEN: "Very tasty grilled chicken — a Peniche classic.",
      descES: "Pollo a la brasa muy sabroso — un clásico en Peniche.",
      descFR: "Poulet grillé très savoureux — un classique à Peniche.",
      tipVB: "O nosso take-away de eleição! O frango com piri-piri daqui é fantástico. Chega cedo — esgota rápido!",
      mapa: "Churrasqueira A Caseirinha Peniche"
    },
    {
      nome: "Churrasqueira O Nortista",
      descPT: "Take-away muito popular entre os residentes, ótimo custo-benefício.",
      descEN: "Popular takeaway among locals, great value for money.",
      descES: "Comida para llevar muy popular entre los residentes, excelente relación calidad-precio.",
      descFR: "Plats à emporter très populaires chez les résidents, excellent rapport qualité-prix.",
      tipVB: "Rápido, barato e muito bom — ideal quando se quer uma refeição sem complicações.",
      mapa: "Churrasqueira O Nortista Peniche"
    },
    {
      nome: "Churrasqueira Vó Dina",
      descPT: "Refeições económicas, bem servidas e com sabor a casa.",
      descEN: "Budget-friendly, generous portions with a home-cooked feel.",
      descES: "Comidas económicas, bien servidas y con sabor casero.",
      descFR: "Repas économiques, bien servis et cuisinés maison.",
      tipVB: "Ótimo para um jantar económico sem abdicar da qualidade. A caldeirada é especial!",
      mapa: "Churrasqueira Vó Dina Peniche"
    }
  ],
  Bares: [
    {
      nome: "Danau Beach Bar",
      descPT: "Bar de praia com ambiente tropical e descontraído no Baleal.",
      descEN: "Tropical style beach bar in Baleal with a relaxed vibe.",
      descES: "Bar de playa con ambiente tropical y relajado en Baleal.",
      descFR: "Bar de plage au style tropical et décontracté à Baleal.",
      tipVB: "O nosso bar de praia favorito aqui no Baleal! Os caipirinhas são perfeitos ao fim do dia.",
      mapa: "Danau Beach Bar Baleal"
    },
    {
      nome: "Bar do Quebrado",
      descPT: "Bar junto à praia, ótimo para o final da tarde e ver o pôr do sol.",
      descEN: "Chilled beach bar, great for late afternoon and watching the sunset.",
      descES: "Bar junto a la playa, ideal para el final de la tarde y ver el atardecer.",
      descFR: "Bar de plage sympa, idéal pour la fin d'après-midi et le coucher du soleil.",
      tipVB: "Vista fantástica para o pôr do sol — um copo na mão e o sol a descer. Perfeito!",
      mapa: "Bar do Quebrado Peniche"
    },
    {
      nome: "Bar do Bruno",
      descPT: "Bar simples, animado e muito popular entre surfistas e locais.",
      descEN: "Simple and lively bar, very popular with surfers and locals.",
      descES: "Bar sencillo y animado, muy popular entre surfistas y lugareños.",
      descFR: "Bar simple et animé, très populaire parmi les surfeurs et les habitants.",
      tipVB: "Se quiseres conhecer a vibe local de Peniche, é aqui. Sempre com boa música!",
      mapa: "Bar do Bruno Peniche"
    },
    {
      nome: "Java House",
      descPT: "Café e bar com ambiente jovem, boa música e cocktails criativos.",
      descEN: "Cafe and bar with a young vibe, good music and creative cocktails.",
      descES: "Café y bar con ambiente joven, buena música y cócteles creativos.",
      descFR: "Café et bar avec une ambiance jeune, bonne musique et cocktails créatifs.",
      tipVB: "Ótimo para um brunch relaxado ou para começar a noite. O café é muito bom!",
      mapa: "Java House Peniche"
    },
    {
      nome: "Gamboa Bar",
      descPT: "Perfeito para ver o pôr do sol na Praia da Gamboa com uma bebida na mão.",
      descEN: "Perfect spot to watch the sunset at Gamboa beach with a drink in hand.",
      descES: "El lugar perfecto para ver el atardecer en la playa de Gamboa con una bebida.",
      descFR: "L'endroit parfait pour regarder le coucher de soleil à Gamboa avec un verre.",
      tipVB: "Um dos melhores pôres do sol de Peniche — chega um pouco antes para garantir lugar.",
      mapa: "Gamboa Bar Peniche"
    },
    {
      nome: "Tribo da Praia",
      descPT: "Bar alternativo e descontraído no Baleal, com música ao vivo e ambiente surf.",
      descEN: "Alternative and relaxed bar in Baleal, with live music and surf vibes.",
      descES: "Bar alternativo y relajado en Baleal, con música en vivo y ambiente surf.",
      descFR: "Bar alternatif et décontracté à Baleal, avec musique live et ambiance surf.",
      tipVB: "Às sextas-feiras têm música ao vivo — muito boa vibração!",
      mapa: "Tribo da Praia Baleal"
    },
    {
      nome: "The Base",
      descPT: "Bar animado com música e muita energia surfista no Baleal.",
      descEN: "Lively bar with music and lots of surf energy in Baleal.",
      descES: "Bar animado con música y mucha energía surfera en Baleal.",
      descFR: "Bar animé avec musique et plein d'énergie surf à Baleal.",
      tipVB: "Bom para noites mais animadas — fica mesmo na zona do Baleal, muito perto de casa!",
      mapa: "The Base Baleal"
    },
    {
      nome: "Supertubos Beach Bar",
      descPT: "Bar mesmo em frente às ondas de Supertubos, ótimo para ver surf.",
      descEN: "Bar right in front of Supertubos waves, great for watching surf.",
      descES: "Bar justo frente a las olas de Supertubos, ideal para ver surf.",
      descFR: "Bar directement devant les vagues de Supertubos, idéal pour regarder le surf.",
      tipVB: "Ver surf de copo na mão é uma experiência única — especialmente no inverno com ondas grandes!",
      mapa: "Supertubos Beach Bar"
    },
    {
      nome: "Bananas Beach Bar",
      descPT: "Bar colorido e divertido, diretamente na praia do Baleal.",
      descEN: "Colourful and fun beach bar right on Baleal beach.",
      descES: "Bar colorido y divertido, directamente en la playa de Baleal.",
      descFR: "Bar coloré et amusant, directement sur la plage de Baleal.",
      tipVB: "Ótimo para um almoço descontraído de pés na areia — os batidos são deliciosos!",
      mapa: "Bananas Beach Bar Baleal"
    }
  ],
  FastFood: [
    {
      nome: "Burger King",
      descPT: "Fast-food internacional perto da zona comercial de Peniche.",
      descEN: "International fast-food near Peniche's commercial area.",
      descES: "Comida rápida internacional cerca de la zona comercial de Peniche.",
      descFR: "Restauration rapide internationale près de la zone commerciale de Peniche.",
      tipVB: "Quando as crianças insistem! Fica no centro comercial a 5 minutos de carro.",
      mapa: "Burger King Peniche"
    },
    {
      nome: "Telepizza",
      descPT: "Pizzas para levar ou pedir entrega em casa — rápido e prático.",
      descEN: "Pizza for takeaway or home delivery — quick and convenient.",
      descES: "Pizzas para llevar o pedir a domicilio — rápido y práctico.",
      descFR: "Pizzas à emporter ou en livraison — rapide et pratique.",
      tipVB: "Boa opção para quando estão todos cansados e querem uma noite de filme com pizza!",
      mapa: "Telepizza Peniche"
    },
    {
      nome: "Duna Kebab",
      descPT: "Kebabs e refeições rápidas muito populares entre os surfistas.",
      descEN: "Kebabs and quick meals very popular with surfers.",
      descES: "Kebabs y comidas rápidas muy populares entre los surfistas.",
      descFR: "Kebabs et repas rapides très populaires parmi les surfeurs.",
      tipVB: "Depois de um dia de surf, um kebab grande resolve tudo! Atende tarde — ótimo para saídas noturnas.",
      mapa: "Duna Kebab Peniche"
    },
    {
      nome: "Yo-Yo Kebab e Pizzas",
      descPT: "Kebabs, pizzas e hambúrgueres — boa variedade para toda a família.",
      descEN: "Kebabs, pizzas and burgers — great variety for the whole family.",
      descES: "Kebabs, pizzas y hamburguesas — gran variedad para toda la familia.",
      descFR: "Kebabs, pizzas et burgers — grande variété pour toute la famille.",
      tipVB: "Prático e rápido quando o tempo escasseia. As pizzas são surpreendentemente boas!",
      mapa: "Yo Yo Kebab Peniche"
    },
    {
      nome: "Boina Verde Snack-Bar",
      descPT: "Petiscos e refeições rápidas num ambiente local e descontraído.",
      descEN: "Snacks and quick meals in a local, relaxed setting.",
      descES: "Tapas y comidas rápidas en un ambiente local y relajado.",
      descFR: "Snacks et repas rapides dans un cadre local et décontracté.",
      tipVB: "Um sítio simpático para um almoço rápido e sem pretensões. Os bifanas são muito bons!",
      mapa: "Boina Verde Peniche"
    }
  ],
  Eventos: [
    {
      nome: "Mercado Municipal de Peniche",
      descPT: "Bom local para ver peixe fresco, produtos regionais e sentir o ritmo da cidade. Aos sábados de manhã é especial.",
      descEN: "Great place to see fresh fish, regional products and the town vibe. Saturday mornings are special.",
      descES: "Buen lugar para ver pescado fresco, productos regionales y el ritmo de la ciudad. Los sábados por la mañana son especiales.",
      descFR: "Bon endroit pour voir du poisson frais, des produits régionaux et l'ambiance de la ville. Les matins du samedi sont particuliers.",
      tipVB: "Vão de manhã cedo ao sábado — é quando está mais animado e o peixe está mais fresco!",
      mapa: "Mercado Municipal de Peniche"
    },
    {
      nome: "Cabo Carvoeiro – Pôr do Sol",
      descPT: "Miradouro com vistas incríveis. Ir ao final da tarde para ver o pôr do sol sobre o Atlântico.",
      descEN: "Viewpoint with amazing scenery. Go in the late afternoon for the sunset over the Atlantic.",
      descES: "Mirador con vistas increíbles. Ir al atardecer para ver el sol ponerse sobre el Atlántico.",
      descFR: "Belvédère avec des vues incroyables. Y aller en fin d'après-midi pour le coucher de soleil sur l'Atlantique.",
      tipVB: "Levem um lanche — há mesas de picnic e o ambiente ao pôr do sol é simplesmente mágico.",
      mapa: "Cabo Carvoeiro"
    },
    {
      nome: "Praia dos Supertubos – Surf em Época",
      descPT: "Quando há provas WSL, Supertubos recebe os melhores surfistas do mundo. Confirma nas redes sociais.",
      descEN: "During WSL events, Supertubos hosts the world's best surfers. Check social media for dates.",
      descES: "Durante las pruebas WSL, Supertubos acoge a los mejores surfistas del mundo. Confirma en redes sociales.",
      descFR: "Lors des épreuves WSL, Supertubos accueille les meilleurs surfeurs du monde. Vérifiez les réseaux sociaux.",
      tipVB: "Se coincidires com uma prova de surf é inesquecível! A atmosfera é incrível e a entrada é gratuita.",
      mapa: "Praia dos Supertubos"
    },
    {
      nome: "Festival do Marisco de Peniche",
      descPT: "Festival gastronómico com marisco fresco, música e ambiente festivo. Geralmente em julho/agosto.",
      descEN: "Seafood festival with fresh shellfish, music and festive atmosphere. Usually in July/August.",
      descES: "Festival gastronómico con marisco fresco, música y ambiente festivo. Generalmente en julio/agosto.",
      descFR: "Festival gastronomique avec fruits de mer frais, musique et ambiance festive. Généralement en juillet/août.",
      tipVB: "Um dos pontos altos do verão em Peniche — marisco fresco, muita música e boa disposição!",
      mapa: "Peniche"
    }
  ]
};
// --------- UTILITÁRIAS ---------
function labelCategoria(cat) {
  const labels = {
    pt: {
      Praias: "Praias",
      Locais: "Locais de interesse",
      Supermercados: "Supermercados",
      Restaurantes: "Restaurantes",
      Churrasqueiras: "Churrasqueiras",
      Bares: "Bares",
      FastFood: "Fast-Food",
      Eventos: "Eventos"
    },
    en: {
      Praias: "Beaches",
      Locais: "Places of interest",
      Supermercados: "Supermarkets",
      Restaurantes: "Restaurants",
      Churrasqueiras: "Grill & BBQ",
      Bares: "Bars",
      FastFood: "Fast food",
      Eventos: "Local events"
    },
    es: {
      Praias: "Playas",
      Locais: "Lugares de interés",
      Supermercados: "Supermercados",
      Restaurantes: "Restaurantes",
      Churrasqueiras: "Parrillas",
      Bares: "Bares",
      FastFood: "Comida rápida",
      Eventos: "Eventos locales"
    },
    fr: {
      Praias: "Plages",
      Locais: "Lieux d’intérêt",
      Supermercados: "Supermarchés",
      Restaurantes: "Restaurants",
      Churrasqueiras: "Grillades",
      Bares: "Bars",
      FastFood: "Fast-food",
      Eventos: "Événements locaux"
    }
  };

  const lang = labels[currentLang] ? currentLang : "en";
  return labels[lang][cat] || cat;
}

function desc(item) {
  if (currentLang === "pt") return item.descPT || item.descEN || "";
  if (currentLang === "en") return item.descEN || item.descPT || "";
  if (currentLang === "es") return item.descES || item.descEN || item.descPT || "";
  if (currentLang === "fr") return item.descFR || item.descEN || item.descPT || "";
  return item.descEN || item.descPT || "";
}

// --------- FAVORITOS (localStorage) ---------
function loadLanguage() {
  try {
    const saved = localStorage.getItem(LS_KEY_LANG);
    if (saved === "pt" || saved === "en" || saved === "es" || saved === "fr") return saved;
  } catch {}
  return "pt";
}

function saveLanguage(lang) {
  try { localStorage.setItem(LS_KEY_LANG, lang); } catch {}
}

function loadFavoritos() {
  try {
    const raw = localStorage.getItem(LS_KEY_FAVS);
    if (!raw) return;
    const arr = JSON.parse(raw);
    favoritos = new Set(arr);
  } catch {}
}

function saveFavoritos() {
  localStorage.setItem(LS_KEY_FAVS, JSON.stringify([...favoritos]));
}

function favKey(cat, nome) {
  return `${cat}|${nome}`;
}

function isFav(cat, nome) {
  return favoritos.has(favKey(cat, nome));
}

function toggleFav(cat, nome) {
  const key = favKey(cat, nome);
  if (favoritos.has(key)) favoritos.delete(key);
  else favoritos.add(key);
  saveFavoritos();
}

// --------- RENDER ---------
function passaFiltroPesquisa(item) {
  if (!searchTerm.trim()) return true;
  const termo = searchTerm.toLowerCase();
  return (
    (item.nome || "").toLowerCase().includes(termo) ||
    (item.descPT || "").toLowerCase().includes(termo) ||
    (item.descEN || "").toLowerCase().includes(termo) ||
    (item.descES || "").toLowerCase().includes(termo) ||
    (item.descFR || "").toLowerCase().includes(termo) ||
    (item.tipVB || "").toLowerCase().includes(termo)
  );
}

function gerarCategoriasPrincipais() {
  cardsContainer.innerHTML = "";
  Object.keys(data).forEach(cat => {
    const label = labelCategoria(cat);
    const icon = iconByCat[cat] || "📍";
    const texto = currentLang === "pt"
      ? `Tocar para ver todas as opções de ${label.toLowerCase()}.`
      : `Tap to see all ${label.toLowerCase()}.`;

    const card = document.createElement("article");
    card.className = "card";
    card.dataset.cat = cat;

    const img = imgByCat[cat];
    card.innerHTML = `
      <img class="card-img" src="${img}" alt="" loading="lazy" />
      <div class="card-header">
        <div class="card-title">${icon} ${label}</div>
      </div>
      <div class="card-desc">${texto}</div>
      <div class="card-footer">
        <span class="card-meta">${currentLang === "pt" ? "Sugestões do VanBerto's" : "VanBerto's suggestions"}</span>
      </div>
    `;

    card.addEventListener("click", () => {
      document.querySelector(`.filter-btn[data-category="${cat}"]`)?.click();
    });

    cardsContainer.appendChild(card);
  });
}

function gerarCardsDeCategoria(cat) {
  cardsContainer.innerHTML = "";
  const lista = data[cat] || [];
  const labelCat = labelCategoria(cat);
  const icon = iconByCat[cat] || "📍";

  lista
    .filter(passaFiltroPesquisa)
    .forEach(item => {
      const card = document.createElement("article");
      card.className = "card";
      card.dataset.cat = cat;

      const fav = isFav(cat, item.nome);
      const descText = desc(item);

      const img = item.img || imgByCat[cat];
      card.innerHTML = `
        <img class="card-img" src="${img}" alt="" loading="lazy" />
        <div class="card-header">
          <div class="card-title">${icon} ${item.nome}</div>
        </div>
        <div class="card-category">${labelCat}</div>
        <div class="card-desc">${descText}</div>
        <div class="card-footer">
          <span class="card-meta">${currentLang === "pt" ? "Tocar para ver detalhes" : "Tap for details"}</span>
          <button class="fav-btn" aria-label="Favorito">${fav ? "★" : "☆"}</button>
        </div>
      `;

      const favBtn = card.querySelector(".fav-btn");
      favBtn.addEventListener("click", ev => {
        ev.stopPropagation();
        toggleFav(cat, item.nome);
        favBtn.textContent = isFav(cat, item.nome) ? "★" : "☆";
        if (itemAtual && itemAtual.nome === item.nome && itemAtual.cat === cat) {
          atualizarFavToggle();
        }
      });

      card.addEventListener("click", () => abrirModal(cat, item));

      cardsContainer.appendChild(card);
    });

  if (!cardsContainer.children.length) {
    const msg = document.createElement("p");
    msg.style.color = "#9ca3af";
    msg.style.fontSize = "13px";
    msg.textContent =
      currentLang === "pt"
        ? "Nenhum resultado para esta pesquisa."
        : "No results for this search.";
    cardsContainer.appendChild(msg);
  }
}


function gerarFavoritos() {
  cardsContainer.innerHTML = "";
  const itens = [];
  Object.keys(data).forEach(cat => {
    (data[cat] || []).forEach(item => {
      if (isFav(cat, item.nome)) itens.push({ cat, item });
    });
  });

  if (!itens.length) {
    const msg = document.createElement("p");
    msg.style.color = "#9ca3af";
    msg.style.fontSize = "13px";
    msg.textContent =
      currentLang === "pt"
        ? "Ainda não adicionaste favoritos. Toca numa estrela para guardares locais."
        : "No favourites yet. Tap a star to save places.";
    cardsContainer.appendChild(msg);
    return;
  }

  // Mantém a pesquisa a funcionar também nos favoritos
  itens
    .filter(({ item }) => passaFiltroPesquisa(item))
    .forEach(({ cat, item }) => {
      const labelCat = labelCategoria(cat);
      const icon = iconByCat[cat] || "📍";

      const card = document.createElement("article");
      card.className = "card";
      card.dataset.cat = cat;

      const descText = desc(item);

      const img = item.img || imgByCat[cat];
      card.innerHTML = `
        <img class="card-img" src="${img}" alt="" loading="lazy" />
        <div class="card-header">
          <div class="card-title">${icon} ${item.nome}</div>
        </div>
        <div class="card-category">${labelCat}</div>
        <div class="card-desc">${descText}</div>
        <div class="card-footer">
          <span class="card-meta">${currentLang === "pt" ? "Tocar para ver detalhes" : "Tap for details"}</span>
          <button class="fav-btn" aria-label="Favorito">★</button>
        </div>
      `;

      const favBtn = card.querySelector(".fav-btn");
      favBtn.addEventListener("click", ev => {
        ev.stopPropagation();
        toggleFav(cat, item.nome);
        // Se removeu, re-renderiza para tirar da lista
        renderAtual();
        if (itemAtual && itemAtual.nome === item.nome && itemAtual.cat === cat) {
          atualizarFavToggle();
        }
      });

      card.addEventListener("click", () => abrirModal(cat, item));

      cardsContainer.appendChild(card);
    });
}

function renderAtual() {
  if (currentCategory === "tudo") gerarCategoriasPrincipais();
  else if (currentCategory === "favoritos") gerarFavoritos();
  else gerarCardsDeCategoria(currentCategory);
}


function formatEventDate(item){
  // item.dataISO: YYYY-MM-DD, item.horaInicio: HH:MM, item.horaFim: HH:MM
  if (!item.dataISO) return null;
  const dateStr = item.dataISO;
  const timeA = item.horaInicio ? item.horaInicio : "";
  const timeB = item.horaFim ? ("–" + item.horaFim) : "";
  return `${dateStr}${timeA ? " · " + timeA + timeB : ""}`;
}

function makeICS({ title, description, location, startISO, endISO }){
  // startISO/endISO: YYYYMMDDTHHMMSSZ
  const uid = `${Date.now()}-${Math.random().toString(16).slice(2)}@vanbertos`;
  const dtstamp = new Date().toISOString().replace(/[-:]/g,"").split(".")[0] + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//VanBerto's//Peniche Guide//PT",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${startISO}`,
    `DTEND:${endISO}`,
    `SUMMARY:${escapeICS(title)}`,
    `DESCRIPTION:${escapeICS(description || "")}`,
    `LOCATION:${escapeICS(location || "")}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ];
  return lines.join("\r\n");
}

function escapeICS(s){
  return String(s)
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
    .replace(/:/g, "\\:");
}

function toICSDateTime(dateISO, timeHHMM){
  // dateISO YYYY-MM-DD; timeHHMM HH:MM (local) -> create UTC-ish without tz conversions (good enough for simple use)
  const [y,m,d] = dateISO.split("-").map(Number);
  const [hh,mm] = (timeHHMM || "12:00").split(":").map(Number);
  const dt = new Date(Date.UTC(y, m-1, d, hh, mm, 0));
  return dt.toISOString().replace(/[-:]/g,"").split(".")[0] + "Z";
}

function fillEventPanel(cat, item){
  if (!eventDateEl || !eventMetaEl || !eventAddCalBtn || !eventCopyBtn || !eventNoteEl) return;

  const t = (function(){
    // tenta ir buscar strings do dicionário já usado
    const map = {
      pt: { add:"📅 Adicionar ao calendário", copy:"📋 Copiar detalhes", noDate:"Este evento não tem data definida. Confirma no próprio dia.", offlineMap:"O mini-mapa pode não aparecer offline. Usa o botão para abrir no Maps quando tiveres rede." },
      en: { add:"📅 Add to calendar", copy:"📋 Copy details", noDate:"This event has no fixed date. Please confirm on the day.", offlineMap:"The mini-map may not load offline. Use the button to open Maps when online." },
      es: { add:"📅 Añadir al calendario", copy:"📋 Copiar detalles", noDate:"Este evento no tiene fecha fija. Confirma el mismo día.", offlineMap:"El mini-mapa puede no cargarse offline. Usa el botón para abrir Maps cuando tengas internet." },
      fr: { add:"📅 Ajouter au calendrier", copy:"📋 Copier les détails", noDate:"Cet événement n’a pas de date fixe. Vérifie le jour même.", offlineMap:"La mini-carte peut ne pas charger hors ligne. Utilise le bouton pour ouvrir Maps quand tu es en ligne." }
    };
    return map[currentLang] || map.en;
  })();

  eventAddCalBtn.textContent = t.add;
  eventCopyBtn.textContent = t.copy;

  const d = formatEventDate(item);
  eventDateEl.textContent = d || "";
  const loc = item.local || (item.mapa || "");
  eventMetaEl.textContent = loc ? `📍 ${loc}` : "";

  // Nota: se não houver data fixa, mostrar aviso
  eventNoteEl.textContent = d ? t.offlineMap : t.noDate;

  eventCopyBtn.onclick = async () => {
    const txt = `${item.nome}\n${desc(item)}\n${loc ? "Local: " + loc + "\n" : ""}${d ? "Data: " + d : ""}`;
    try {
      await navigator.clipboard.writeText(txt);
      eventCopyBtn.textContent = "✅";
      setTimeout(() => { eventCopyBtn.textContent = t.copy; }, 900);
    } catch {
      prompt("Copiar:", txt);
    }
  };

  eventAddCalBtn.onclick = () => {
    // se não houver data, não gera calendário
    if (!item.dataISO) return;
    const start = toICSDateTime(item.dataISO, item.horaInicio || "12:00");
    const end = toICSDateTime(item.dataISO, item.horaFim || item.horaInicio || "13:00");
    const ics = makeICS({
      title: item.nome,
      description: desc(item),
      location: loc,
      startISO: start,
      endISO: end
    });
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "evento.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
}


// --------- MODAL ---------
function abrirModal(cat, item) {
  lastFocusEl = document.activeElement;
  itemAtual = { ...item, cat };
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");
  setTimeout(() => { modalCloseBtn?.focus(); }, 0);

  modalTitle.textContent = item.nome;
  modalCategory.textContent = labelCategoria(cat);
  modalDesc.textContent = desc(item);

  // Dica da Vanda e do Berto
  const tipBox = document.getElementById('modal-owner-tip');
  const tipTxt = document.getElementById('modal-owner-tip-text');
  if (tipBox && tipTxt) {
    if (item.tipVB) {
      tipTxt.textContent = item.tipVB;
      tipBox.style.display = 'flex';
    } else {
      tipBox.style.display = 'none';
    }
  }

  // Horários
  if (typeof window.renderHours === 'function') {
    window.renderHours(item.horarios || null);
  }

  // Evento: mostra/oculta separador e painel
  if (tabEvent) {
    const isEvent = cat === "Eventos";
    tabEvent.style.display = isEvent ? "" : "none";
    const panelEvent = document.getElementById("panel-event");
    if (panelEvent) panelEvent.style.display = isEvent ? "" : "none";
    if (isEvent) fillEventPanel(cat, item);
  }

  const mapMsg = modalMapText.dataset[currentLang] || modalMapText.dataset.en || "";
  modalMapText.textContent = mapMsg;

  // Mini-mapa embutido (iframe)
  if (modalMapIframe) {
    const destino = item.mapa || item.nome;
    const embed = "https://www.google.com/maps?q=" + encodeURIComponent(destino) + "&output=embed";
    modalMapIframe.src = embed;
  }

  atualizarFavToggle();
  ativarTab("info");

  modalOpenMapsBtn.textContent = modalOpenMapsBtn.dataset[currentLang] || modalOpenMapsBtn.dataset.en || modalOpenMapsBtn.textContent;
  modalOpenMapsBtn.onclick = () => {
    const destino = item.mapa || item.nome;
    const url =
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(destino);
    window.location.href = url;
  };
}

function fecharModal() {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
  itemAtual = null;
  try { lastFocusEl?.focus?.(); } catch {}
}

function atualizarFavToggle() {
  if (!itemAtual) return;
  const fav = isFav(itemAtual.cat, itemAtual.nome);
  favToggleBtn.textContent = fav ? "★" : "☆";
}

function ativarTab(tabName) {
  tabButtons.forEach(btn =>
    btn.classList.toggle("active", btn.dataset.tab === tabName)
  );
  tabPanels.forEach(panel =>
    panel.classList.toggle("active", panel.id === "panel-" + tabName)
  );
}

// --------- LÍNGUA ---------
function atualizarTextosEstaticos() {
  const T = {
    pt: {
      title: "VanBerto's Beach House – Dicas de Peniche",
      brandTitle: 'Peniche – "Capital da Onda e do Surf"',
      tagline: "Guia digital para hóspedes do VanBerto's Beach House",
      h1: "Dicas para aproveitar Peniche",
      subtitle:
        "Escolhe uma categoria, pesquisa por palavra-chave ou abre um local para ver mais detalhes e o percurso no Google Maps.",
      btnMain: "Menus principais",
      btnFavs: "⭐ Favoritos",
      btnPraias: "Praias",
      btnLocais: "Locais de interesse",
      btnSuper: "Supermercados",
      btnRest: "Restaurantes",
      btnChurras: "Churrasqueiras",
      btnBares: "Bares",
      btnEventos: "📅 Eventos",
      btnFast: "Fast-Food",
      btnMapAll: "🗺️ Ver todas as localizações no mapa",
      btnShareFavs: "🔗 Partilhar favoritos (QR)",
      searchPh: "🔍 Procurar por praia, restaurante, pizza, sushi...",
      contact: "📱 966 944 973",
      footer1: "📍 VanBerto's Beach House · Baleal · Peniche",
      footer2: "🌊 Guia rápido para aproveitares o melhor da tua estadia",
      tabInfo: "ℹ️ Info",
      tabMap: "🗺️ Mapa",
      mapText: "Pré-visualização do mapa e ligação para abrir o trajeto no Google Maps.",
      mapsBtn: "📍 Abrir no Google Maps",
      qrTitle: "Partilhar favoritos",
      qrText: "A outra pessoa pode abrir este link ou ler o QR para importar os teus favoritos.",
      qrHint: "Dica: isto funciona melhor se estiveres num site (https) ou a usar Live Server.",
      qrCopy: "📋 Copiar link",
      qrClear: "🗑️ Limpar favoritos",
      importAsk: "Encontrámos favoritos no link. Queres importá-los?",
      importYes: "Importar",
      importNo: "Ignorar"
    },
    en: {
      title: "VanBerto's Beach House – Peniche Guide",
      brandTitle: 'Peniche – "Capital of the Waves and Surf"',
      tagline: "Digital guide for guests of VanBerto's Beach House",
      h1: "Tips to enjoy Peniche",
      subtitle:
        "Choose a category, search by keyword or open a place to see more details and the route on Google Maps.",
      btnMain: "Main menus",
      btnFavs: "⭐ Favourites",
      btnPraias: "Beaches",
      btnLocais: "Places of interest",
      btnSuper: "Supermarkets",
      btnRest: "Restaurants",
      btnChurras: "Grill & BBQ",
      btnBares: "Bars",
      btnEventos: "📅 Events",
      btnFast: "Fast food",
      btnMapAll: "🗺️ View all locations on the map",
      btnShareFavs: "🔗 Share favourites (QR)",
      searchPh: "🔍 Search for beach, restaurant, pizza, sushi...",
      contact: "📱 Call Berto · +351 966 944 973",
      footer1: "📍 VanBerto's Beach House · Baleal · Peniche",
      footer2: "🌊 Quick guide to enjoy the best of your stay",
      tabInfo: "ℹ️ Info",
      tabMap: "🗺️ Map",
      mapText: "Map preview and a link to open directions in Google Maps.",
      mapsBtn: "📍 Open in Google Maps",
      qrTitle: "Share favourites",
      qrText: "The other person can open this link or scan the QR to import your favourites.",
      qrHint: "Tip: this works best on a hosted site (https) or using Live Server.",
      qrCopy: "📋 Copy link",
      qrClear: "🗑️ Clear favourites",
      importAsk: "We found favourites in the link. Import them?",
      importYes: "Import",
      importNo: "Ignore"
    },
    es: {
      title: "VanBerto's Beach House – Guía de Peniche",
      brandTitle: 'Peniche – "Capital de las Olas y del Surf"',
      tagline: "Guía digital para huéspedes de VanBerto's Beach House",
      h1: "Consejos para disfrutar Peniche",
      subtitle:
        "Elige una categoría, busca por palabra clave o abre un lugar para ver más detalles y la ruta en Google Maps.",
      btnMain: "Menús",
      btnFavs: "⭐ Favoritos",
      btnPraias: "Playas",
      btnLocais: "Lugares de interés",
      btnSuper: "Supermercados",
      btnRest: "Restaurantes",
      btnChurras: "Parrillas",
      btnBares: "Bares",
      btnEventos: "📅 Eventos",
      btnFast: "Comida rápida",
      btnMapAll: "🗺️ Ver todas las ubicaciones en el mapa",
      btnShareFavs: "🔗 Compartir favoritos (QR)",
      searchPh: "🔍 Buscar playa, restaurante, pizza, sushi...",
      contact: "📱 966 944 973",
      footer1: "📍 VanBerto's Beach House · Baleal · Peniche",
      footer2: "🌊 Guía rápida para disfrutar tu estancia",
      tabInfo: "ℹ️ Info",
      tabMap: "🗺️ Mapa",
      mapText: "Vista previa del mapa y enlace para abrir la ruta en Google Maps.",
      mapsBtn: "📍 Abrir en Google Maps",
      qrTitle: "Compartir favoritos",
      qrText: "La otra persona puede abrir este enlace o escanear el QR para importar tus favoritos.",
      qrHint: "Consejo: funciona mejor en un sitio (https) o con Live Server.",
      qrCopy: "📋 Copiar enlace",
      qrClear: "🗑️ Borrar favoritos",
      importAsk: "Hemos encontrado favoritos en el enlace. ¿Importarlos?",
      importYes: "Importar",
      importNo: "Ignorar"
    },
    fr: {
      title: "VanBerto's Beach House – Guide de Peniche",
      brandTitle: 'Peniche – "Capitale des vagues et du surf"',
      tagline: "Guide digital pour les hôtes de VanBerto's Beach House",
      h1: "Conseils pour profiter de Peniche",
      subtitle:
        "Choisis une catégorie, cherche par mot-clé ou ouvre un lieu pour voir plus de détails et l’itinéraire sur Google Maps.",
      btnMain: "Menus",
      btnFavs: "⭐ Favoris",
      btnPraias: "Plages",
      btnLocais: "Lieux d’intérêt",
      btnSuper: "Supermarchés",
      btnRest: "Restaurants",
      btnChurras: "Grillades",
      btnBares: "Bars",
      btnEventos: "📅 Événements",
      btnFast: "Fast-food",
      btnMapAll: "🗺️ Voir toutes les localisations sur la carte",
      btnShareFavs: "🔗 Partager les favoris (QR)",
      searchPh: "🔍 Chercher plage, restaurant, pizza, sushi...",
      contact: "📱 966 944 973",
      footer1: "📍 VanBerto's Beach House · Baleal · Peniche",
      footer2: "🌊 Guide rapide pour profiter de ton séjour",
      tabInfo: "ℹ️ Info",
      tabMap: "🗺️ Carte",
      mapText: "Aperçu de la carte et lien pour ouvrir l’itinéraire dans Google Maps.",
      mapsBtn: "📍 Ouvrir dans Google Maps",
      qrTitle: "Partager les favoris",
      qrText: "L’autre personne peut ouvrir ce lien ou scanner le QR pour importer tes favoris.",
      qrHint: "Astuce : ça marche mieux sur un site (https) ou avec Live Server.",
      qrCopy: "📋 Copier le lien",
      qrClear: "🗑️ Effacer les favoris",
      importAsk: "Nous avons trouvé des favoris dans le lien. Les importer ?",
      importYes: "Importer",
      importNo: "Ignorer"
    }
  };

  const lang = T[currentLang] ? currentLang : "en";
  const t = T[lang];

  document.title = t.title;
  brandTitleEl.textContent = t.brandTitle;
  brandTaglineEl.textContent = t.tagline;
  h1El.textContent = t.h1;
  subtitleEl.textContent = t.subtitle;

  btnMain.textContent = t.btnMain;
  if (btnFavs) btnFavs.textContent = t.btnFavs;
  btnPraias.textContent = t.btnPraias;
  btnLocais.textContent = t.btnLocais;
  btnSuper.textContent = t.btnSuper;
  btnRest.textContent = t.btnRest;
  btnChurras.textContent = t.btnChurras;
  btnBares.textContent = t.btnBares;
  if (btnEventos) btnEventos.textContent = t.btnEventos;
  btnFast.textContent = t.btnFast;
  btnMapAll.textContent = t.btnMapAll;
  if (shareFavsBtn) shareFavsBtn.textContent = t.btnShareFavs;

  searchInput.placeholder = t.searchPh;
  contactBtn.textContent = t.contact;
  footer1.textContent = t.footer1;
  footer2.textContent = t.footer2;

  tabInfo.textContent = t.tabInfo;
  tabMap.textContent = t.tabMap;

  // Textos do modal (os restantes são preenchidos quando abre)
  if (qrTitle) qrTitle.textContent = t.qrTitle;
  if (qrText) qrText.textContent = t.qrText;
  if (qrHint) qrHint.textContent = t.qrHint;
  if (qrCopyBtn) qrCopyBtn.textContent = t.qrCopy;
  if (qrClearBtn) qrClearBtn.textContent = t.qrClear;

  // Ajusta texto do mapa (usado no abrirModal)
  modalMapText.dataset.pt = T.pt.mapText;
  modalMapText.dataset.en = T.en.mapText;
  modalMapText.dataset.es = T.es.mapText;
  modalMapText.dataset.fr = T.fr.mapText;

  modalOpenMapsBtn.dataset.pt = T.pt.mapsBtn;
  modalOpenMapsBtn.dataset.en = T.en.mapsBtn;
  modalOpenMapsBtn.dataset.es = T.es.mapsBtn;
  modalOpenMapsBtn.dataset.fr = T.fr.mapsBtn;

  // Guardar strings para import
  window.__IMPORT_T = {
    ask: t.importAsk,
    yes: t.importYes,
    no: t.importNo
  };
}

function setLanguage(lang) {
  currentLang = lang;
  saveLanguage(lang);
  langButtons.forEach(btn =>
    btn.classList.toggle("active", btn.dataset.lang === lang)
  );
  atualizarTextosEstaticos();
  renderAtual();
}

// --------- MAPA COM TODAS AS LOCALIZAÇÕES ---------
function abrirTodasNoMapa() {
  const todos = [];
  Object.values(data).forEach(lista => {
    lista.forEach(item => {
      if (item.mapa) todos.push(item.mapa);
    });
  });

  const waypoints = todos.map(encodeURIComponent).join("|");
  const destino = encodeURIComponent("Peniche");
  const url =
    "https://www.google.com/maps/dir/?api=1&destination=" +
    destino +
    "&waypoints=" +
    waypoints;

  window.location.href = url;
}

// --------- EVENTOS ---------
filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.category;
    renderAtual();
  });
});

langButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    setLanguage(btn.dataset.lang);
  });
});

searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value;
  renderAtual();
});

document
  .getElementById("btn-map-all")
  .addEventListener("click", abrirTodasNoMapa);

modalCloseBtn.addEventListener("click", fecharModal);
modal.addEventListener("click", e => {
  if (e.target.classList.contains("modal-backdrop")) fecharModal();
});

favToggleBtn.addEventListener("click", () => {
  if (!itemAtual) return;
  toggleFav(itemAtual.cat, itemAtual.nome);
  atualizarFavToggle();
  renderAtual();
});

tabButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    ativarTab(btn.dataset.tab);
  });
});


// --------- QR CODE (pequeno gerador offline) ---------
// Baseado no trabalho de Kazuhiko Arase (qrcode-generator). Implementação compacta para QR simples.
function QR8bitByte(data){this.data=data;this.mode=1;this.getLength=function(){return this.data.length};this.write=function(buffer){for(let i=0;i<this.data.length;i++){buffer.put(this.data.charCodeAt(i),8)}}}
function QRBitBuffer(){this.buffer=[];this.length=0;this.get=function(i){const bufIndex=Math.floor(i/8);return((this.buffer[bufIndex]>>> (7-i%8))&1)==1};this.put=function(num,length){for(let i=0;i<length;i++){this.putBit(((num>>> (length-i-1))&1)==1)}};this.putBit=function(bit){const bufIndex=Math.floor(this.length/8);if(this.buffer.length<=bufIndex){this.buffer.push(0)}if(bit){this.buffer[bufIndex]|=(0x80>>> (this.length%8))}this.length++}}
const QRMath={EXP_TABLE:new Array(256),LOG_TABLE:new Array(256),glog(n){if(n<1)throw new Error("glog");return this.LOG_TABLE[n]},gexp(n){while(n<0)n+=255;while(n>=256)n-=255;return this.EXP_TABLE[n]}};
for(let i=0;i<8;i++)QRMath.EXP_TABLE[i]=1<<i;
for(let i=8;i<256;i++)QRMath.EXP_TABLE[i]=QRMath.EXP_TABLE[i-4]^QRMath.EXP_TABLE[i-5]^QRMath.EXP_TABLE[i-6]^QRMath.EXP_TABLE[i-8];
for(let i=0;i<255;i++)QRMath.LOG_TABLE[QRMath.EXP_TABLE[i]]=i;
function QRPolynomial(num,shift){let offset=0;while(offset<num.length&&num[offset]==0)offset++;this.num=new Array(num.length-offset+shift);for(let i=0;i<num.length-offset;i++)this.num[i]=num[i+offset];}
QRPolynomial.prototype.get=function(i){return this.num[i]};QRPolynomial.prototype.getLength=function(){return this.num.length};
QRPolynomial.prototype.multiply=function(e){const num=new Array(this.getLength()+e.getLength()-1).fill(0);for(let i=0;i<this.getLength();i++)for(let j=0;j<e.getLength();j++)num[i+j]^=QRMath.gexp(QRMath.glog(this.get(i))+QRMath.glog(e.get(j)));return new QRPolynomial(num,0)};
QRPolynomial.prototype.mod=function(e){if(this.getLength()-e.getLength()<0)return this;const ratio=QRMath.glog(this.get(0))-QRMath.glog(e.get(0));const num=this.num.slice();for(let i=0;i<e.getLength();i++)num[i]^=QRMath.gexp(QRMath.glog(e.get(i))+ratio);return new QRPolynomial(num,0).mod(e)};
function QRRSBlock(totalCount,dataCount){this.totalCount=totalCount;this.dataCount=dataCount}
const QRRSBlockTable={1:[[26,19]],2:[[44,34]],3:[[70,55]],4:[[100,80]]}; // versão 1-4, nível M
function getRSBlocks(typeNumber){const table=QRRSBlockTable[typeNumber];return table.map(t=>new QRRSBlock(t[0],t[1]))}
function QRUtil(){} 
QRUtil.getBCHTypeInfo=function(data){let d=data<<10;const g=0b10100110111;while(QRUtil.getBCHDigit(d)-QRUtil.getBCHDigit(g)>=0)d^=(g<<(QRUtil.getBCHDigit(d)-QRUtil.getBCHDigit(g)));return((data<<10)|d)^0b101010000010010};
QRUtil.getBCHDigit=function(data){let digit=0;while(data!=0){digit++;data>>>=1}return digit};
QRUtil.getMask=function(maskPattern,i,j){switch(maskPattern){case 0:return(i+j)%2==0;case 1:return i%2==0;case 2:return j%3==0;case 3:return(i+j)%3==0;case 4:return(Math.floor(i/2)+Math.floor(j/3))%2==0;case 5:return(i*j)%2+(i*j)%3==0;case 6:return((i*j)%2+(i*j)%3)%2==0;case 7:return((i*j)%3+(i+j)%2)%2==0;default:throw new Error("mask")}}
QRUtil.getErrorCorrectPolynomial=function(errorCorrectLength){let a=new QRPolynomial([1],0);for(let i=0;i<errorCorrectLength;i++)a=a.multiply(new QRPolynomial([1,QRMath.gexp(i)],0));return a};
QRUtil.getLengthInBits=function(mode,type){if(1<=type&&type<10)return 8;throw new Error("type")};
function QRCode(typeNumber,maskPattern){this.typeNumber=typeNumber;this.maskPattern=maskPattern;this.modules=null;this.moduleCount=0;this.dataCache=null;this.dataList=[]}
QRCode.prototype.addData=function(data){this.dataList.push(new QR8bitByte(data));this.dataCache=null};
QRCode.prototype.isDark=function(r,c){if(this.modules[r][c]!=null)return this.modules[r][c];return false};
QRCode.prototype.getModuleCount=function(){return this.moduleCount};
QRCode.prototype.make=function(){this.makeImpl(false,this.getBestMaskPattern())};
QRCode.prototype.makeImpl=function(test,mask){this.moduleCount=this.typeNumber*4+17;this.modules=new Array(this.moduleCount);for(let r=0;r<this.moduleCount;r++){this.modules[r]=new Array(this.moduleCount).fill(null)}
this.setupPositionProbePattern(0,0);this.setupPositionProbePattern(this.moduleCount-7,0);this.setupPositionProbePattern(0,this.moduleCount-7);
this.setupTimingPattern();this.setupTypeInfo(test,mask);
if(this.dataCache==null)this.dataCache=QRCode.createData(this.typeNumber,this.dataList);
this.mapData(this.dataCache,mask)};
QRCode.prototype.setupPositionProbePattern=function(row,col){for(let r=-1;r<=7;r++)for(let c=-1;c<=7;c++){if(row+r<=-1||this.moduleCount<=row+r||col+c<=-1||this.moduleCount<=col+c)continue;
if((0<=r&&r<=6&&(c==0||c==6))||(0<=c&&c<=6&&(r==0||r==6))||(2<=r&&r<=4&&2<=c&&c<=4))this.modules[row+r][col+c]=true;else this.modules[row+r][col+c]=false}}
QRCode.prototype.getBestMaskPattern=function(){let min=1e9;let best=0;for(let i=0;i<8;i++){this.makeImpl(true,i);let lost=QRCode.getLostPoint(this);if(lost<min){min=lost;best=i}}return best}
QRCode.prototype.setupTimingPattern=function(){for(let i=8;i<this.moduleCount-8;i++){if(this.modules[i][6]==null)this.modules[i][6]=(i%2==0);if(this.modules[6][i]==null)this.modules[6][i]=(i%2==0)}}
QRCode.prototype.setupTypeInfo=function(test,mask){const data=(1<<3)|mask;let bits=QRUtil.getBCHTypeInfo(data);for(let i=0;i<15;i++){const mod=!test&&((bits>>i)&1)==1;
if(i<6)this.modules[i][8]=mod;else if(i<8)this.modules[i+1][8]=mod;else this.modules[this.moduleCount-15+i][8]=mod}
for(let i=0;i<15;i++){const mod=!test&&((bits>>i)&1)==1;
if(i<8)this.modules[8][this.moduleCount-i-1]=mod;else if(i<9)this.modules[8][15-i-1+1]=mod;else this.modules[8][15-i-1]=mod}
this.modules[this.moduleCount-8][8]=!test}
QRCode.prototype.mapData=function(data,mask){let inc=-1;let row=this.moduleCount-1;let bitIndex=7;let byteIndex=0;
for(let col=this.moduleCount-1;col>0;col-=2){if(col==6)col--;
while(true){for(let c=0;c<2;c++){if(this.modules[row][col-c]==null){let dark=false;
if(byteIndex<data.length){dark=((data[byteIndex]>>>bitIndex)&1)==1}
const maskBit=QRUtil.getMask(mask,row,col-c);this.modules[row][col-c]=maskBit?!dark:dark;bitIndex--;if(bitIndex==-1){byteIndex++;bitIndex=7}}}
row+=inc;if(row<0||this.moduleCount<=row){row-=inc;inc=-inc;break}}}}
QRCode.createData=function(type,dataList){const rsBlocks=getRSBlocks(type);const buffer=new QRBitBuffer();
for(let i=0;i<dataList.length;i++){const data=dataList[i];buffer.put(data.mode,4);buffer.put(data.getLength(),QRUtil.getLengthInBits(data.mode,type));data.write(buffer)}
// terminator
let totalDataCount=0;for(let i=0;i<rsBlocks.length;i++)totalDataCount+=rsBlocks[i].dataCount;
if(buffer.length+4<=totalDataCount*8)buffer.put(0,4);
while(buffer.length%8!=0)buffer.putBit(false);
// pad
const PAD0=0xEC,PAD1=0x11;
while(buffer.length/8<totalDataCount){buffer.put(PAD0,8);if(buffer.length/8>=totalDataCount)break;buffer.put(PAD1,8)}
return QRCode.createBytes(buffer,rsBlocks)};
QRCode.createBytes=function(buffer,rsBlocks){let offset=0;let maxDc=0,maxEc=0;const dcdata=[],ecdata=[];
for(let r=0;r<rsBlocks.length;r++){const dcCount=rsBlocks[r].dataCount;const ecCount=rsBlocks[r].totalCount-dcCount;maxDc=Math.max(maxDc,dcCount);maxEc=Math.max(maxEc,ecCount);
dcdata[r]=new Array(dcCount);for(let i=0;i<dcdata[r].length;i++)dcdata[r][i]=0xff&buffer.buffer[i+offset];offset+=dcCount;
const rsPoly=QRUtil.getErrorCorrectPolynomial(ecCount);const rawPoly=new QRPolynomial(dcdata[r],rsPoly.getLength()-1);const modPoly=rawPoly.mod(rsPoly);
ecdata[r]=new Array(rsPoly.getLength()-1);for(let i=0;i<ecdata[r].length;i++){const modIndex=i+modPoly.getLength()-ecdata[r].length;ecdata[r][i]=(modIndex>=0)?modPoly.get(modIndex):0}}
let total=0;for(let r=0;r<rsBlocks.length;r++)total+=rsBlocks[r].totalCount;
const data=new Array(total);let index=0;
for(let i=0;i<maxDc;i++)for(let r=0;r<rsBlocks.length;r++)if(i<dcdata[r].length)data[index++]=dcdata[r][i];
for(let i=0;i<maxEc;i++)for(let r=0;r<rsBlocks.length;r++)if(i<ecdata[r].length)data[index++]=ecdata[r][i];
return data};
QRCode.getLostPoint=function(qr){const mc=qr.getModuleCount();let lost=0;
for(let r=0;r<mc;r++)for(let c=0;c<mc;c++){let same=0;const dark=qr.isDark(r,c);
for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(dr==0&&dc==0)continue;const rr=r+dr,cc=c+dc;if(rr<0||mc<=rr||cc<0||mc<=cc)continue;if(dark==qr.isDark(rr,cc))same++}
if(same>5)lost+=3+same-5}
for(let r=0;r<mc-1;r++)for(let c=0;c<mc-1;c++){let cnt=0;if(qr.isDark(r,c))cnt++;if(qr.isDark(r+1,c))cnt++;if(qr.isDark(r,c+1))cnt++;if(qr.isDark(r+1,c+1))cnt++;if(cnt==0||cnt==4)lost+=3}
for(let r=0;r<mc;r++)for(let c=0;c<mc-6;c++){if(qr.isDark(r,c)&&!qr.isDark(r,c+1)&&qr.isDark(r,c+2)&&qr.isDark(r,c+3)&&qr.isDark(r,c+4)&&!qr.isDark(r,c+5)&&qr.isDark(r,c+6))lost+=40}
for(let c=0;c<mc;c++)for(let r=0;r<mc-6;r++){if(qr.isDark(r,c)&&!qr.isDark(r+1,c)&&qr.isDark(r+2,c)&&qr.isDark(r+3,c)&&qr.isDark(r+4,c)&&!qr.isDark(r+5,c)&&qr.isDark(r+6,c))lost+=40}
let darkCount=0;for(let r=0;r<mc;r++)for(let c=0;c<mc;c++)if(qr.isDark(r,c))darkCount++;
const ratio=Math.abs(100*darkCount/mc/mc-50)/5;lost+=ratio*10;return lost};
function drawQrToCanvas(text, canvas){
  if(!canvas) return;
  // escolhe versão 4 (aguenta mais texto); se falhar, tenta 3/2/1
  const versions=[4,3,2,1];
  let qr=null;
  for(const v of versions){
    try{qr=new QRCode(v,0);qr.addData(text);qr.make();break;}catch(e){qr=null}
  }
  if(!qr) return;
  const ctx=canvas.getContext("2d");
  const mc=qr.getModuleCount();
  const size=canvas.width;
  const cell=Math.floor(size/mc);
  ctx.clearRect(0,0,size,size);
  ctx.fillStyle="#fff";
  ctx.fillRect(0,0,size,size);
  for(let r=0;r<mc;r++){
    for(let c=0;c<mc;c++){
      ctx.fillStyle=qr.isDark(r,c) ? "#111827" : "#ffffff";
      ctx.fillRect(c*cell, r*cell, cell, cell);
    }
  }
}



function maybeImportFromHash() {
  const h = window.location.hash || "";
  const m = h.match(/#favs=([A-Za-z0-9\-_]+)/);
  if (!m) return;

  const obj = decodeFavState(m[1]);
  if (!obj) return;

  const t = window.__IMPORT_T || { ask: "Import?", yes: "Import", no: "Ignore" };

  // UI simples sem confirmação complexa: confirm() é suficiente e funciona offline
  const ok = confirm(t.ask);
  if (ok) {
    try {
      if (obj.lang) setLanguage(obj.lang);
    } catch {}
    favoritos = new Set(obj.favs);
    saveFavoritos();
    renderAtual();
    alert("✅ " + (currentLang === "pt" ? "Favoritos importados." : currentLang === "es" ? "Favoritos importados." : currentLang === "fr" ? "Favoris importés." : "Favourites imported."));
  }

  // Limpa hash para não repetir
  history.replaceState(null, "", window.location.href.split("#")[0]);
}


// --------- INICIAL ---------
loadFavoritos();
setLanguage(loadLanguage());
currentCategory = "tudo";
renderAtual();


// --------- VOLTAR AO TOPO ---------
function updateScrollTopVisibility() {
  if (!scrollTopBtn) return;
  const show = window.scrollY > 450;
  scrollTopBtn.classList.toggle("show", show);
}

if (scrollTopBtn) {
  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  window.addEventListener("scroll", updateScrollTopVisibility, { passive: true });
  updateScrollTopVisibility();
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    if (modal.classList.contains("show")) fecharModal();
    if (qrModal && qrModal.classList.contains("show")) fecharQrModal();
  }
});


// --------- PARTILHAR FAVORITOS (LINK + QR) ---------
function encodeFavState() {
  const payload = {
    v: 1,
    lang: currentLang,
    favs: [...favoritos]
  };
  // base64 url-safe
  const jsonStr = JSON.stringify(payload);
  const b64 = btoa(unescape(encodeURIComponent(jsonStr)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
  return b64;
}

function decodeFavState(b64) {
  try {
    const padded = b64.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((b64.length + 3) % 4);
    const jsonStr = decodeURIComponent(escape(atob(padded)));
    const obj = JSON.parse(jsonStr);
    if (!obj || !Array.isArray(obj.favs)) return null;
    return obj;
  } catch {
    return null;
  }
}

function buildShareLink() {
  const token = encodeFavState();
  const baseUrl = window.location.href.split("#")[0];
  return baseUrl + "#favs=" + token;
}

function abrirQrModal() {
  if (!qrModal) return;
  qrModal.classList.add("show");
  qrModal.setAttribute("aria-hidden", "false");
  setTimeout(() => { qrCloseBtn?.focus(); }, 0);

  const link = buildShareLink();
  if (qrText) qrText.textContent = qrText.textContent || "";
  drawQrToCanvas(link, qrCanvas);

  if (qrCopyBtn) {
    qrCopyBtn.onclick = async () => {
      try {
        await navigator.clipboard.writeText(link);
        qrCopyBtn.textContent = "✅";
        setTimeout(() => atualizarTextosEstaticos(), 900);
      } catch {
        // fallback
        prompt("Copia o link:", link);
      }
    };
  }

  if (qrClearBtn) {
    qrClearBtn.onclick = () => {
      favoritos = new Set();
      saveFavoritos();
      renderAtual();
      fecharQrModal();
    };
  }
}

function fecharQrModal() {
  if (!qrModal) return;
  qrModal.classList.remove("show");
  qrModal.setAttribute("aria-hidden", "true");
}

if (shareFavsBtn) shareFavsBtn.addEventListener("click", abrirQrModal);
if (qrCloseBtn) qrCloseBtn.addEventListener("click", fecharQrModal);
if (qrModal) qrModal.addEventListener("click", e => {
  if (e.target.classList.contains("modal-backdrop")) fecharQrModal();
});

maybeImportFromHash();

// Se escolher Eventos, limpa a pesquisa para evitar lista vazia por filtro anterior
if (btnEventos) {
  btnEventos.addEventListener("click", () => {
    if (searchInput && searchInput.value) {
      searchInput.value = "";
      searchTerm = "";
    }
  });
}
