import { useRef, useState } from "react";
import type { Entry } from "../data/types";
import { ExtentMap } from "./IranMap";

/**
 * نقشهٔ تاریخی گسترهٔ قلمرو حکومت‌ها — ترسیم دستی (SVG)، به سبک نقشه‌های
 * تاریخی چندمرحله‌ای (گسترهٔ نهایی + قلمرو آغاز دوره)، با نام شهرهای کلیدی.
 * داده‌ها روی شبکهٔ lon/lat و فرافکنی سادهٔ استوانه‌ای نگاشته می‌شوند.
 */

const LON0 = -13;
const LON1 = 74;
const LAT0 = 20;
const LAT1 = 52;
const W = 1000;
const H = 400;

const X = (lon: number) => ((lon - LON0) / (LON1 - LON0)) * W;
const Y = (lat: number) => ((LAT1 - lat) / (LAT1 - LAT0)) * H;

type Pt = [number, number];
const path = (pts: Pt[]) =>
  pts
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`,
    )
    .join(" ") + " Z";

// دریای مدیترانه (با آدریاتیک و اژه)
const MEDITERRANEAN: Pt[] = [
  [-5.5, 36.0],
  [-2.0, 36.7],
  [0.0, 39.0],
  [3.2, 42.3],
  [5.4, 43.3],
  [7.5, 43.7],
  [10.3, 44.0],
  [12.3, 45.4],
  [13.6, 45.4],
  [16.0, 44.2],
  [18.5, 42.6],
  [19.4, 39.8],
  [21.0, 38.3],
  [21.7, 37.0],
  [23.0, 36.4],
  [23.7, 37.8],
  [24.0, 38.8],
  [23.2, 40.0],
  [22.9, 40.6],
  [24.3, 40.9],
  [26.4, 40.4],
  [26.8, 40.0],
  [27.0, 38.9],
  [26.5, 38.4],
  [27.4, 36.9],
  [29.0, 36.7],
  [30.7, 36.8],
  [33.0, 36.2],
  [34.6, 36.7],
  [35.9, 36.6],
  [36.2, 36.0],
  [35.7, 34.5],
  [35.5, 33.9],
  [35.0, 32.8],
  [34.3, 31.4],
  [33.0, 31.2],
  [31.5, 31.3],
  [29.9, 31.2],
  [28.5, 31.0],
  [26.0, 31.8],
  [24.0, 32.3],
  [22.0, 32.9],
  [20.0, 32.2],
  [17.5, 32.8],
  [15.0, 32.4],
  [12.5, 33.5],
  [11.0, 33.9],
  [10.2, 37.2],
  [8.0, 36.9],
  [6.5, 37.0],
  [3.0, 36.8],
  [1.0, 36.5],
  [-0.5, 35.7],
  [-2.2, 35.1],
  [-4.0, 35.6],
  [-5.4, 35.9],
];
// دریای سیاه
const BLACK_SEA: Pt[] = [
  [28.0, 41.5],
  [29.0, 41.2],
  [31.0, 42.0],
  [33.0, 42.2],
  [35.2, 42.0],
  [37.0, 41.8],
  [39.7, 41.0],
  [41.6, 41.7],
  [41.0, 43.0],
  [39.7, 43.6],
  [38.5, 44.8],
  [37.5, 46.8],
  [35.0, 47.0],
  [33.0, 46.8],
  [31.5, 46.5],
  [30.0, 46.2],
  [29.0, 45.3],
  [28.3, 44.0],
  [28.0, 42.5],
];
// دریای خزر
const CASPIAN: Pt[] = [
  [49.9, 40.4],
  [48.9, 42.0],
  [48.3, 43.5],
  [49.0, 45.5],
  [50.5, 46.8],
  [52.5, 47.0],
  [54.0, 46.0],
  [54.2, 44.0],
  [53.6, 42.5],
  [52.9, 40.0],
  [54.0, 37.8],
  [53.0, 37.2],
  [51.0, 37.3],
  [49.5, 38.0],
  [48.9, 38.5],
];
// خلیج فارس و دریای عمان
const GULF: Pt[] = [
  [48.0, 30.2],
  [48.5, 28.6],
  [50.5, 26.4],
  [51.3, 25.2],
  [52.5, 24.6],
  [54.5, 24.3],
  [55.3, 25.2],
  [56.3, 26.2],
  [56.0, 26.8],
  [54.9, 26.6],
  [53.0, 26.8],
  [51.5, 27.8],
  [50.8, 29.0],
  [49.5, 30.0],
];
// دریای عرب (شمالی)
const ARABIAN: Pt[] = [
  [59.8, 22.5],
  [58.4, 23.6],
  [59.5, 20.0],
  [44.0, 20.0],
];
// دریای سرخ
const RED_SEA: Pt[] = [
  [34.8, 29.7],
  [35.5, 28.0],
  [37.5, 24.5],
  [39.2, 21.5],
  [40.8, 20.0],
  [38.7, 20.0],
  [37.2, 20.8],
  [36.0, 23.0],
  [34.5, 25.5],
  [33.8, 27.2],
  [34.2, 28.3],
];
// ایتالیا و سیسیل (خشکی روی دریا)
const ITALY: Pt[] = [
  [8.5, 52.0],
  [17.0, 52.0],
  [16.0, 47.0],
  [13.6, 45.4],
  [14.5, 44.2],
  [13.5, 43.6],
  [15.0, 42.3],
  [18.3, 40.2],
  [16.8, 39.7],
  [15.9, 38.9],
  [15.6, 39.8],
  [14.8, 40.6],
  [14.2, 41.0],
  [12.2, 41.3],
  [11.0, 42.4],
  [10.3, 43.8],
  [9.5, 46.0],
];
const SICILY: Pt[] = [
  [12.4, 37.9],
  [13.8, 38.1],
  [15.1, 37.6],
  [14.8, 36.9],
  [13.2, 36.7],
];

// گسترهٔ نهایی شاهنشاهی (اوج، حدود ۴۸۰ پ.م)
const OUTER: Pt[] = [
  [29.5, 45.3],
  [27.0, 45.8],
  [23.0, 44.8],
  [20.0, 44.2],
  [19.0, 43.2],
  [21.5, 41.5],
  [22.9, 40.6],
  [23.3, 39.9],
  [24.8, 39.4],
  [26.5, 38.6],
  [27.4, 36.9],
  [29.5, 36.7],
  [30.7, 36.8],
  [33.0, 36.2],
  [34.6, 36.7],
  [36.2, 36.6],
  [35.5, 33.9],
  [34.3, 31.4],
  [29.9, 31.2],
  [25.0, 31.8],
  [21.8, 32.6],
  [24.0, 28.0],
  [29.0, 24.5],
  [32.9, 24.0],
  [34.5, 28.5],
  [38.0, 33.5],
  [42.0, 33.0],
  [45.0, 32.0],
  [48.5, 30.3],
  [51.0, 29.5],
  [54.0, 26.8],
  [56.5, 26.9],
  [60.6, 25.3],
  [64.0, 25.1],
  [68.2, 24.2],
  [70.0, 26.5],
  [70.5, 30.0],
  [69.5, 33.0],
  [68.0, 35.0],
  [70.0, 37.5],
  [69.6, 40.0],
  [66.0, 40.8],
  [63.0, 40.3],
  [61.0, 38.8],
  [57.5, 37.8],
  [54.0, 38.0],
  [51.0, 37.6],
  [48.9, 38.5],
  [49.9, 40.4],
  [48.3, 42.2],
  [44.0, 43.2],
  [41.5, 42.8],
  [41.6, 41.7],
  [39.7, 41.0],
  [35.2, 42.0],
  [32.0, 42.2],
  [29.0, 41.2],
  [28.3, 42.5],
  [29.0, 44.0],
];
// قلمرو در جلوس داریوش یکم (۵۲۲ پ.م)
const INNER: Pt[] = [
  [26.5, 38.6],
  [27.4, 36.9],
  [29.5, 36.7],
  [30.7, 36.8],
  [33.0, 36.2],
  [34.6, 36.7],
  [36.2, 36.6],
  [35.5, 33.9],
  [34.3, 31.4],
  [29.9, 31.2],
  [25.0, 31.8],
  [25.0, 26.0],
  [29.0, 24.5],
  [32.9, 24.0],
  [34.5, 28.5],
  [38.0, 33.5],
  [42.0, 33.0],
  [45.0, 32.0],
  [48.5, 30.3],
  [51.0, 29.5],
  [54.0, 26.8],
  [56.5, 26.9],
  [60.6, 25.3],
  [64.0, 25.1],
  [68.2, 24.2],
  [68.5, 28.0],
  [67.5, 32.0],
  [68.0, 35.0],
  [66.0, 37.5],
  [63.0, 37.0],
  [60.0, 36.5],
  [57.5, 37.8],
  [54.0, 38.0],
  [51.0, 37.6],
  [48.9, 38.5],
  [47.0, 40.0],
  [45.0, 41.5],
  [43.0, 42.0],
  [41.6, 41.7],
  [39.7, 41.0],
  [35.2, 42.0],
  [32.0, 42.2],
  [29.0, 41.2],
  [27.0, 40.0],
];

const CITIES: {
  lon: number;
  lat: number;
  fa: string;
  dx?: number;
  dy?: number;
  anchor?: string;
}[] = [
  { lon: 28.0, lat: 38.5, fa: "سارد", dx: -10, dy: -8, anchor: "end" },
  { lon: 31.2, lat: 29.9, fa: "ممفیس", dx: 0, dy: 18 },
  { lon: 44.4, lat: 32.5, fa: "بابل", dx: -10, dy: -8, anchor: "end" },
  { lon: 48.3, lat: 32.2, fa: "شوش", dx: 8, dy: 16 },
  { lon: 48.5, lat: 34.8, fa: "هگمتانه", dx: 10, dy: -6 },
  { lon: 52.9, lat: 29.9, fa: "پارسه", dx: 8, dy: -8 },
  { lon: 66.9, lat: 36.8, fa: "بلخ", dx: 10, dy: -6 },
  { lon: 69.6, lat: 40.3, fa: "اسکندریهٔ اسخاته", dx: 10, dy: -8 },
  { lon: 69.0, lat: 28.5, fa: "درهٔ سند", dx: 12, dy: 4 },
];

const SEAS: { lon: number; lat: number; fa: string }[] = [
  { lon: 17.0, lat: 35.0, fa: "دریای مدیترانه" },
  { lon: 34.0, lat: 44.3, fa: "دریای سیاه" },
  { lon: 51.0, lat: 42.3, fa: "دریای خزر" },
  { lon: 52.0, lat: 26.6, fa: "خلیج فارس" },
  { lon: 38.5, lat: 24.8, fa: "دریای سرخ" },
];

type Capital = {
  lon: number;
  lat: number;
  fa: string;
  dx?: number;
  dy?: number;
  anchor?: string;
  title: string;
  why: string;
  about: string;
};

const CAPITALS: Capital[] = [
  {
    lon: 53.55,
    lat: 30.2,
    fa: "پاسارگاد",
    dx: 10,
    dy: -10,
    title: "پاسارگاد — نخستین پایتخت هخامنشی",
    why: "کوروش بزرگ پس از یکپارچه‌کردن فلات ایران و فتح بابل، پاسارگاد را به‌عنوان پایتخت و باغ سلطنتیِ خویش ساخت؛ نخستین پایتخت شاهنشاهی از همین‌جا آغاز شد.",
    about: "امروز در دشت مرغاب فارس: آرامگاه شش‌پلّهٔ کوروش، کاخ S و باغ و دروازهٔ R؛ بازسازی‌های «آن‌روز» آن در گالری همین صفحه است.",
  },
  {
    lon: 52.9,
    lat: 29.9,
    fa: "پارَسه (تخت‌جمشید)",
    dx: 10,
    dy: 18,
    title: "پارَسه — پایتخت تشریفاتی و مراسم‌ها",
    why: "داریوش یکم ساخت سکوی تخت‌جمشید را حدود ۵۱۸ پ.م در دشت مرودشت آغاز کرد؛ این شهر بیش از پایتخت اداری، صحنهٔ آیین نوروز و دریافت پیشکش ۲۳ هیئت سرزمین‌ها بود.",
    about: "تراس سنگی زیر کوه رحمت با آپادانا، دروازهٔ ملل و تالار صد ستون؛ در ۳۳۰ پ.م به‌دست اسکندر آتش گرفت و رنگ و چوب و فلزش رفت، سنگ‌هایش ماند.",
  },
  {
    lon: 48.3,
    lat: 32.2,
    fa: "شوش",
    dx: 10,
    dy: 20,
    title: "شوش — پایتخت اداری و زمستانی",
    why: "شوشِ خوزستان به‌علت نزدیکی به خلیج فارس و راه‌های تجاری، اقامتگاه زمستانی و مرکز اداری امپراتوری بود؛ داریوش کاخ بزرگ و کاشی‌های لعابی کماندارانش را آنجا ساخت.",
    about: "لوور امروز فریز کمانداران (جاویدانان) شوش را نگه می‌دارد؛ الواح اداری تخت‌جمشید هم شبکهٔ شوش تا پارسه را نشان می‌دهند.",
  },
  {
    lon: 44.4,
    lat: 32.5,
    fa: "بابل",
    dx: -10,
    dy: -10,
    anchor: "end",
    title: "بابل — پایتخت اقتصادی جنوب امپراتوری",
    why: "کوروش در ۵۳۹ پ.م بابل را بی‌جنگ گرفت و «شاه بابل» شد؛ این شهر ثروتمندترین مرکز بازرگانی میان‌رودان و محل اقامت فصلی شاه در جنوب بود.",
    about: "بابل با باغ‌های معلق و دروازهٔ ایشتارِ کاشی‌کاری‌شده شهرت داشت؛ امروز ویرانه‌هایش در نزدیکی حِلّهٔ عراق است.",
  },
  {
    lon: 48.5,
    lat: 34.8,
    fa: "هگمتانه",
    dx: 12,
    dy: -6,
    title: "هگمتانه — پایتخت تابستانی در دامنهٔ الوند",
    why: "هگمتانه (همدان امروزی)، پایتخت پیشین مادها، ییلاق دربار هخامنشی بود؛ شاه در گرمای جنوب‌غرب به ارتفاعات خنک الوند پناه می‌برد و راه شاهی از آنجا می‌گذشت.",
    about: "از پایتخت مادی و هخامنشی آن جز نام و شواهد پراکنده چیز زیادی نمانده؛ همدان امروز روی همان جایگاه ایستاده است.",
  },
  {
    lon: 28.0,
    lat: 38.5,
    fa: "سارد",
    dx: -10,
    dy: -8,
    anchor: "end",
    title: "سارد — دروازهٔ غربی و پایان راه شاهی",
    why: "سارد پایتخت لیدیه بود و پس از فتح کوروش (۵۴۶ پ.م) مرکز ساتراپی آناتولی غربی شد؛ راه شاهی ۲٬۷۰۰ کیلومتری از شوش به همین‌جا می‌رسید و نخستین سکه‌ها این‌جا زده شدند.",
    about: "ویرانه‌های سارد در ترکیهٔ امروز، از جمله ورزشگاه و حمام‌های رومیِ روی لایه‌های لیدیایی-هخامنشی، کنار آن است.",
  },
  {
    lon: 31.2,
    lat: 29.9,
    fa: "ممفیس",
    dx: 0,
    dy: 20,
    title: "ممفیس — پایتخت مصر هخامنشی",
    why: "پس از فتح مصر به‌دست کمبوجیه در ۵۲۵ پ.م، ممفیس مرکز ساتراپی مصر و اقامتگاه شاه-فرعون هخامنشی شد تا بر نیلِ پرثروت فرمان براند.",
    about: "ممفیسِ باستانی با معابد و هرم‌های سقّاره در جنوب قاهرهٔ امروز کنار نیل قرار دارد.",
  },
];

const NEIGHBORS: { lon: number; lat: number; fa: string }[] = [
  { lon: 22.5, lat: 41.0, fa: "یونان و مقدونیه" },
  { lon: 59.0, lat: 47.0, fa: "سکاها" },
  { lon: 43.0, lat: 22.5, fa: "عرب‌ها" },
  { lon: 71.0, lat: 24.0, fa: "هندوستان" },
];

/** مرز ایران امروز — خط‌چین آبی، جدا و متفاوت از مرز تاریخی قلمرو */
const MODERN_IRAN: Pt[] = [
  [44.0, 39.8],
  [45.2, 38.7],
  [46.2, 37.7],
  [47.4, 36.8],
  [48.0, 34.9],
  [48.4, 32.9],
  [48.8, 30.6],
  [49.1, 29.9],
  [50.8, 28.9],
  [52.2, 27.9],
  [53.6, 26.9],
  [54.6, 26.4],
  [56.6, 26.9],
  [57.6, 25.7],
  [59.6, 25.2],
  [61.7, 25.2],
  [62.1, 26.6],
  [63.2, 28.6],
  [64.2, 29.9],
  [66.2, 29.6],
  [68.1, 29.4],
  [66.6, 31.1],
  [63.6, 32.6],
  [62.1, 34.1],
  [61.1, 35.1],
  [60.6, 36.4],
  [58.6, 37.9],
  [56.6, 38.1],
  [54.1, 38.1],
  [52.1, 38.6],
  [51.0, 38.1],
  [50.0, 37.4],
  [48.9, 38.5],
  [47.6, 38.9],
  [46.4, 39.3],
  [45.0, 39.6],
];

export function DynastyExtentMap({
  entry,
  regions,
  areaLabel,
  note,
}: {
  entry?: Entry;
  regions: string[];
  areaLabel?: string;
  note?: string;
}) {
  const [sel, setSel] = useState(1);
  const [view, setView] = useState({ k: 1, x: 0, y: 0 });
  const drag = useRef<{ sx: number; sy: number; vx: number; vy: number; id: number } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const applyZoom = (factor: number, cx = W / 2, cy = H / 2) => {
    setView((v) => {
      const k = Math.min(4, Math.max(1, v.k * factor));
      const r = k / v.k;
      return { k, x: cx - (cx - v.x) * r, y: cy - (cy - v.y) * r };
    });
  };

  if (entry?.id !== "achaemenid") {
    return <ExtentMap regions={regions} areaLabel={areaLabel} note={note} />;
  }

  const landFill = "rgba(214,178,110,0.2)";
  const landStroke = "rgba(214,178,110,0.4)";
  const seaFill = "rgba(96,150,180,0.3)";
  const cap = CAPITALS[sel];

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    drag.current = { sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const rect = svgRef.current?.getBoundingClientRect();
    const scale = rect ? W / rect.width : 1;
    setView({ k: view.k, x: d.vx + (e.clientX - d.sx) * scale, y: d.vy + (e.clientY - d.sy) * scale });
  };
  const endDrag = () => {
    drag.current = null;
  };
  const onWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    if (e.ctrlKey) applyZoom(e.deltaY < 0 ? 1.18 : 0.85);
  };

  return (
    <div className="rm-wrap rm-glass">
      <div className="rm-stage">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="rm-svg"
          role="img"
          aria-label="نقشهٔ گسترهٔ شاهنشاهی هخامنشی با زوم و پایتخت‌های قابل‌کلیک"
          style={{ width: "100%", height: "auto", display: "block", touchAction: "none" }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onWheel={onWheel}
          onDoubleClick={() => applyZoom(1.4)}
        >
          <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
            <rect x={0} y={0} width={W} height={H} fill={landFill} stroke={landStroke} strokeWidth="1.5" />
            {[MEDITERRANEAN, BLACK_SEA, CASPIAN, GULF, ARABIAN, RED_SEA].map((s, i) => (
              <path key={i} d={path(s)} fill={seaFill} stroke={landStroke} strokeWidth="1" />
            ))}
            <path d={path(ITALY)} fill={landFill} stroke={landStroke} strokeWidth="1" />
            <path d={path(SICILY)} fill={landFill} stroke={landStroke} strokeWidth="1" />
            <path
              d={path(OUTER)}
              fill="rgba(217,164,65,0.36)"
              stroke="#d9a441"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d={path(INNER)}
              fill="rgba(200,84,50,0.45)"
              stroke="#e07850"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* مرز ایران امروز — خط‌چین آبیِ متمایز */}
            <path
              d={path(MODERN_IRAN)}
              fill="rgba(56,189,248,0.10)"
              stroke="#38bdf8"
              strokeWidth="2"
              strokeDasharray="8 5"
              strokeLinejoin="round"
            />
            <text
              x={X(54.5)}
              y={Y(32.6)}
              textAnchor="middle"
              fill="#7dd3fc"
              fontSize="17"
              fontWeight="700"
              style={{ paintOrder: "stroke" }}
              stroke="rgba(3,16,32,0.9)"
              strokeWidth="3.5"
            >
              مرز ایران امروز
            </text>
            <text
              x={X(40)}
              y={Y(37.5)}
              textAnchor="middle"
              fill="#f3d9a0"
              fontSize="21"
              fontWeight="700"
              style={{ paintOrder: "stroke" }}
              stroke="rgba(20,12,2,0.85)"
              strokeWidth="4"
            >
              شاهنشاهی هخامنشی
            </text>
            {NEIGHBORS.map((n) => (
              <text
                key={n.fa}
                x={X(n.lon)}
                y={Y(n.lat)}
                textAnchor="middle"
                fill="rgba(235,226,200,0.78)"
                fontSize="16"
                fontStyle="italic"
                style={{ paintOrder: "stroke" }}
                stroke="rgba(3,16,32,0.8)"
                strokeWidth="3"
              >
                همسایه: {n.fa}
              </text>
            ))}
            {CITIES.filter((c) => !CAPITALS.some((k) => k.fa === c.fa)).map((c) => (
              <g key={c.fa}>
                <circle
                  cx={X(c.lon)}
                  cy={Y(c.lat)}
                  r="4"
                  fill="rgba(243,217,160,0.85)"
                  stroke="#7a5c1e"
                  strokeWidth="1"
                />
                <text
                  x={X(c.lon) + (c.dx ?? 8)}
                  y={Y(c.lat) + (c.dy ?? -6)}
                  textAnchor={(c.anchor ?? "start") as "start" | "middle" | "end"}
                  fill="#eadfc6"
                  fontSize="19"
                  fontWeight="600"
                  style={{ paintOrder: "stroke" }}
                  stroke="rgba(3,16,32,0.8)"
                  strokeWidth="3"
                >
                  {c.fa}
                </text>
              </g>
            ))}
            {CAPITALS.map((c, i) => (
              <g key={c.fa} onClick={() => setSel(i)} style={{ cursor: "pointer" }}>
                {sel === i && (
                  <circle cx={X(c.lon)} cy={Y(c.lat)} r="10" fill="none" stroke="#f4dfab" strokeWidth="1.6" className="rm-pulse" />
                )}
                <circle
                  cx={X(c.lon)}
                  cy={Y(c.lat)}
                  r={sel === i ? 7.5 : 5.5}
                  fill={sel === i ? "#f4dfab" : "#e9c46a"}
                  stroke={sel === i ? "#fff7dd" : "#7a5c1e"}
                  strokeWidth={sel === i ? 2 : 1.2}
                />
                <text
                  x={X(c.lon) + (c.dx ?? 8)}
                  y={Y(c.lat) + (c.dy ?? -6)}
                  textAnchor={(c.anchor ?? "start") as "start" | "middle" | "end"}
                  fill={sel === i ? "#ffe9b0" : "#eadfc6"}
                  fontSize="20"
                  fontWeight="700"
                  style={{ paintOrder: "stroke" }}
                  stroke="rgba(3,16,32,0.85)"
                  strokeWidth="3.5"
                >
                  {c.fa}
                </text>
              </g>
            ))}
            {SEAS.map((s) => (
              <text
                key={s.fa}
                x={X(s.lon)}
                y={Y(s.lat)}
                textAnchor="middle"
                fill="rgba(170,210,230,0.85)"
                fontSize="21"
                fontStyle="italic"
              >
                {s.fa}
              </text>
            ))}
          </g>
        </svg>
        <div className="rm-controls">
          <button type="button" aria-label="بزرگ‌نمایی نقشه" onClick={() => applyZoom(1.35)}>+</button>
          <button type="button" aria-label="کوچک‌نمایی نقشه" onClick={() => applyZoom(1 / 1.35)}>−</button>
          <button type="button" aria-label="بازنشانی نمای نقشه" onClick={() => setView({ k: 1, x: 0, y: 0 })}>⟲</button>
        </div>
      </div>

      <p className="rm-hint">
        زوم با دکمه‌های بالا، دوبارکلیک یا Ctrl+چرخ موس — برای جابه‌جایی نقشه را بکشید — روی هر نقطهٔ طلایی کلیک کنید تا بدانید چرا آن شهر پایتخت بود.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 18px", marginTop: 8, fontSize: 13 }}>
        <span>
          <span style={{ display: "inline-block", width: 14, height: 14, background: "rgba(217,164,65,0.55)", border: "1px solid #d9a441", verticalAlign: "text-bottom", marginLeft: 6 }} />
          اوج گستره (حدود ۴۸۰ پ.م، روزگار خشایارشا{areaLabel ? ` — ${areaLabel}` : ""})
        </span>
        <span>
          <span style={{ display: "inline-block", width: 14, height: 14, background: "rgba(200,84,50,0.6)", border: "1px solid #e07850", verticalAlign: "text-bottom", marginLeft: 6 }} />
          قلمرو هنگام جلوس داریوش یکم (۵۲۲ پ.م)
        </span>
        <span>
          <span className="rm-legend-modern" />
          مرز ایران امروز
        </span>
      </div>

      <div className="rm-cap-chips" aria-label="فهرست پایتخت‌ها">
        {CAPITALS.map((c, i) => (
          <button key={c.fa} type="button" className={sel === i ? "is-active" : ""} onClick={() => setSel(i)}>
            {c.fa}
          </button>
        ))}
      </div>

      <div className="rm-cap-panel" key={cap.fa}>
        <strong>{cap.title}</strong>
        <p>
          <b>چرا پایتخت بود؟</b> {cap.why}
        </p>
        <p>{cap.about}</p>
      </div>

      <p className="rm-foot">{note}</p>
    </div>
  );
}
