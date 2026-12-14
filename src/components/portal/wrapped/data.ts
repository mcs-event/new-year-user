/*  MCS Wrapped 2026 — content + brand config (MCS-Wrapped-2026.html-ээс)
 *  ------------------------------------------------------------------
 *  This is the ONLY file marketing/comms needs to edit.
 *
 *  Adding a company = copy one block in `companies` and fill it in.
 *
 *  `big` syntax (the giant number on a highlight):
 *    "18"        -> counts up 0 → 18
 *    "7,000+"    -> counts up, keeps the comma and the "+"
 *    "50–60%"    -> both numbers count up
 *    "=6 → 19<6" -> "=" keeps 6 static, "19<6" counts 6 → 19
 *    "LED"       -> plain text, no counting

 *  Journey fields per company: `theme` (one word in the lineup) and `cue` (the host's
 *  line on the title card that connects the previous guest to this one). Both optional.
 *  Use `icon` (an emoji or a short string) instead of `big` when there is no number.
 *
 *  `accent` is taken from each company's logo, lightened where the brand colour
 *  is too dark to glow on the navy stage. `logo` is shown on a cream plate on the
 *  marquee sign. Logos live in public/recap/wrapped/.
 */
export const wrappedData = {
  ui: {
    showName: 'MCSTechNight Show',
    season: 'S5',
    title: 'Wrapped',
    year: '2026',
    subtitle: '{n} компани. 1 жил. Нэг шоу.',
    scrollHint: 'Доош гүйлгэ',
    episode: 'ЭПИЗОД',
    highlight: 'HIGHLIGHT',
    applause: 'APPLAUSE',
    scoreTitle: 'Оны оноо',
    scoreSub: 'Нэг жил. Олон баг. Тоогоор. Аль нэгийг нь дарж дахин үз.',
    creditsTitle: 'Шинэ жилийн мэнд!',
    creditsSub: 'Бүх баг, бүх бүтээлд баярлалаа.',
    nextEpisode: 'Дараагийн анги: 2027',
    replay: 'Дахин үзэх',
    exit: 'Нүүр хуудас руу',
    // journey: host lines, lineup, mid-show break, finale actions
    lineupTitle: 'Өнөөдрийн зочид',
    lineupSub: '{n} зочин. Нэг тайз. Дарж шууд очиж болно.',
    secretGuest: 'Нууц зочин 🎁',
    cueFirst: 'Эхний зочноо урьж байна!',
    cueNext: 'Дараагийн зочин!',
    cueLast: 'Шоуны сүүлчийн зочин — алга ташъя!',
    clap: 'Алга ташъя',
    nextGuest: 'Дараагийн зочин',
    nextBoard: 'Гранд финал',
    clapAll: 'Бүгдэд нь алга ташъя',
    finaleLine: 'Нэг баг. Долоон өнгө. Нэг түүх.',
    breakKicker: 'Be right back',
    breakTitle: 'Дунд завсарлага',
    breakText: '{done}/{total} зочин тайзан дээр гарлаа. Үлдсэн {left} нь удахгүй!',
    // shown for a company whose highlights aren't filled in yet
    soonHeadline: 'Тун удахгүй.',
    soonKicker: 'ТУН УДАХГҮЙ',
    soonTitle: 'Тайз бэлтгэгдэж байна',
    soonText: '{name}-ийн 2026 оны highlight-ыг бэлтгэж байна.'
  },

  /* ── 2026 Year in Review: the GRAND FINALE chapter, after every guest ─────────
     Every number below comes from the companies' highlights. `note` shows where it
     comes from (keep it, it is the fact-check trail). `by` = company ids; a single id
     makes the tile tappable (jumps to that guest) and uses that company's colour.
     Edit / add / remove items freely: tiles and rows lay themselves out. */
  yearReview: {
    kicker: 'ШОУНЫ ТӨГСГӨЛ',
    title: 'Grand Finale',
    subtitle: 'Year in Review',
    cue: 'Бүх зочид тайзан дээр буцаж ирлээ. Хамтдаа эргэн харцгаая!',
    bentoTitle: 'Долоон баг. Нэг тайз.',
    bentoSub: 'Нэг жил. Долоон өнгө. Аль нэгийг нь дарж дахин үз.',
    numbersTitle: '2026 он нэг харцаар',
    numbersSub: 'Бүх компаниудын нийт дүр зураг.',
    numbers: [
      { value: '42',     label: 'төсөл хэрэгжлээ',            note: 'EM 18 + TechPack 24',   by: ['em', 'tpg'] },
      { value: '4',      label: 'шинэ бүтээгдэхүүн, чиглэл',  note: 'TPI ×2 · EM ×2',        by: ['tpi', 'em'] },
      { value: '2',      label: 'компани AI нэвтрүүллээ',     note: 'Eschool · EM',          by: ['eschool', 'em'] },
      { value: '7,000+', label: 'хэрэглэгч өдөр бүр',         note: 'TPI · 12 байгууллага',  by: ['tpi'] },
      { value: '8',      label: 'дэлгүүрийн салбарт',         note: 'Vertical',              by: ['vertical'] },
      { value: '5',      label: 'жилийн ой · 1,826 өдөр',     note: 'TechPack',              by: ['tpg'] }
    ],
    themesTitle: '2026 он дөрвөн үгээр',
    themes: [
      { word: 'AI',           line: 'Хиймэл оюун ажлын хэсэг болов: 10× хурд, 50–60% бүтээмж.',                     by: ['eschool', 'em'] },
      { word: 'Баг',          line: 'Хамт олон өсч, 5 нас хүрлээ: 6 → 19 гишүүн, 2 PMP.',                          by: ['tpi', 'em', 'tpg'] },
      { word: 'Бүтээгдэхүүн', line: 'Шинэ бүтээгдэхүүн, чиглэл, суваг: DigitalHUB Mobile, PowerCore IBS, EMPOS, FreshPack.', by: ['tpi', 'em', 'vertical'] },
      { word: 'Хүртээмж',     line: 'Олон хүнд хүрлээ: 12 байгууллага, 8 дэлгүүрийн салбар, 24 төсөл.',            by: ['tpi', 'vertical', 'tpg', 'eschool', 'artiors'] }
    ]
  },

  companies: [
    {
      id: 'eschool',
      theme: 'Боловсрол',                 // word shown in the lineup
      cue: 'Бүх зүйл анги танхимаас эхэлдэг. Эхний зочноо урьж байна!', // host line that links the previous guest to this one
      name: 'Eschool',
      accent: '#FF8A1F', // logo gradient: #FFEA00 → #FF2A00
      logo: '/recap/wrapped/eschool.svg',
      headline: 'Боловсролын ирээдүйг технологиор бүтээв.',
      highlights: [
        { big: '1', label: 'нэгдсэн систем',
          title: 'Бүх сургууль нэг дэлгэц дээр',
          text: 'Орон нутгийн боловсролын байгууллагын мэдээлэл, хяналтыг нэг системд нэгтгэлээ.' },
        { big: '10×', label: 'хичээл бэлтгэх цаг хэмнэлт',
          title: 'Багшийн хажууд AI туслах',
          text: 'Үндэсний хөтөлбөрт нийцсэн AI туслах багш, суралцагч хоёрт хамт ажиллана.' },
        { icon: '🚌', label: 'гэрээс сургууль хүртэл',
          title: 'Сурагчийн замд аюулгүй байдал',
          text: 'Нийтийн тээвэртэй холбогдож, гэр–сургуулийн хоорондох хөдөлгөөнийг хянах боломжтой боллоо.' }
      ],
      metrics: [{ value: '10×', label: 'хичээл бэлтгэх хурд' }],
      closing: 'Боловсролын хүртээмж, чанар, аюулгүй байдлыг технологиор дэмжив.',
      stat: { value: '10×', label: 'хичээл бэлтгэх цаг хэмнэлт' }
    },

    {
      id: 'artiors',
      theme: 'Бүтээл',                 // word shown in the lineup
      cue: 'Ирээдүйг бүтээхэд санаа хэрэгтэй. Дараагийн зочин санааг дэлгэцэнд амилуулдаг!', // host line that links the previous guest to this one
      name: 'Artiors',
      accent: '#E4E8F5', // logo is black/white only → neutral white spotlight
      logo: '/recap/wrapped/artiors.svg',
      headline: 'Санааг бүтээл болгосон жил.',
      highlights: [
        { icon: '🎬', label: 'удирдах зөвлөл',
          title: 'Тайз LED дэлгэцээр амьдарлаа',
          text: 'Удирдах зөвлөлийн арга хэмжээний тайзны визуал орчныг бүтээлээ.' },
        { icon: '🐎', label: 'MCS Group',
          title: 'Морьтой мэндчилгээ',
          text: 'Группын онцлогийг animation-аар бүтээлчээр илэрхийлсэн мэндчилгээ.' },
        { icon: '🏆', label: 'Trophy · Music Video',
          title: 'Шагнал ба клип',
          text: 'MCS Holding-ийн Trophy Design, OD Music Video-ийн animation бүтээлүүдийг гүйцэтгэлээ.' }
      ],
      metrics: [{ value: '4', label: 'бүтээл' }, { value: '1', label: 'нэг санаа' }],
      closing: 'Нэг санаанаас олон төрлийн бүтээл.',
      stat: { value: '4', label: 'бүтээл' }
    },

    {
      id: 'tpi',
      theme: 'Экосистем',                 // word shown in the lineup
      cue: 'Санаа бодит болоход систем хэрэгтэй. Дараагийн зочин — үүнийг бүтээгчид!', // host line that links the previous guest to this one
      name: 'TPI',
      accent: '#1F77FD', // logo blue
      logo: '/recap/wrapped/tpi.svg',
      headline: 'Нэг бүтээгдэхүүнээс цогц экосистем рүү.',
      highlights: [
        { big: '7,000+', label: 'хэрэглэгч өдөр бүр',
          title: 'Итгэл өсөв',
          text: '6 шинэ байгууллагатай хамтарч, 8 системийг нэвтрүүллээ. Одоо 12 байгууллагын ажилтнууд бидний бүтээгдэхүүнийг өдөр бүр ашиглаж байна.' },
        { big: '2', label: 'шинэ бүтээгдэхүүн',
          title: 'DigitalHUB Mobile + PowerCore IBS',
          text: 'Хүний нөөцөөс санхүү, худалдан авалт хүртэл — бүтээгдэхүүний багц цогц экосистем болон өргөжлөө.' },
        { big: '=6 → 19<6', label: 'гишүүнтэй баг',
          title: 'Баг гурав дахин өсөв',
          text: 'Хамт олны оролцоо, хамтын ажиллагаа, соёлоо хамт хөгжүүллээ.' }
      ],
      metrics: [
        { value: '12', label: 'байгууллага' },
        { value: '7,000+', label: 'хэрэглэгч' },
        { value: '19', label: 'гишүүн' }
      ],
      closing: 'Илүү хүчирхэг баг. Илүү том ирээдүй.',
      stat: { value: '7,000+', label: 'өдөр бүрийн хэрэглэгч' }
    },

    {
      id: 'em',
      theme: 'Хурд',                 // word shown in the lineup
      cue: 'Системүүд өсөхөд хурд чухал болдог. Хурдны тухай ярья!', // host line that links the previous guest to this one
      name: 'EM',
      accent: '#1DCCD8', // logo cyan
      logo: '/recap/wrapped/em.svg',
      headline: 'Илүү хурдтай. Илүү ухаалаг. Илүү бүтээмжтэй.',
      highlights: [
        { big: '4', label: 'сарын дотор · EMPOS',
          title: 'Жилийн ажил 4 сарт',
          text: 'Бүтэн жил шаардах EMPOS-ийг 4 сард хөгжүүлж, Microsoft Dynamics 365 CRM-ийг шинэ чиглэл болгон нэмлээ.' },
        { big: '18', label: 'төсөл · түүхэн дээд',
          title: 'Хамгийн олон төсөлтэй жил',
          text: 'Багт PMP зэрэгтэй хоёр мэргэжилтэн нэмэгдэж, төслийн удирдлагын чадавх бэхжлээ.' },
        { big: '50–60%', label: 'бүтээмжийн өсөлт',
          title: 'AI агент ажилд орлоо',
          text: 'AI агентууд болон процессын автоматжуулалтаар ажлын бүтээмж огцом өслөө.' }
      ],
      metrics: [
        { value: '18', label: 'төсөл' },
        { value: '50–60%', label: 'бүтээмж' },
        { value: '4', label: 'сарын хөгжүүлэлт' }
      ],
      closing: 'Боломжийг технологиор хурдасгав.',
      stat: { value: '50–60%', label: 'бүтээмжийн өсөлт' }
    },

    {
      id: 'vertical',
      theme: 'Ургац',                 // word shown in the lineup
      cue: 'Технологи зөвхөн дэлгэц дээр биш — таны ширээн дээр ч ургадаг. Шинэхэн зочин ирлээ!', // host line that links the previous guest to this one
      name: 'Vertical',
      accent: '#12C47A', // logo green #00B060, lifted slightly for dark bg
      logo: '/recap/wrapped/vertical.svg',
      headline: 'Шинэ боломжийг ургуулсан жил.',
      highlights: [
        { icon: '🥬', label: 'FreshPack Benefits',
          title: 'Шинэ суваг нээгдлээ',
          text: 'Fresh365 бүтээгдэхүүн группын ажилтнуудад шууд хүрч эхэллээ.' },
        { big: '8', label: 'салбарт борлогдож байна',
          title: 'Дэлгүүрийн тавиур дээр',
          text: 'Carrefour болон Oresh супермаркетын салбаруудаар дамжин хүртээмжээ тэлэв.' },
        { big: '4', label: 'улирал шинэхэн ногоо',
          title: 'Өвлийн дундаас ч ургана',
          text: 'Аэропоник технологи, IoT-д суурилсан ухаалаг хүлэмжээр жилийн турш чанартай ногоо нийлүүлнэ.' }
      ],
      metrics: [{ value: '8', label: 'салбар' }, { value: '4', label: 'улирал' }],
      closing: 'Бид зөвхөн бүтээгдэхүүн ургуулаагүй. Тогтвортой ирээдүйн боломжийг бүтээлээ.',
      stat: { value: '8', label: 'салбарт борлуулалт' }
    },

    {
      id: 'tpg',
      theme: '5 нас',                 // word shown in the lineup
      cue: 'Ургаж, өсөж, 5 нас хүрсэн нэгэн байна. Төрсөн өдрийн зочин тайзан дээр!', // host line that links the previous guest to this one
      name: 'TechPack',
      accent: '#8B6DFF', // logo purple #5233DB, lifted for dark bg
      logo: '/recap/wrapped/tpg.svg',
      headline: '5 жилийн турш хамтдаа бүтээв.',
      highlights: [
        { big: '1,826', label: 'өдөр · 5 нас хүрлээ',
          title: '11-р сарын 11 — ой',
          text: 'Цөөхөн хүнтэй, том зорилготой эхэлсэн бид олон салбарын итгэлт дижитал түнш боллоо.' },
        { icon: '💡', label: '6-р сар · анхны Ideathon',
          title: 'Санаа бүхэн эхлэл болдог',
          text: 'Албан тушаал, багаас үл хамааран хүн бүр санаагаа хэлж, хамтдаа шийдэл бүтээв.' },
        { big: '24', label: 'төсөл · 11 салбар',
          title: 'Салбар дамнасан нөлөө',
          text: '11 салбарт 24 төсөл хэрэгжүүлж, технологиор бизнест бодит үнэ цэн бүтээлээ.' }
      ],
      metrics: [
        { value: '5', label: 'жил' },
        { value: '11', label: 'салбар' },
        { value: '24', label: 'төсөл' }
      ],
      closing: 'Нэг баг. Олон салбар. Бодит үр нөлөө.',
      stat: { value: '24', label: 'төсөл · 11 салбар' }
    },

    /* ── 7th company: content pending ──────────────────────────────────────
       While `highlights` is empty the show displays a "Тун удахгүй" title card
       and a teaser scene. To go live: fill headline, highlights (1–4 items),
       metrics (1–3), closing and stat — scenes, finale, progress segment and
       scoreboard tile appear automatically. No code changes needed. */
    {
      id: 'mcst',
      theme: '',                  // empty → lineup shows "Нууц зочин" until highlights are added
      cue: '',                    // optional; falls back to ui.cueLast
      name: 'MCS Technologies',
      accent: '#EC4D86', // logo magenta #960C4B / blue #143F90 are too dark for the stage; this is a lifted tint
      logo: '/recap/wrapped/mcst.svg',
      headline: '',
      highlights: [],
      metrics: [],
      closing: '',
      stat: null
    }
  ]
};
