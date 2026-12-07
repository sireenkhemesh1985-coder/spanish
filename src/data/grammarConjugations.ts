export const PRONOUNS = [
  { es: 'yo', note: '' },
  { es: 'tú', note: '' },
  { es: 'él / ella / usted', note: '' },
  { es: 'nosotros / nosotras', note: '' },
  { es: 'vosotros / vosotras', note: 'Spain' },
  { es: 'ellos / ellas / ustedes', note: 'ustedes: LatAm + Spain formal' },
] as const;

export interface ConjugationVerb {
  verb: string;
  en: string;
  irregular?: boolean;
  /** 6 forms in the order of PRONOUNS */
  forms: [string, string, string, string, string, string];
}

export interface ConjugationGroup {
  tense: string;
  note?: string;
  verbs: ConjugationVerb[];
}

export const GRAMMAR_CONJUGATIONS: Record<string, ConjugationGroup[]> = {
  gram_tenses_overview: [
    {
      tense: 'Presente (regular -ar / -er / -ir)',
      verbs: [
        { verb: 'hablar', en: 'to speak', forms: ['hablo', 'hablas', 'habla', 'hablamos', 'habláis', 'hablan'] },
        { verb: 'comer', en: 'to eat', forms: ['como', 'comes', 'come', 'comemos', 'coméis', 'comen'] },
        { verb: 'vivir', en: 'to live', forms: ['vivo', 'vives', 'vive', 'vivimos', 'vivís', 'viven'] },
      ],
    },
    {
      tense: 'Futuro próximo: ir a + infinitivo',
      note: 'Conjugate "ir", then add "a + infinitive": voy a viajar, vas a viajar…',
      verbs: [
        { verb: 'ir', en: 'to go (+ a + infinitive)', irregular: true, forms: ['voy', 'vas', 'va', 'vamos', 'vais', 'van'] },
      ],
    },
    {
      tense: 'Futuro simple',
      verbs: [
        { verb: 'trabajar', en: 'to work', forms: ['trabajaré', 'trabajarás', 'trabajará', 'trabajaremos', 'trabajaréis', 'trabajarán'] },
        { verb: 'presentar', en: 'to present', forms: ['presentaré', 'presentarás', 'presentará', 'presentaremos', 'presentaréis', 'presentarán'] },
      ],
    },
  ],
  gram_preterito_perfecto: [
    {
      tense: 'Verbo auxiliar: haber (presente)',
      verbs: [{ verb: 'haber', en: 'to have (auxiliary)', irregular: true, forms: ['he', 'has', 'ha', 'hemos', 'habéis', 'han'] }],
    },
    {
      tense: 'Pretérito perfecto (haber + participio)',
      verbs: [
        { verb: 'hablar', en: 'to speak', forms: ['he hablado', 'has hablado', 'ha hablado', 'hemos hablado', 'habéis hablado', 'han hablado'] },
        { verb: 'comer', en: 'to eat', forms: ['he comido', 'has comido', 'ha comido', 'hemos comido', 'habéis comido', 'han comido'] },
        { verb: 'hacer', en: 'to do / make', irregular: true, forms: ['he hecho', 'has hecho', 'ha hecho', 'hemos hecho', 'habéis hecho', 'han hecho'] },
      ],
    },
  ],
  gram_indefinido: [
    {
      tense: 'Pretérito indefinido',
      verbs: [
        { verb: 'hablar', en: 'to speak', forms: ['hablé', 'hablaste', 'habló', 'hablamos', 'hablasteis', 'hablaron'] },
        { verb: 'comer', en: 'to eat', forms: ['comí', 'comiste', 'comió', 'comimos', 'comisteis', 'comieron'] },
        { verb: 'ir / ser', en: 'to go / to be', irregular: true, forms: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'] },
        { verb: 'hacer', en: 'to do / make', irregular: true, forms: ['hice', 'hiciste', 'hizo', 'hicimos', 'hicisteis', 'hicieron'] },
        { verb: 'tener', en: 'to have', irregular: true, forms: ['tuve', 'tuviste', 'tuvo', 'tuvimos', 'tuvisteis', 'tuvieron'] },
      ],
    },
  ],
  gram_imperfecto: [
    {
      tense: 'Pretérito imperfecto',
      verbs: [
        { verb: 'hablar', en: 'to speak', forms: ['hablaba', 'hablabas', 'hablaba', 'hablábamos', 'hablabais', 'hablaban'] },
        { verb: 'comer', en: 'to eat', forms: ['comía', 'comías', 'comía', 'comíamos', 'comíais', 'comían'] },
        { verb: 'ir', en: 'to go', irregular: true, forms: ['iba', 'ibas', 'iba', 'íbamos', 'ibais', 'iban'] },
        { verb: 'ser', en: 'to be', irregular: true, forms: ['era', 'eras', 'era', 'éramos', 'erais', 'eran'] },
      ],
    },
  ],
  gram_subjunctive: [
    {
      tense: 'Presente de subjuntivo',
      verbs: [
        { verb: 'hablar', en: 'to speak', forms: ['hable', 'hables', 'hable', 'hablemos', 'habléis', 'hablen'] },
        { verb: 'comer', en: 'to eat', forms: ['coma', 'comas', 'coma', 'comamos', 'comáis', 'coman'] },
        { verb: 'llegar', en: 'to arrive (g → gu)', forms: ['llegue', 'llegues', 'llegue', 'lleguemos', 'lleguéis', 'lleguen'] },
        { verb: 'tener', en: 'to have', irregular: true, forms: ['tenga', 'tengas', 'tenga', 'tengamos', 'tengáis', 'tengan'] },
        { verb: 'ser', en: 'to be', irregular: true, forms: ['sea', 'seas', 'sea', 'seamos', 'seáis', 'sean'] },
      ],
    },
  ],
  gram_conditional: [
    {
      tense: 'Condicional simple',
      verbs: [
        { verb: 'hablar', en: 'to speak', forms: ['hablaría', 'hablarías', 'hablaría', 'hablaríamos', 'hablaríais', 'hablarían'] },
        { verb: 'poder', en: 'can / to be able', irregular: true, forms: ['podría', 'podrías', 'podría', 'podríamos', 'podríais', 'podrían'] },
        { verb: 'tener', en: 'to have', irregular: true, forms: ['tendría', 'tendrías', 'tendría', 'tendríamos', 'tendríais', 'tendrían'] },
        { verb: 'hacer', en: 'to do / make', irregular: true, forms: ['haría', 'harías', 'haría', 'haríamos', 'haríais', 'harían'] },
      ],
    },
  ],
  gram_ser_estar: [
    {
      tense: 'Presente',
      verbs: [
        { verb: 'ser', en: 'to be (identity, origin, events)', irregular: true, forms: ['soy', 'eres', 'es', 'somos', 'sois', 'son'] },
        { verb: 'estar', en: 'to be (state, location)', irregular: true, forms: ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'] },
      ],
    },
  ],
  gram_reflexive: [
    {
      tense: 'Presente (pronombre reflexivo + verbo)',
      verbs: [
        { verb: 'levantarse', en: 'to get up', forms: ['me levanto', 'te levantas', 'se levanta', 'nos levantamos', 'os levantáis', 'se levantan'] },
        { verb: 'ponerse', en: 'to become / put on', irregular: true, forms: ['me pongo', 'te pones', 'se pone', 'nos ponemos', 'os ponéis', 'se ponen'] },
        { verb: 'acordarse (de)', en: 'to remember (o → ue)', irregular: true, forms: ['me acuerdo', 'te acuerdas', 'se acuerda', 'nos acordamos', 'os acordáis', 'se acuerdan'] },
      ],
    },
  ],
  gram_advanced_structures: [
    {
      tense: 'Perífrasis: llevar + gerundio',
      note: 'Duration of an ongoing action: llevo tres años trabajando aquí.',
      verbs: [
        { verb: 'llevar + trabajando', en: 'to have been working', forms: ['llevo trabajando', 'llevas trabajando', 'lleva trabajando', 'llevamos trabajando', 'lleváis trabajando', 'llevan trabajando'] },
        { verb: 'llevar + negociando', en: 'to have been negotiating', forms: ['llevo negociando', 'llevas negociando', 'lleva negociando', 'llevamos negociando', 'lleváis negociando', 'llevan negociando'] },
      ],
    },
  ],
  gram_pronouns: [
    {
      tense: 'Verbo dar en presente (con "se lo / se la")',
      verbs: [
        { verb: 'dar', en: 'to give', irregular: true, forms: ['doy', 'das', 'da', 'damos', 'dais', 'dan'] },
        { verb: 'enviar', en: 'to send', forms: ['envío', 'envías', 'envía', 'enviamos', 'enviáis', 'envían'] },
      ],
    },
  ],
};
