import { useState } from "react";
import { byKind } from "../data";
import { HOME_HALLS, type Entry, type HallMeta } from "../data/types";
import { go } from "../lib/route";
import { DynastyCompare } from "./DynastyCompare";
import { SparkCanvas } from "./SparkCanvas";
import { Dust, Reveal, Shamsa } from "./visual";

function ShowcaseCard({ hall }: { hall: HallMeta }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const pops = hall.pops ?? [
    hall.cover ?? "./images/hero-persepolis.webp",
    "./images/susa-archers.webp",
    "./images/aaa/pop-cyrus.webp",
  ];

  return (
    <div
      className="sc3d-wrap"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const y = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        setTilt({ rx: y * 6.5, ry: x * -7.5 });
      }}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      <SparkCanvas theme={hall.spark ?? "ember"} className="sc3d-sparks" />
      <button
        type="button"
        className={`sc3d-card glass tone-${hall.accent}`}
        style={{
          transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
        onClick={() => go(hall.path)}
      >
        <div className="sc3d-media">
          <img
            src={hall.cover ?? "./images/hero-persepolis.webp"}
            alt={hall.title}
            className="sc3d-main-img"
            referrerPolicy="no-referrer"
          />
          <div className="sc3d-sheen" aria-hidden="true" />
        </div>

        {/* 3 crisp floating pop-out plates bursting gently outside the media edge (zero overlap with title!) */}
        <div className="sc3d-pops" aria-hidden="true">
          <span className="sc3d-pop p1">
            <img src={pops[0]} alt="" />
          </span>
          <span className="sc3d-pop p2">
            <img src={pops[1]} alt="" />
          </span>
          <span className="sc3d-pop p3">
            <img src={pops[2]} alt="" />
          </span>
        </div>

        <div className="sc3d-body">
          <span className="sc3d-en">
            {hall.symbol} · {hall.en}
          </span>
          <h3>{hall.title}</h3>
          <p className="sc3d-sub">{hall.subtitle}</p>
          <p className="sc3d-blurb">{hall.blurb}</p>
          <span className="sc3d-enter">ورود به تالار ←</span>
        </div>
      </button>
    </div>
  );
}

export function HomeView({ customCreatures: _customCreatures }: { customCreatures: Entry[] }) {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const dynasties = byKind("dynasty");
  const featuredIds = ["achaemenid", "sasanian", "seljuk", "safavid"];
  const featuredMaps = featuredIds
    .map((id) => dynasties.find((d) => d.id === id))
    .filter((d): d is Entry => Boolean(d?.dynasty?.map && d?.dynasty?.emblem));

  return (
    <>
      <section
        className="hero hero-upgraded"
        onMouseMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x =
            ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 18;
          const y =
            ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 12;
          setParallax({ x, y });
        }}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      >
        <Dust />
        <SparkCanvas theme="ember" className="hero-spark-canvas" />
        <div
          className="hero-shamsa-bg"
          aria-hidden="true"
          style={{
            transform: `translate3d(${parallax.x * -0.5}px, ${parallax.y * -0.5}px, 0)`,
          }}
        >
          <Shamsa className="spin-slower" />
        </div>
        <div
          className="colonnade"
          aria-hidden="true"
          style={{
            transform: `translate3d(${parallax.x * 0.4}px, ${parallax.y * 0.25}px, 0)`,
          }}
        >
          {Array.from({ length: 7 }).map((_, index) => (
            <span key={index} className="pillar" />
          ))}
        </div>

        <div className="hero-copy">
          <img
            className="home-griffin"
            src="./images/dynasties/griffin-capital.webp"
            alt="سرستون دو شیردال تخت‌جمشید — سردیس دائمی جهان پارس"
          />
          <div className="eyebrow-row">
            <span className="kicker">PERSIA WORLD · دانشنامهٔ ایران</span>
            <span className="tag-pill">سفری در دل تاریخ و طبیعت ایران</span>
          </div>
          <h1 className="display">جهانِ پارس</h1>
          <p className="hero-lead">
            از زیگورات چغازنبیل و شکوه تخت جمشید تا سیمرغ و دماوند، ردپای
            دایناسورهای زرند، نبرد حران، پلنگ زاگرس، حافظ و ایران امروز — سفری
            در دل تاریخ و طبیعت ایران‌زمین.
          </p>
          <p className="verse">
            بسی رنج بردم در این سال سی / عجم زنده کردم بدین پارسی
          </p>
          <div className="hg-chips">
            <span>دوره‌های تاریخی</span>
            <span>استان‌های ایران</span>
            <span>موزهٔ مجازی</span>
            <span>فرهنگ و رسوم</span>
          </div>
          <div className="hero-actions">
            <button
              type="button"
              className="gold-btn"
              onClick={() => go("timeline")}
            >
              ورود به خط زمان
            </button>
            <button
              type="button"
              className="teal-btn"
              onClick={() => go("leaders")}
            >
              پادشاهان و شهریاران
            </button>
            <button
              type="button"
              className="ghost-btn"
              onClick={() => go("story")}
            >
              روایت کامل (۱۲ فصل)
            </button>
            <button
              type="button"
              className="ghost-btn"
              onClick={() => go("quiz")}
            >
              بازی هوش تاریخ ✦
            </button>
          </div>
        </div>
        {/* Note: «پرش سریع» removed cleanly per user instruction */}
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>تالارهای جهان پارس</h2>
          <p>
            روی هر کارت کلیک کن تا وارد تالار اختصاصی آن شوی؛ با کلیک روی هر
            آیتم داخل تالار هم صفحهٔ کامل و کادربندی‌شدهٔ آن باز می‌شود.
          </p>
        </div>
        <div className="sc3d-grid">
          {HOME_HALLS.map((hall) => (
            <Reveal key={hall.kind}>
              <ShowcaseCard hall={hall} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>نگاهی به پرچم‌ها و نقشه‌های تاریخی</h2>
          <p>
            برخی از شاخص‌ترین درفش‌های بازسازی‌شده و نقشه‌های قلمرو در خط زمان
            ایران (کلیک برای ورود به برگهٔ کامل).
          </p>
        </div>
        <div className="spotlight-grid">
          {featuredMaps.map((entry) => (
            <button
              type="button"
              key={entry.id}
              className="glass spotlight-card"
              onClick={() => go(`timeline/${entry.id}`)}
            >
              <div className="spot-media">
                <img
                  src={entry.dynasty?.map}
                  alt={`نقشه ${entry.name}`}
                  referrerPolicy="no-referrer"
                />
                {entry.dynasty?.emblem && (
                  <img
                    className="spot-flag"
                    src={entry.dynasty.emblem}
                    alt={`پرچم ${entry.name}`}
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>
              <div className="spot-body">
                <strong>{entry.name}</strong>
                <span>
                  {entry.years} · {entry.dynasty?.peakExtent ?? ""}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>آزمایشگاه مقایسهٔ دو حکومت</h2>
          <p>
            دو سلسله یا دولت را کنار هم بگذار و از نظر گستره، پایتخت، نقاط قوت،
            ضعف و رفتار با مردم مقایسه کن.
          </p>
        </div>
        <DynastyCompare />
      </section>
    </>
  );
}
