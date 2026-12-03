// Textes du graphique en trois langues. La langue est choisie à la compilation (VITE_LANGUE = fr, es ou it).
export const LANGUES = {
  fr: {
    html: 'fr',
    titre: 'La part de Donald Trump dans Nvidia s’est envolée en 2025',
    chapo: 'Fourchette des valeurs possibles des actions Nvidia détenues par les comptes du président américain, d’après ses déclarations financières, en millions de dollars',
    cle: ['Fourchette de valeur possible', 'Valeur déclarée au 31 décembre', 'Transactions pas encore déclarées'],
    mois: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
    moisCourts: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
    date: (j, m, a) => `${j === 1 ? '1er' : j} ${m} ${a}`,
    fourchette: (a, b) => `entre ${a} et ${b} millions de dollars`,
    suppose: 'Transactions d’octobre et de novembre pas encore déclarées : nombre d’actions supposé constant depuis le 24 septembre',
    unite: 'M$',
    evts: [
      'Abrogation de la règle de diffusion',
      'Accord des 15 % sur les ventes en Chine',
      'Feu vert aux H200 pour la Chine',
      'Vente de 0,5 à 1 M$',
      'Démission de Huang',
      'Le conseil exclut son retour',
      'Retour de Huang'
    ],
    evtsCourts: { 4: 'démission', 6: 'retour' },
    fin2024: ['Fin 2024', '0,6 à 1,3 M$', 'déclarés'],
    fin2025: 'Déclaré fin 2025 : 12,5 à 58 M$',
    methode: 'Les déclarations ne donnent que des tranches de montant : la borne basse retient le bas de chaque achat et le haut de chaque vente, la borne haute l’inverse. En 2025, calcul compte par compte.',
    source: 'Source : Office of Government Ethics (rapport annuel 2025 et rapports de transactions de janvier à septembre 2026 de Donald Trump), Yahoo Finance ; calculs du Grand Continent · Graphique : Le Grand Continent',
    aria: 'Graphique en aire montrant la fourchette de valeur des actions Nvidia détenues par les comptes de Donald Trump, de janvier 2025 à décembre 2026 : de 0,6 à 1,3 million de dollars fin 2024, de 12,5 à 58 millions déclarés fin 2025, puis une fourchette qui culmine entre 14 et 90 millions début octobre 2026 avant la chute liée à la démission de Jensen Huang.'
  },
  es: {
    html: 'es',
    titre: 'La participación de Donald Trump en Nvidia se disparó en 2025',
    chapo: 'Horquilla de los valores posibles de las acciones de Nvidia en poder de las cuentas del presidente estadounidense, según sus declaraciones financieras, en millones de dólares',
    cle: ['Horquilla de valor posible', 'Valor declarado a 31 de diciembre', 'Operaciones aún no declaradas'],
    mois: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    moisCourts: ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'],
    date: (j, m, a) => `${j} de ${m} de ${a}`,
    fourchette: (a, b) => `entre ${a} y ${b} millones de dólares`,
    suppose: 'Operaciones de octubre y noviembre aún no declaradas: número de acciones supuesto constante desde el 24 de septiembre',
    unite: 'M$',
    evts: [
      'Derogación de la norma de difusión',
      'Acuerdo del 15 % sobre las ventas en China',
      'Luz verde a los H200 para China',
      'Venta de 0,5 a 1 M$',
      'Dimisión de Huang',
      'El consejo descarta su regreso',
      'Regreso de Huang'
    ],
    evtsCourts: { 4: 'dimisión', 6: 'regreso' },
    fin2024: ['Finales de 2024', '0,6 a 1,3 M$', 'declarados'],
    fin2025: 'Declarado a finales de 2025: 12,5 a 58 M$',
    methode: 'Las declaraciones solo indican tramos de importe: el límite inferior toma el mínimo de cada compra y el máximo de cada venta, el superior lo contrario. En 2025, cálculo cuenta por cuenta.',
    source: 'Fuente: Office of Government Ethics (informe anual 2025 e informes de operaciones de enero a septiembre de 2026 de Donald Trump), Yahoo Finance; cálculos de El Grand Continent · Gráfico: El Grand Continent',
    aria: 'Gráfico de área que muestra la horquilla de valor de las acciones de Nvidia en poder de las cuentas de Donald Trump, de enero de 2025 a diciembre de 2026.'
  },
  it: {
    html: 'it',
    titre: 'La quota di Donald Trump in Nvidia è balzata nel 2025',
    chapo: 'Forbice dei valori possibili delle azioni Nvidia detenute dai conti del presidente americano, secondo le sue dichiarazioni finanziarie, in milioni di dollari',
    cle: ['Forbice di valore possibile', 'Valore dichiarato al 31 dicembre', 'Operazioni non ancora dichiarate'],
    mois: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
    moisCourts: ['gen.', 'feb.', 'mar.', 'apr.', 'mag.', 'giu.', 'lug.', 'ago.', 'set.', 'ott.', 'nov.', 'dic.'],
    date: (j, m, a) => `${j === 1 ? '1º' : j} ${m} ${a}`,
    fourchette: (a, b) => `tra ${a} e ${b} milioni di dollari`,
    suppose: 'Operazioni di ottobre e novembre non ancora dichiarate: numero di azioni ipotizzato costante dal 24 settembre',
    unite: 'mln $',
    evts: [
      'Abrogazione della norma sulla diffusione',
      'Accordo del 15% sulle vendite in Cina',
      'Via libera agli H200 per la Cina',
      'Vendita da 0,5 a 1 mln $',
      'Dimissioni di Huang',
      'Il consiglio esclude il suo ritorno',
      'Ritorno di Huang'
    ],
    evtsCourts: { 4: 'dimissioni', 6: 'ritorno' },
    fin2024: ['Fine 2024', 'da 0,6 a 1,3 mln $', 'dichiarati'],
    fin2025: 'Dichiarato a fine 2025: da 12,5 a 58 mln $',
    methode: 'Le dichiarazioni indicano solo fasce di importo: il limite inferiore considera il minimo di ogni acquisto e il massimo di ogni vendita, quello superiore il contrario. Nel 2025, calcolo conto per conto.',
    source: 'Fonte: Office of Government Ethics (relazione annuale 2025 e rapporti sulle operazioni da gennaio a settembre 2026 di Donald Trump), Yahoo Finance; calcoli del Grand Continent · Grafico: Il Grand Continent',
    aria: 'Grafico ad area che mostra la forbice di valore delle azioni Nvidia detenute dai conti di Donald Trump, da gennaio 2025 a dicembre 2026.'
  }
};
export const LANGUE = (import.meta.env.VITE_LANGUE || 'fr');
export const T = LANGUES[LANGUE];
// décimale à la virgule dans les trois langues
export const dec = (v) => v.toFixed(1).replace('.', ',');
