import type { GrammarLesson } from '@/types';

export const SEED_GRAMMAR_LESSONS: GrammarLesson[] = [
  {
    id: 'gram_tenses_overview',
    title: 'Present, Past & Future Core Tenses',
    spanishTitle: 'Presente, Pasado y Futuro',
    level: 'A2',
    category: 'Tenses',
    summary: 'Master how Spanish frames time across habitual present, completed past, and future plans.',
    explanation:
      'In everyday Spanish, future plans are frequently expressed with "ir a + infinitive" (voy a viajar), while the simple future (viajaré) often adds a formal tone or expresses probability in the present ("¿Dónde estará?").',
    examples: [
      { es: 'Trabajo en Madrid, pero el mes que viene voy a mudarme a Sevilla.', en: 'I work in Madrid, but next month I am going to move to Seville.' },
      { es: 'Mañana presentaré los resultados al equipo.', en: 'Tomorrow I will present the results to the team.' },
    ],
    commonPitfalls: ['Using simple future for immediate casual plans where native speakers prefer "ir a + infinitive".'],
    exercises: [
      {
        id: 'ex_t1',
        type: 'multiple-choice',
        prompt: 'Esta noche ___ (cenar, nosotros) en un restaurante nuevo.',
        options: ['vamos a cenar', 'cenamos ayer', 'cenábamos', 'cenaría'],
        answer: 'vamos a cenar',
        explanation: 'Immediate planned future tonight uses "ir a + infinitive" (vamos a cenar).',
      },
      {
        id: 'ex_t2',
        type: 'multiple-choice',
        prompt: 'El año próximo la empresa ___ su sede central.',
        options: ['ampliará', 'ampliaba', 'amplió', 'amplía ayer'],
        answer: 'ampliará',
        explanation: 'Formal future projection ("el año próximo") uses simple future: ampliará.',
      },
    ],
  },
  {
    id: 'gram_preterito_perfecto',
    title: 'Pretérito Perfecto',
    spanishTitle: 'El Pretérito Perfecto Compuesto',
    level: 'B1',
    category: 'Past Tenses',
    summary: 'Connect past actions to the present moment (hoy, esta semana, ya, todavía no).',
    explanation:
      'Formed with present of "haber" (he, has, ha, hemos, habéis, han) + past participle (-ado/-ido). Widely used in Spain for actions in an unfinished time frame ("hoy", "este mes"). In much of Latin America, Pretérito Indefinido is often preferred even with "hoy".',
    examples: [
      { es: 'Hoy he hablado con el proveedor dos veces.', en: 'Today I have spoken with the supplier twice.', note: 'Spain standard' },
      { es: '¿Ya has terminado el informe?', en: 'Have you finished the report yet?' },
    ],
    commonPitfalls: ['Separating "haber" and the participle with pronouns or adverbs (never say "he ya terminado").'],
    exercises: [
      {
        id: 'ex_pp1',
        type: 'multiple-choice',
        prompt: 'Esta semana no ___ (tener, yo) tiempo para descansar.',
        options: ['he tenido', 'tuve', 'tenía', 'tendré'],
        answer: 'he tenido',
        explanation: '"Esta semana" is an unfinished time frame, calling for Pretérito Perfecto: he tenido.',
      },
    ],
  },
  {
    id: 'gram_indefinido',
    title: 'Pretérito Indefinido',
    spanishTitle: 'El Pretérito Indefinido',
    level: 'B1',
    category: 'Past Tenses',
    summary: 'Narrate completed, punctual events in a closed past time frame (ayer, en 2022, el lunes).',
    explanation:
      'Used for actions viewed as completed wholes with clear start/end points. Watch irregular stems like tuve (tener), estuve (estar), pude (poder), hice (hacer), dije (decir), and fui (ir/ser).',
    examples: [
      { es: 'Ayer cerramos el contrato con los distribuidores.', en: 'Yesterday we closed the contract with the distributors.' },
      { es: 'El año pasado fui a Bogotá por trabajo.', en: 'Last year I went to Bogotá for work.' },
    ],
    commonPitfalls: ['Confusing "fui" (went/was) with "iba" (used to go / was going).'],
    exercises: [
      {
        id: 'ex_ind1',
        type: 'multiple-choice',
        prompt: 'El lunes pasado María ___ (hacer) una presentación brillante.',
        options: ['hizo', 'hacía', 'ha hecho', 'hará'],
        answer: 'hizo',
        explanation: '"El lunes pasado" is a closed past moment, requiring irregular indefinido: hizo.',
      },
    ],
  },
  {
    id: 'gram_imperfecto',
    title: 'Pretérito Imperfecto',
    spanishTitle: 'El Pretérito Imperfecto',
    level: 'B1',
    category: 'Past Tenses',
    summary: 'Describe past habits, ongoing background scenes, age, time, and states of mind.',
    explanation:
      'Imperfecto paints the background of a story ("hacía sol", "yo tenía 20 años", "siempre íbamos al mercado") while Indefinido introduces the interrupting action ("de repente sonó el teléfono").',
    examples: [
      { es: 'Cuando vivía en Valencia, desayunaba en la terraza todos los días.', en: 'When I lived in Valencia, I used to have breakfast on the terrace every day.' },
    ],
    commonPitfalls: ['Overusing indefinido for habitual past routines.'],
    exercises: [
      {
        id: 'ex_imp1',
        type: 'multiple-choice',
        prompt: 'Antes, nosotros siempre ___ (reunirse) los viernes por la tarde.',
        options: ['nos reuníamos', 'nos reunimos', 'nos hemos reunido', 'nos reuniremos'],
        answer: 'nos reuníamos',
        explanation: '"Antes" + "siempre" signals a past habit, so Imperfecto (nos reuníamos) is used.',
      },
    ],
  },
  {
    id: 'gram_subjunctive',
    title: 'Present & Imperfect Subjunctive',
    spanishTitle: 'El Modo Subjuntivo',
    level: 'B2',
    category: 'Moods',
    summary: 'Express wishes, doubts, recommendations, emotions, and hypotheticals naturally.',
    explanation:
      'Use WEIRDO triggers (Wishes, Emotions, Impersonal expressions, Recommendations, Doubt, Ojalá) when there is a change of subject: "Espero que tengas un buen viaje".',
    examples: [
      { es: 'Te recomiendo que pruebes el menú del día.', en: 'I recommend that you try the daily menu.' },
      { es: 'No creo que sea necesario cambiar la fecha.', en: 'I do not think it is necessary to change the date.' },
    ],
    commonPitfalls: ['Using indicative after negated belief ("No creo que es" instead of "No creo que sea").'],
    exercises: [
      {
        id: 'ex_sub1',
        type: 'multiple-choice',
        prompt: 'Es fundamental que todos ___ (llegar) a las nueve en punto.',
        options: ['lleguen', 'llegan', 'llegaron', 'llegarán'],
        answer: 'lleguen',
        explanation: '"Es fundamental que" triggers present subjunctive; llegar -> lleguen (g -> gu before e).',
      },
    ],
  },
  {
    id: 'gram_conditional',
    title: 'Conditional & Polite Requests',
    spanishTitle: 'El Condicional Simple y Compuesto',
    level: 'B2',
    category: 'Moods',
    summary: 'Soften requests, give advice, and discuss hypothetical outcomes.',
    explanation:
      'The conditional ("¿Podría ayudarme?", "Yo en tu lugar hablaría con ella") is essential for polite service interactions and diplomatic business Spanish.',
    examples: [
      { es: '¿Le importaría repetir la última frase, por favor?', en: 'Would you mind repeating the last sentence, please?' },
    ],
    commonPitfalls: ['Forgetting irregular conditional stems: tendría, podría, sabría, haría, diría.'],
    exercises: [
      {
        id: 'ex_cond1',
        type: 'multiple-choice',
        prompt: 'En tu lugar, yo ___ (pedir) una segunda opinión.',
        options: ['pediría', 'pido', 'pedí', 'pediré'],
        answer: 'pediría',
        explanation: '"En tu lugar" (in your shoes) takes the conditional: pediría.',
      },
    ],
  },
  {
    id: 'gram_ser_estar',
    title: 'Ser vs. Estar',
    spanishTitle: 'Ser frente a Estar',
    level: 'A2',
    category: 'Core Distinctions',
    summary: 'Distinguish inherent identity/events (ser) from states, locations, and results (estar).',
    explanation:
      'Use SER for identity, origin, profession, time, and event locations ("La conferencia es en el aula 3"). Use ESTAR for physical/emotional states, ongoing actions, and physical locations of people/objects ("El hotel está cerca").',
    examples: [
      { es: 'La reunión es a las diez, pero la sala aún está cerrada.', en: 'The meeting is at ten, but the room is still closed.' },
    ],
    commonPitfalls: ['Using "estar" for event locations ("La fiesta está en mi casa" -> should be "es en mi casa").'],
    exercises: [
      {
        id: 'ex_se1',
        type: 'multiple-choice',
        prompt: '¿Dónde ___ el concierto esta noche?',
        options: ['es', 'está', 'hay', 'son'],
        answer: 'es',
        explanation: 'A concert is an event, so its location uses "ser": ¿Dónde es el concierto?',
      },
    ],
  },
  {
    id: 'gram_por_para',
    title: 'Por vs. Para',
    spanishTitle: 'Por frente a Para',
    level: 'B1',
    category: 'Prepositions',
    summary: 'Master cause/exchange/route (por) vs. purpose/recipient/deadline (para).',
    explanation:
      'PARA points forward toward a goal, recipient, or deadline ("para el viernes", "para ti"). POR looks at cause, duration, exchange, or means ("gracias por tu ayuda", "por correo electrónico").',
    examples: [
      { es: 'Gracias por enviar el presupuesto; lo necesito para el jueves.', en: 'Thanks for sending the quote; I need it by Thursday.' },
    ],
    commonPitfalls: ['Saying "gracias para" instead of "gracias por".'],
    exercises: [
      {
        id: 'ex_pp_1',
        type: 'multiple-choice',
        prompt: 'Este informe es ___ la directora de ventas.',
        options: ['para', 'por', 'a', 'de'],
        answer: 'para',
        explanation: 'Intended recipient always uses "para".',
      },
    ],
  },
  {
    id: 'gram_pronouns',
    title: 'Direct & Indirect Object Pronouns',
    spanishTitle: 'Pronombres de Objeto Directo e Indirecto',
    level: 'B1',
    category: 'Pronouns',
    summary: 'Combine le/les + lo/la/los/las into "se lo" smoothly.',
    explanation:
      'Indirect object comes before direct object. Whenever "le" or "les" precedes "lo/la/los/las", it becomes "se": "Se lo envié ayer" (I sent it to him/her/them yesterday).',
    examples: [
      { es: '¿El contrato? Ya se lo he enviado por correo.', en: 'The contract? I have already sent it to you/them by email.' },
    ],
    commonPitfalls: ['Saying "le lo di" instead of "se lo di".'],
    exercises: [
      {
        id: 'ex_pr1',
        type: 'multiple-choice',
        prompt: '¿Le diste las llaves a Marta? — Sí, ___ di esta mañana.',
        options: ['se las', 'le las', 'las le', 'se los'],
        answer: 'se las',
        explanation: 'Las llaves (feminine plural -> las) + a Marta (le -> se) = se las.',
      },
    ],
  },
  {
    id: 'gram_reflexive',
    title: 'Reflexive & Reciprocal Verbs',
    spanishTitle: 'Verbos Reflexivos y Recíprocos',
    level: 'A2',
    category: 'Verbs',
    summary: 'Express daily routines, emotional shifts (ponerse, quedarse), and mutual actions.',
    explanation:
      'Many Spanish verbs change meaning when reflexive: "ir" (to go) vs. "irse" (to leave), "acordar" (to agree) vs. "acordarse de" (to remember).',
    examples: [
      { es: 'No me acuerdo de su apellido, pero nos llevamos muy bien.', en: 'I do not remember his last name, but we get along very well.' },
    ],
    commonPitfalls: ['Forgetting "de" after "acordarse" or "olvidarse".'],
    exercises: [
      {
        id: 'ex_ref1',
        type: 'multiple-choice',
        prompt: 'Cuando recibió la noticia, Elena ___ muy contenta.',
        options: ['se puso', 'puso', 'quedó', 'fue'],
        answer: 'se puso',
        explanation: '"Ponerse + adjective" expresses a sudden emotional change.',
      },
    ],
  },
  {
    id: 'gram_connectors',
    title: 'Connectors & Discourse Markers',
    spanishTitle: 'Conectores y Marcadores Discursivos',
    level: 'B2',
    category: 'Fluency',
    summary: 'Link arguments naturally with sin embargo, no obstante, por lo tanto, and de hecho.',
    explanation:
      'Intermediate-to-advanced fluency relies on smooth transitions: contrast ("sin embargo", "a pesar de que"), cause ("debido a que"), consequence ("por consiguiente"), and clarification ("es decir", "o sea").',
    examples: [
      { es: 'De hecho, los datos confirman nuestra hipótesis inicial.', en: 'In fact, the data confirms our initial hypothesis.' },
    ],
    commonPitfalls: ['Repeating "pero" and "porque" in every sentence instead of varying discourse markers.'],
    exercises: [
      {
        id: 'ex_con1',
        type: 'multiple-choice',
        prompt: 'Hubo un retraso en la aduana; ___, la mercancía llegó intacta.',
        options: ['sin embargo', 'por lo tanto', 'debido a', 'para que'],
        answer: 'sin embargo',
        explanation: 'Contrast between delay and intact arrival calls for "sin embargo" (however).',
      },
    ],
  },
  {
    id: 'gram_advanced_structures',
    title: 'Advanced Sentence Structures',
    spanishTitle: 'Estructuras Avanzadas y Perífrasis',
    level: 'C1',
    category: 'Advanced',
    summary: 'Use cleft sentences, concessive subjunctive (aunque + subj.), and verbal periphrases.',
    explanation:
      'At C1–C2, combine "aunque + subjunctive" for hypothetical concessions ("Aunque cueste más, vale la pena"), "llevar + gerundio" for duration ("Llevo tres años estudiando"), and impersonal "se" for academic tone.',
    examples: [
      { es: 'Llevamos meses negociando los términos de distribución.', en: 'We have been negotiating the distribution terms for months.' },
    ],
    commonPitfalls: ['Using "por + tiempo" instead of "llevar + tiempo + gerundio" for ongoing duration.'],
    exercises: [
      {
        id: 'ex_adv1',
        type: 'multiple-choice',
        prompt: '___ dos años trabajando en este laboratorio.',
        options: ['Llevo', 'Tengo', 'Estoy', 'Hago'],
        answer: 'Llevo',
        explanation: '"Llevar + time + gerundio" expresses how long an ongoing action has lasted.',
      },
    ],
  },
];
