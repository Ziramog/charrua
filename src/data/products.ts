type Point = {
  title: string;
  body: string;
  x: number;
  y: number;
};

type Implement = {
  slug: string;
  name: string;
  short: string;
  tag: string;
  image: string;
  description: string;
  aspect: number;
  points: readonly Point[];
};

export const products = [
  {
    slug: "barre-rastrojos",
    name: "Barre-rastrojos Charrúa",
    short: "Barre-rastrojos",
    tag: "Patente AR y EE. UU. · INPI N.º 97773",
    image: "/editorial/barre-rastrojos.webp",
    aspect: 550 / 474,
    description:
      "Aparta la cobertura vegetal de la línea antes de que pase la cuchilla de corte. El rastrojo queda entre los surcos.",
    points: [
      {
        title: "Disco dentado",
        body: "Despeja la línea de siembra sin remover el suelo húmedo. Un solo disco reduce la demanda de tracción.",
        x: 40,
        y: 63,
      },
      {
        title: "Brazo pivotante",
        body: "Acompaña las irregularidades del terreno para mantener el despeje a lo largo de la pasada.",
        x: 65,
        y: 52,
      },
      {
        title: "Anclaje y regulación",
        body: "El soporte se adapta a la sembradora y permite ajustar el ángulo de ataque según la cobertura del lote.",
        x: 30,
        y: 20,
      },
    ],
  },
  {
    slug: "cuerpo-acondicionador",
    name: "Cuerpo acondicionador de suelos",
    short: "Acondicionador de suelos",
    tag: "Lanzamiento 2026",
    image: "/editorial/suelo.webp",
    aspect: 1.5,
    description:
      "Prepara la franja donde va a implantarse la semilla. Integra el despeje, el corte y la terminación en una pasada.",
    points: [
      {
        title: "Despeje y corte",
        body: "El barre-rastrojos retira los restos vegetales. La cuchilla abre el paso para la púa.",
        x: 84,
        y: 52,
      },
      {
        title: "Trabajo en la línea",
        body: "La púa trabaja sobre la franja de siembra y conserva la cobertura entre las líneas.",
        x: 47,
        y: 60,
      },
      {
        title: "Terminación de la cama",
        body: "El conjunto de discos y el rodillo posterior acondicionan la superficie antes del paso de la sembradora.",
        x: 19,
        y: 76,
      },
    ],
  },
] as const satisfies readonly Implement[];

export const parts = {
  slug: "repuestos",
  name: "Repuestos y kits de adaptación",
  tag: "Soporte de fábrica",
  description: "Piezas originales y kits según la marca y el modelo de tu sembradora.",
} as const;

export const options = [
  ...products,
  parts,
  { slug: "asesoramiento", name: "Asesoramiento técnico" },
] as const;

export type Choice = (typeof options)[number]["slug"];

export const brands = [
  "Crucianelli",
  "Agrometal",
  "Pierobón",
  "Tedeschi",
  "Apache",
  "Giorgi",
  "Erca",
  "Bertini",
  "Otra",
];

export const provinces = [
  "Córdoba",
  "Santa Fe",
  "Buenos Aires",
  "Entre Ríos",
  "La Pampa",
  "Santiago del Estero",
  "Tucumán",
  "Salta",
  "Chaco",
  "Catamarca",
  "Chubut",
  "Ciudad Autónoma de Buenos Aires",
  "Corrientes",
  "Formosa",
  "Jujuy",
  "La Rioja",
  "Mendoza",
  "Misiones",
  "Neuquén",
  "Río Negro",
  "San Juan",
  "San Luis",
  "Santa Cruz",
  "Tierra del Fuego",
  "Otra",
];
