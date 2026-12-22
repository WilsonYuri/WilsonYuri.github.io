/* To add a language, copy a block, translate it, and add its texts in projects.js. */
const TEXT = {
  en: {
    skip: "Skip to projects", nav: "Main", language: "Language", theme: "Switch theme",
    projects: "Projects", about: "About me", contact: "Contact",
    intro: "My projects in IT, programming and CAD, posted as I build them.",
    seeProjects: "See the projects", contactMe: "Contact me",
    partLabel: "3D part. Drag or use the arrow keys to turn it.", drag: "Drag to turn it",
    toDrawing: "Show drawing", toSolid: "Show solid",
    height: "Hub height", bore: "Bore", holes: "Bolt holes", mass: "in aluminium",
    filter: "Filter projects", all: "All", it: "IT", code: "Programming", cad: "CAD",
    empty: "Nothing here yet.", open: "Open project",
    statement: "Hi, I'm Wilson. I like knowing how things work, whether that's a network, a script or a machined part.",
    about1: "Right now I'm practising CAD with TooTallToby's exercises: you get a blueprint and have to build the part yourself. Next, I want to measure real objects and model those too.",
    about2: "I've also studied some German, and I plan to pick it up again. If you want to know more, write to me.",
    email: "Email", missing: "to be added", top: "Back to top"
  },
  pt: {
    skip: "Ir para os projetos", nav: "Principal", language: "Idioma", theme: "Mudar tema",
    projects: "Projetos", about: "Sobre mim", contact: "Contato",
    intro: "Meus projetos de TI, programação e CAD, publicados conforme eu termino.",
    seeProjects: "Ver os projetos", contactMe: "Fale comigo",
    partLabel: "Peça 3D. Arraste ou use as setas do teclado para girar.", drag: "Arraste para girar",
    toDrawing: "Ver desenho", toSolid: "Ver sólido",
    height: "Altura do ressalto", bore: "Furo central", holes: "Furos de fixação", mass: "em alumínio",
    filter: "Filtrar projetos", all: "Todos", it: "TI", code: "Programação", cad: "CAD",
    empty: "Ainda não há nada aqui.", open: "Abrir projeto",
    statement: "Oi, eu sou o Wilson. Gosto de saber como as coisas funcionam, seja uma rede, um script ou uma peça usinada.",
    about1: "No momento estou praticando CAD com os exercícios do TooTallToby: você recebe o desenho técnico e precisa construir a peça. O próximo passo é medir objetos reais e modelar também.",
    about2: "Também estudei um pouco de alemão e pretendo voltar. Se quiser saber mais, me escreva.",
    email: "E-mail", missing: "a adicionar", top: "Voltar ao topo"
  }
};

/* Region from the device's time zone (no location service is contacted), then browser language, then English. */
function detectLanguage() {
  try { const s = localStorage.getItem("lang"); if (TEXT[s]) return s; } catch (e) {}
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  const pt = /^(Brazil\/|America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Araguaina|Santarem|Eirunepe|Noronha)$|Europe\/Lisbon$|Atlantic\/(Azores|Madeira)$|Africa\/(Luanda|Maputo)$)/;
  if (pt.test(zone)) return "pt";
  for (const l of navigator.languages || []) { const c = l.slice(0, 2); if (TEXT[c]) return c; }
  return "en";
}
