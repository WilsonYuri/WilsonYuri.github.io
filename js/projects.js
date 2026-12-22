/* Add a project by copying one block.
   type: "it" | "code" | "cad"
   image: optional path such as "img/bracket.png"; without it, `visual` is drawn:
          "part", "type", "tiles" (uses `tiles`) or "snippet" (uses `snippet`)
   link: optional URL */
const PROJECTS = [
  {
    type: "cad", visual: "part", image: "", link: "",
    title: { en: "TooTallToby exercises", pt: "Exercícios do TooTallToby" },
    text: {
      en: "Building parts from blueprints. The part shown here is a stand-in until the first renders are up.",
      pt: "Peças construídas a partir de desenhos técnicos. A peça mostrada aqui é provisória, até entrarem os primeiros renders."
    }
  },
  {
    type: "code", visual: "tiles", image: "", link: "",
    tiles: { en: ["Processor", "Motherboard", "Graphics card", "Power supply", "Case"], pt: ["Processador", "Placa-mãe", "Placa de vídeo", "Fonte", "Gabinete"] },
    title: { en: "CircuitCraft", pt: "CircuitCraft" },
    text: {
      en: "My integrator project at IFSP, 2024: the front end of a computer parts store, with accounts, a cart, orders, support and staff screens. HTML, CSS, JavaScript and Bootstrap.",
      pt: "Meu projeto integrador no IFSP, em 2024: o front-end de uma loja de peças de computador, com contas, carrinho, pedidos, suporte e telas de funcionários. HTML, CSS, JavaScript e Bootstrap."
    }
  },
  {
    type: "code", visual: "snippet", image: "", link: "https://github.com/WilsonYuri/Python_BeeCrowd",
    snippet: "palavra = input()\ntamanho = len(palavra)\n\nif tamanho >= 10:\n    print('palavrao')\n\nelse:\n    print('palavrinha')",
    title: { en: "Beecrowd challenges", pt: "Desafios do Beecrowd" },
    text: {
      en: "45 programming challenges from Beecrowd, solved in Python. The one above checks whether a word is long or short.",
      pt: "45 desafios de programação do Beecrowd resolvidos em Python. O de cima verifica se uma palavra é longa ou curta."
    }
  },
  {
    type: "code", visual: "type", image: "", link: "",
    title: { en: "This website", pt: "Este site" },
    text: {
      en: "Plain HTML, CSS and JavaScript. The 3D part is drawn on a canvas with no libraries.",
      pt: "HTML, CSS e JavaScript puros. A peça 3D é desenhada em um canvas, sem bibliotecas."
    }
  }
];
