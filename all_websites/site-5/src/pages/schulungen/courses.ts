import t6 from "../../../source-texts/page-7/text-6";
import t7 from "../../../source-texts/page-7/text-7";
import t8 from "../../../source-texts/page-7/text-8";
import t9 from "../../../source-texts/page-7/text-9";
import t10 from "../../../source-texts/page-7/text-10";
import t11 from "../../../source-texts/page-7/text-11";
import t12 from "../../../source-texts/page-7/text-12";
import t13 from "../../../source-texts/page-7/text-13";
import t14 from "../../../source-texts/page-7/text-14";
import t15 from "../../../source-texts/page-7/text-15";
import t16 from "../../../source-texts/page-7/text-16";
import t17 from "../../../source-texts/page-7/text-17";
import t18 from "../../../source-texts/page-7/text-18";
import t19 from "../../../source-texts/page-7/text-19";
import t20 from "../../../source-texts/page-7/text-20";
import t21 from "../../../source-texts/page-7/text-21";
import t22 from "../../../source-texts/page-7/text-22";
import t23 from "../../../source-texts/page-7/text-23";
import t24 from "../../../source-texts/page-7/text-24";
import t25 from "../../../source-texts/page-7/text-25";
import t26 from "../../../source-texts/page-7/text-26";
import t27 from "../../../source-texts/page-7/text-27";
import t28 from "../../../source-texts/page-7/text-28";
import t29 from "../../../source-texts/page-7/text-29";
import t30 from "../../../source-texts/page-7/text-30";
import t31 from "../../../source-texts/page-7/text-31";
import t32 from "../../../source-texts/page-7/text-32";
import t33 from "../../../source-texts/page-7/text-33";
import t35 from "../../../source-texts/page-7/text-35";
import t37 from "../../../source-texts/page-7/text-37";
import t38 from "../../../source-texts/page-7/text-38";
import t39 from "../../../source-texts/page-7/text-39";
import t41 from "../../../source-texts/page-7/text-41";
import t42 from "../../../source-texts/page-7/text-42";

export const introduction = [t6, t7, t8];
export const courses = [
  {
    id: "workshop",
    short: "Umstiegsworkshop",
    title: t9,
    price: t10,
    duration: "3 Stunden",
    prerequisite: "Nach jeder firmenunabhängigen Basisschulung",
    certificate: "Produktkenntnis und Erfahrungsaustausch",
    intro: t11,
    paragraphs: [t12, t13],
    topics: [t14, t15, t16],
    after: [t17],
    stages: [],
    included: [],
  },
  {
    id: "basisschulung",
    short: "Basisschulung",
    title: t18,
    price: t19,
    duration: "2 Tage + Prüfungstag",
    prerequisite: "Für Neueinsteiger",
    certificate: t30,
    intro: t20,
    paragraphs: [],
    topics: t22.split(" / "),
    after: [],
    stages: [
      { title: t24, text: t25 },
      { title: t26, text: t27 },
    ],
    included: [t29, t30],
  },
  {
    id: "perfektion",
    short: "Perfektionsschulung",
    title: t31,
    price: t32,
    duration: "1 Tag Intensivtraining",
    prerequisite: "Nach jeder firmenunabhängigen Basisschulung",
    certificate: t42,
    intro: t33,
    paragraphs: [],
    topics: t35.split(" / "),
    after: [t37, t38, t39],
    stages: [],
    included: [t41, t42],
  },
];
export const headings = { topics: t21, schedule: t23, included: t28 };
