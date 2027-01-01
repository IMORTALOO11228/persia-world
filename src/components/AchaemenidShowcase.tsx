import { useState } from "react";

type ZoomHandler = (payload: {
  src: string;
  alt: string;
  caption?: string;
}) => void;

const CAP = "./images/dynasties/griffin-capital.webp";

const RULERS = [
  {
    id: "cyrus",
    name: "کوروش بزرگ",
    years: "۵۵۹ تا ۵۳۰ پ.م",
    role: "بنیان‌گذار شاهنشاهی و سازندهٔ پاسارگاد",
    points: [
      "پاسارگاد را به‌عنوان نخستین پایتخت و باغ سلطنتیِ جهانی ساخت؛ آرامگاهش با شش پلّه هنوز سرپاست.",
      "در ۵۳۹ پ.م بابل را گرفت و سیاستی از مدارا با دین‌ها و مردم سرزمین‌های فتح‌شده پیش گرفت؛ استوانهٔ کوروش سند این روش است.",
      "قلمرو را از فلات ایران تا آناتولی و میان‌رودان گسترش داد و الگوی کاخ ستون‌دار پاسارگاد را پایه گذاشت.",
    ],
  },
  {
    id: "darius",
    name: "داریوش یکم",
    years: "۵۲۲ تا ۴۸۶ پ.م",
    role: "سازمان‌دهندهٔ ساتراپی‌ها و سازندهٔ تخت‌جمشید",
    points: [
      "نظام ساتراپی‌ها، مالیات و راه شاهی را سامان داد و امپراتوری را از هند تا تراکیه رساند.",
      "ساخت تخت‌جمشید (پارسه) را حدود ۵۱۸ پ.م آغاز کرد؛ آپادانا با ۷۲ ستون و نقش ۲۳ هیئت در روزگار او طرح شد.",
      "کتیبهٔ سه‌زبانهٔ بیستون و الواح بنیادِ طلا و نقرهٔ آپادانا، سندهای ماندگار فرمانروایی اویند.",
    ],
  },
  {
    id: "xerxes",
    name: "خشایارشا",
    years: "۴۸۶ تا ۴۶۵ پ.م",
    role: "گسترش کاخ‌های تخت‌جمشید و لشکرکشی به یونان",
    points: [
      "دروازهٔ ملل را در ورودی تخت‌جمشید ساخت؛ تالار صد ستون هم در روزگار او آغاز شد.",
      "آپادانا و نقش‌برجسته‌های پلکان‌هایش در زمان او تکمیل شدند؛ درهای ۱۵ متری با روکش طلا داشتند.",
      "لشکرکشی ۴۸۰ پ.م به یونان (ترموپیل و سالامیس) مرز غربی امپراتوری را آزمود و به عقب‌نشینی انجامید.",
    ],
  },
] as const;

const TIMELINE = [
  {
    year: "۵۵۰ پ.م",
    title: "کوروش، شاه پارس",
    text: "کوروش پس از شکست آستیاگِ ماد، قدرت‌های فلات ایران را یکپارچه کرد.",
  },
  {
    year: "۵۳۹ پ.م",
    title: "فتح بابل",
    text: "بابل بی‌جنگ گرفته شد و کوروش شاه بابل لقب گرفت؛ سیاست مدارای دینی آغاز شد.",
  },
  {
    year: "۵۳۰ پ.م",
    title: "مرگ کوروش",
    text: "کوروش در نبرد با ماساژت‌ها کشته شد و در آرامگاه شش‌پلّهٔ پاسارگاد به خاک رفت.",
  },
  {
    year: "۵۲۲ پ.م",
    title: "داریوش به تخت نشست",
    text: "داریوش پس از آشوبِ پس از کمبوجیه، نظم ساتراپی‌ها و مالیات را برقرار کرد.",
  },
  {
    year: "۵۱۸ پ.م",
    title: "بنیاد تخت‌جمشید",
    text: "داریوش ساخت سکوی تخت‌جمشید زیر کوه رحمت در دشت مرودشت را آغاز کرد.",
  },
  {
    year: "۴۹۰ پ.م",
    title: "نبرد ماراتن",
    text: "لشکرکشی تنبیهی داریوش به یونان در ماراتن شکست خورد و طرح حملهٔ بزرگ‌تر به پسرش رسید.",
  },
  {
    year: "۴۸۰ پ.م",
    title: "لشکرکشی خشایارشا",
    text: "خشایارشا از هلسپونت گذشت؛ در ترموپیل پیروز و در سالامیس ناکام ماند و به آسیا برگشت.",
  },
  {
    year: "۴۶۵ پ.م",
    title: "مرگ خشایارشا",
    text: "با کشته‌شدن خشایارشا، دوره‌ای از جانشینانِ ضعیف‌تر و شورش‌های پیرامونی آغاز شد.",
  },
  {
    year: "۳۳۰ پ.م",
    title: "سقوط تخت‌جمشید",
    text: "اسکندر مقدونی پس از نبردهای گوگمل و دروازهٔ پارس، تخت‌جمشید را گرفت و آتش زد؛ سقف‌های سدر و خشت‌ها سوختند و فقط سنگ‌ها ماندند.",
  },
] as const;

const ARCH = [
  {
    src: "./images/dynasties/persepolis-then-2-apadana.jpg",
    title: "آپادانا — تخت‌جمشید، آن‌روز",
    note: "نقش‌های پلکان با رنگ معدنی روی پس‌زمینهٔ سنگ روشن؛ در طلایی ۱۵ متری، سرستون دوگاو با موی سیاه و زبان سرخ، نوار کاشی رزت و نخل. تخت‌جمشید خشک و خاکستری نبود.",
    badge: "رنگ اصلی",
  },
  {
    src: "./images/dynasties/persepolis-then-1-gate-of-nations.jpg",
    title: "دروازهٔ ملل — تخت‌جمشید، آن‌روز",
    note: "دو گاوِ گاوسرِ غربی با بند طلایی شاخ و ردّ رنگ آبی روی پیشانی؛ داخل تالار، کاشی‌های سبز و آبی و نارنجیِ رزت و نخل روی دیوار خشتی.",
    badge: "رنگ اصلی",
  },
  {
    src: "./images/dynasties/pasargadae-then-3-gate.jpg",
    title: "دروازهٔ R — پاسارگاد، آن‌روز",
    note: "گاوهای بالدارِ گاوسر در درگاه اصلی، ستون‌های سنگی روی پایهٔ سیاه، خشت خام در بالادست؛ انسان بالدار روی چارچوبِ درِ کوچک کناری است.",
    badge: "سنگ و خشت",
  },
  {
    src: "./images/dynasties/pasargadae-then-2-garden.jpg",
    title: "کاخ S و باغ سلطنتی — پاسارگاد، آن‌روز",
    note: "نهرهای سنگ آهکی با حوضچه‌های مربع هر ۱۳–۱۴ متر در باغ پرآب؛ گچ دیوار با نوار هندسیِ رنگیِ کم‌رنگ، همان‌طور که روی قطعه‌های واقعی پیدا شده.",
    badge: "باغ زنده",
  },
  {
    src: "./images/dynasties/pasargadae-now-2-talltakht.jpg",
    title: "تخت‌تخت (تاجِ سلیمان) — پاسارگاد، امروز",
    note: "تراس ناتمام سنگی و برج دیده‌بانی بر فراز دشت مرغاب؛ نمونه‌ای از بناهای واقعی پاسارگاد در وضعیت امروز.",
    badge: "امروز",
  },
] as const;

export function AchaemenidShowcase({ onZoom }: { onZoom?: ZoomHandler }) {
  const [ruler, setRuler] = useState(0);
  const [event, setEvent] = useState(4);
  const [compare, setCompare] = useState(55);

  const open = (src: string, alt: string, caption?: string) => {
    onZoom?.({ src, alt, caption });
  };

  return (
    <div className="ach-showcase" dir="rtl">
      {/* سربرگ طلایی با سرستون شیردال */}
      <div className="ach-hero">
        <img
          className="ach-hero-cap"
          src={CAP}
          alt="سرستون دو شیردال تخت‌جمشید — پروتوم هخامنشی"
        />
        <div className="ach-hero-mid">
          <div className="ach-hero-kicker">✦ تاریخچه و شرح دوره ✦</div>
          <h3 className="ach-hero-title">شاهنشاهی هخامنشی</h3>
          <p className="ach-hero-sub">نخستین امپراتوری جهانی ایران — از پاسارگاد تا تخت‌جمشید</p>
          <div className="ach-chips">
            <span>۵۵۰ تا ۳۳۰ پ.م</span>
            <span>اوج گستره: سند تا تراکیه، هند تا مصر</span>
            <span>۲۳ هیئت در نقش‌های آپادانا</span>
            <span>پایتخت‌ها: پاسارگاد، شوش، تخت‌جمشید، بابل، هگمتانه</span>
          </div>
        </div>
      </div>

      {/* فرمانروایان */}
      <div className="glass ach-panel">
        <div className="detail-subhead">
          <span className="box-kicker">فرمانروایان و چهره‌های برجسته</span>
          <h3>سه شاهِ بنیادین</h3>
        </div>
        <div className="ach-tabs" role="tablist" aria-label="فرمانروایان هخامنشی">
          {RULERS.map((r, i) => (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={ruler === i}
              className={ruler === i ? "is-active" : ""}
              onClick={() => setRuler(i)}
            >
              <strong>{r.name}</strong>
              <small>{r.years}</small>
            </button>
          ))}
        </div>
        <div className="ach-ruler-body" key={RULERS[ruler].id}>
          <h4>
            {RULERS[ruler].name} <span>({RULERS[ruler].years})</span>
          </h4>
          <p className="ach-ruler-role">{RULERS[ruler].role}</p>
          <ul>
            {RULERS[ruler].points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* خط زمان */}
      <div className="glass ach-panel">
        <div className="detail-subhead">
          <span className="box-kicker">خط زمان</span>
          <h3>از کوروش تا سقوط تخت‌جمشید</h3>
        </div>
        <div className="ach-timeline" aria-label="خط زمان هخامنشی">
          {TIMELINE.map((t, i) => (
            <button
              key={t.year}
              type="button"
              className={event === i ? "is-active" : ""}
              onClick={() => setEvent(i)}
              aria-pressed={event === i}
            >
              <b>{t.year}</b>
              <span>{t.title}</span>
            </button>
          ))}
        </div>
        <div className="ach-event" key={TIMELINE[event].year}>
          <strong>
            {TIMELINE[event].year} — {TIMELINE[event].title}
          </strong>
          <p>{TIMELINE[event].text}</p>
        </div>
      </div>

      {/* مقایسه آن زمان / امروز: آرامگاه کورش */}
      <div className="glass ach-panel">
        <div className="detail-subhead">
          <span className="box-kicker">مقایسهٔ زنده</span>
          <h3>آرامگاه کورش: آن‌روز و امروز</h3>
        </div>
        <p className="ach-hint">
          دستگیرهٔ طلایی را بکش؛ سمت چپ آن‌روزِ پاسارگاد و سمت راست امروزِ آن است.
        </p>
        <div className="ach-compare">
          <img
            src="./images/dynasties/pasargadae-now-1-tomb.jpg"
            alt="آرامگاه کورش در پاسارگاد امروز"
          />
          <img
            src="./images/dynasties/pasargadae-then-1-tomb.jpg"
            alt="بازسازی آرامگاه کورش در روزگار خودش"
            style={{ clipPath: `inset(0 ${100 - compare}% 0 0)` }}
          />
          <span className="ach-compare-tag is-then">آن زمان</span>
          <span className="ach-compare-tag is-now">امروز</span>
          <div
            className="ach-compare-line"
            style={{ insetInlineStart: `${compare}%` }}
          >
            <i />
          </div>
          <input
            type="range"
            min={4}
            max={96}
            value={compare}
            aria-label="مقایسه آن زمان و امروز"
            onChange={(e) => setCompare(Number(e.target.value))}
          />
        </div>
        <div className="ach-compare-actions">
          <button
            type="button"
            onClick={() =>
              open(
                "./images/dynasties/pasargadae-then-1-tomb.jpg",
                "آرامگاه کورش در روزگار خودش",
                "بازسازی بر پایهٔ شش پلّه، اتاقک شیروانی و باغ پیرامون آرامگاه",
              )
            }
          >
            بزرگ‌نماییِ آن زمان
          </button>
          <button
            type="button"
            onClick={() =>
              open(
                "./images/dynasties/pasargadae-now-1-tomb.jpg",
                "آرامگاه کورش امروز",
                "سنگ آهک فرسوده در دشت مرغاب؛ بنا همچنان سرپاست",
              )
            }
          >
            بزرگ‌نماییِ امروز
          </button>
        </div>
      </div>

      {/* معماری */}
      <div className="glass ach-panel">
        <div className="detail-subhead">
          <span className="box-kicker">معماری</span>
          <h3>بناها در روزگار خودشان</h3>
        </div>
        <div className="ach-arch-grid">
          {ARCH.map((a) => (
            <article className="ach-arch-card" key={a.title}>
              <button
                type="button"
                onClick={() => open(a.src, a.title, a.note)}
                aria-label={`بزرگ‌نمایی ${a.title}`}
              >
                <img src={a.src} alt={a.title} loading="lazy" />
                <span className="ach-badge">{a.badge}</span>
              </button>
              <h4>{a.title}</h4>
              <p>{a.note}</p>
            </article>
          ))}
        </div>
      </div>

      <p className="ach-sources">
        منابع معتبر این بخش: UNESCO Persepolis و UNESCO Pasargadae، Encyclopaedia
        Iranica، موزهٔ متروپولیتن، بریتیش میوزیوم، اسمیتسونین (Freer) و مؤسسهٔ
        شرق‌شناسی شیکاگو. پروندهٔ کامل تحقیق در مسیر
        <code> docs/RESEARCH-pasargadae-persepolis.md </code>
        روی میز کار است.
      </p>
    </div>
  );
}
