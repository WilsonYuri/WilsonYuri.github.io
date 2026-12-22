/* Add a project by copying one block.
   type: "it" | "code" | "cad"
   image: optional path such as "img/bracket.png"; without it, `visual` is drawn ("part" or "type")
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
    type: "code", visual: "type", image: "", link: "",
    title: { en: "This website", pt: "Este site" },
    text: {
      en: "Plain HTML, CSS and JavaScript. The 3D part is drawn on a canvas with no libraries.",
      pt: "HTML, CSS e JavaScript puros. A peça 3D é desenhada em um canvas, sem bibliotecas."
    }
  }
];
