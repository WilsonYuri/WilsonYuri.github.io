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
    statement: "Hi, I'm Wilson, an IT technician from Campos do Jordão, Brazil.",
    about1: "I spend my days fixing and building computers, sorting out networks and helping people get back to work. I studied IT at IFSP alongside high school, and I've been into technology for as long as I can remember.",
    about2: "Outside work I write code and practise CAD with TooTallToby's exercises: you get a blueprint and have to build the part yourself. Next, I want to measure real objects and model those too. If you want to know more, write to me.",
    facts: [["2025 to now", "IT technician", "Fusion"], ["2024", "Intern", "Datacampus Informática"], ["2022 to 2024", "High school with IT technical course", "IFSP"]],
    skills: [["Networks and servers", "MikroTik, Proxmox, Windows Server"], ["Systems", "Windows, macOS, Linux"], ["Development", "HTML, CSS, SQL, Python, Figma"], ["Languages", "Portuguese, English, some Spanish and German"]],
    emptyIt: "Most of my job is IT, but it's for clients, so I don't publish it here. I'll post something of my own soon.",
    design: "Design", designText: "The measurements behind my CAD parts. Dashed lines are edges you can't see from that side.", measure: "Measurements",
    groups: "CAD projects", challenge: "TooTallToby challenges", personal: "Personal projects", emptyPersonal: "Coming soon, starting with furniture.", units: "Units",
    views: "Views", iso: "3D", front: "Front", side: "Side", top: "Top", zoomIn: "Zoom in", zoomOut: "Zoom out", parts: "Parts", tier: "Tier",
    size: "Size", volume: "Volume", time: "Time", source: "About TooTallToby", noWebgl: "This browser can't show 3D.",
    email: "Email", missing: "to be added", backToTop: "Back to top"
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
    statement: "Oi, eu sou o Wilson, técnico de TI em Campos do Jordão.",
    about1: "Passo os dias consertando e montando computadores, resolvendo problemas de rede e ajudando as pessoas a voltar ao trabalho. Fiz o técnico em Informática no IFSP junto com o ensino médio e gosto de tecnologia desde que me entendo por gente.",
    about2: "Fora do trabalho, programo e pratico CAD com os exercícios do TooTallToby: você recebe o desenho técnico e precisa construir a peça. O próximo passo é medir objetos reais e modelar também. Se quiser saber mais, me escreva.",
    facts: [["2025 até hoje", "Técnico de TI", "Fusion"], ["2024", "Estagiário", "Datacampus Informática"], ["2022 a 2024", "Ensino médio com técnico em Informática", "IFSP"]],
    skills: [["Redes e servidores", "MikroTik, Proxmox, Windows Server"], ["Sistemas", "Windows, macOS, Linux"], ["Desenvolvimento", "HTML, CSS, SQL, Python, Figma"], ["Idiomas", "Português, inglês, um pouco de espanhol e alemão"]],
    emptyIt: "A maior parte do meu trabalho é em TI, mas é para clientes, então não publico aqui. Em breve posto algo meu.",
    design: "Design", designText: "As medidas por trás das minhas peças de CAD. As linhas tracejadas são arestas que não aparecem daquele lado.", measure: "Medidas",
    groups: "Projetos de CAD", challenge: "Desafios do TooTallToby", personal: "Projetos pessoais", emptyPersonal: "Em breve, começando por móveis.", units: "Unidades",
    views: "Vistas", iso: "3D", front: "Frente", side: "Lado", top: "Topo", zoomIn: "Aproximar", zoomOut: "Afastar", parts: "Peças", tier: "Nível",
    size: "Tamanho", volume: "Volume", time: "Tempo", source: "Conheça o TooTallToby", noWebgl: "Este navegador não mostra 3D.",
    email: "E-mail", missing: "a adicionar", backToTop: "Voltar ao topo"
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
