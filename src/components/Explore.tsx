import { useEffect, useMemo, useState } from "react";
import { FaunaGallery, PendingArt } from "./Gallery";
import { SpeciesDossier } from "./Dossier";
import { byKind, findEntry } from "../data";
import { QUIZ } from "../data/quiz";
import { STORY } from "../data/story";
import {
  HALLS,
  SCOPE_LABEL,
  type DynastyScope,
  type Entry,
  type Era,
  type Kind,
} from "../data/types";
import { go, pathOf } from "../lib/route";
import { MammalRoster } from "./MammalRoster";
import { DeepTimeBand, LostMemorial } from "./Dossier";
import { RoyalTimeline } from "./RoyalTimeline";
import { SparkCanvas } from "./SparkCanvas";
import { Frame, TiltCard } from "./visual";
import { DynastyExtentMap } from "./DynastyExtentMap";
import { AchaemenidShowcase } from "./AchaemenidShowcase";

type ZoomHandler = (payload: {
  src: string;
  alt: string;
  caption?: string;
}) => void;

export function HallView({
  kind,
  selected,
  gems,
  onGem,
  customCreatures,
  onAddCreature,
  onDeleteCreature,
  onZoom,
}: {
  kind: Kind;
  selected?: string;
  gems?: string[];
  onGem?: (token: string) => void;
  customCreatures: Entry[];
  onAddCreature: (entry: Entry) => void;
  onDeleteCreature: (id: string) => void;
  onZoom: ZoomHandler;
}) {
  const hall = HALLS.find((item) => item.kind === kind)!;
  const items = byKind(kind, customCreatures);
  const [q, setQ] = useState("");
  const [era, setEra] = useState<Era | "all">("all");
  const [scope, setScope] = useState<DynastyScope | "all">("all");
  const [cat, setCat] = useState<string>("all");
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    setCat("all");
    setEra("all");
    setScope("all");
    setQ("");
  }, [kind]);

  const categories = useMemo(() => {
    return Array.from(
      new Set(items.map((item) => item.category).filter(Boolean)),
    ) as string[];
  }, [items]);

  const visible = items.filter((item) => {
    const textMatch =
      `${item.name} ${item.epithet} ${item.years} ${item.lead} ${item.category ?? ""}`
        .toLowerCase()
        .includes(q.trim().toLowerCase());
    const eraOk = kind !== "dynasty" || era === "all" || item.era === era;
    const scopeOk =
      kind !== "dynasty" || scope === "all" || item.dynasty?.scope === scope;
    const catOk = kind === "dynasty" || cat === "all" || item.category === cat;
    return textMatch && eraOk && scopeOk && catOk;
  });

  return (
    <div className="wrap hall-wrap">
      <header className={`hall-hero tone-${hall.accent} hall-hero-visual`}>
        {hall.cover && (
          <img
            className="hall-hero-bg"
            src={hall.cover}
            alt=""
            aria-hidden="true"
          />
        )}
        <SparkCanvas
          theme={hall.spark ?? "gold"}
          className="hall-hero-sparks"
        />
        <div className="hall-hero-content">
          {hall.parent && (
            <button
              type="button"
              className="crumb"
              onClick={() => go("wildlife")}
            >
              ⬰ بخش حیات وحش ایران
            </button>
          )}
          <p className="kicker">
            {hall.symbol} {hall.en} · {hall.detailNote}
          </p>
          <h1>{hall.title}</h1>
          <p className="lead">{hall.blurb}</p>
          <p className="hall-tip">
            {kind === "dynasty"
              ? "روی هر سلسله در خط زمان کلیک کن تا فلش‌کارت کامل آن نمایش داده شود یا صفحهٔ مستقلش را باز کن."
              : "با کلیک روی هر فلش‌کارت، یک صفحهٔ کامل و اختصاصی باز می‌شود که هر ویژگی و هر بخش توضیحات آن در یک کادر جداگانه قرار گرفته است."}
          </p>
        </div>
        <div className="intro-card glass">
          <div className="intro-actions">
            {kind === "dynasty" && (
              <button
                type="button"
                className="gold-btn"
                onClick={() => go("story")}
              >
                روایت ۱۲ فصلی تاریخ
              </button>
            )}
            {kind === "creature" && (
              <button
                type="button"
                className="gold-btn"
                onClick={() => setShowAddForm((v) => !v)}
              >
                {showAddForm ? "بستن فرم" : "+ افزودن موجود دلخواه"}
              </button>
            )}
            {hall.parent && (
              <button
                type="button"
                className="gold-btn"
                onClick={() => go("wildlife")}
              >
                → بازگشت به حیات وحش ایران
              </button>
            )}
            <span className="count-pill">برگه‌ها</span>
          </div>
          <input
            className="search-inline"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder={`جست‌وجو در تالار ${hall.title}...`}
          />
        </div>
      </header>

      {kind === "creature" && (
        <div className="creature-notice glass">
          <strong>برگه‌های اساطیری پژوهش‌شده:</strong> موجودات افسانه‌ای ایران
          با پیشینهٔ اوستایی و شاهنامه‌ای و نگاره‌های اختصاصی گردآوری شده‌اند. در
          صورت تمایل، می‌توانی با دکمهٔ «+ افزودن موجود دلخواه» کارت‌های شخصی
          خودت را هم روی این مرورگر بیفزایی.
        </div>
      )}

      {kind === "cuisine" && (
        <div className="creature-notice glass">
          <strong>تالار در دست تکمیل:</strong> این بخش برای پوشش کامل غذاها و
          خوراک‌های تاریخی و بومی ۳۱ استان ایران طراحی و آماده شده است.
        </div>
      )}

      {kind === "creature" && showAddForm && (
        <AddCreatureForm
          onCancel={() => setShowAddForm(false)}
          onAdd={(entry) => {
            onAddCreature(entry);
            setShowAddForm(false);
          }}
        />
      )}

      {kind !== "dynasty" && categories.length > 0 && (
        <div className="filters sub-filters">
          <button
            type="button"
            className={cat === "all" ? "on" : ""}
            onClick={() => setCat("all")}
          >
            همهٔ دسته‌ها
          </button>
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={cat === item ? "on" : ""}
              onClick={() => setCat(item)}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      {kind === "dynasty" ? (
        <>
          <RoyalTimeline
            items={visible}
            era={era}
            onEra={setEra}
            scope={scope}
            onScope={setScope}
            selected={selected}
            onPick={(id) => go(`timeline/${id}`)}
          />
          {selected ? (
            <DetailView
              kind={kind}
              id={selected}
              embedded
              gems={gems}
              onGem={onGem}
              customCreatures={customCreatures}
              onDeleteCreature={onDeleteCreature}
              onZoom={onZoom}
            />
          ) : (
            <div className="tl-prompt glass">
              <div className="tl-prompt-icon" aria-hidden="true">
                ✦
              </div>
              <div>
                <strong>یک حکومت را از خط زمان بالا انتخاب کن</strong>
                <p>
                  برای تمیز ماندن صفحه، فلش‌کارت‌ها به صورت پیش‌فرض پنهان‌اند.
                  با کلیک روی نشان هر سلسله در «نقشهٔ یکپارچهٔ خط زمان»، فلش‌کارت
                  کامل، پرچم، نقشهٔ تاریخی و تاریخچهٔ مفصل آن اینجا پدیدار می‌شود.
                </p>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="card-grid">
          {visible.map((item) => (
            <TiltCard
              key={item.id}
              as="button"
              className={`entry-card glass tone-${hall.accent}`}
              onClick={() => go(`${hall.path}/${item.id}`)}
            >
              <CardMedia src={item.image} name={item.name} />
              <div className="card-badges">
                {item.category && (
                  <span className="cat-chip">{item.category}</span>
                )}
                {item.gallery && item.gallery.length > 1 && (
                  <span className="gal-chip">◉ گالری اختصاصی</span>
                )}
                {item.provisional && (
                  <span className="badge">در دست تکمیل</span>
                )}
                {item.userAdded && (
                  <span className="badge custom">افزودهٔ تو</span>
                )}
              </div>
              <h3>{item.name}</h3>
              <p className="card-ep">{item.epithet}</p>
              <p className="card-yr">{item.years}</p>
              <p className="card-preview">{item.lead.slice(0, 112)}...</p>
              <div className="card-foot">
                <span>مشاهدهٔ کامل</span>
                <span>←</span>
              </div>
            </TiltCard>
          ))}
          {visible.length === 0 && (
            <div className="glass intro-card empty-state">
              <p>موردی با این فیلتر پیدا نشد.</p>
              <button
                type="button"
                className="gold-btn"
                onClick={() => {
                  setQ("");
                  setCat("all");
                }}
              >
                پاک کردن فیلترها
              </button>
            </div>
          )}
        </div>
      )}
      {kind === "mammal" && <MammalRoster />}
      {kind === "lost" && <LostMemorial />}
      {kind === "deep" && <DeepTimeBand />}
    </div>
  );
}

function AddCreatureForm({
  onAdd,
  onCancel,
}: {
  onAdd: (entry: Entry) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [epithet, setEpithet] = useState("");
  const [lead, setLead] = useState("");
  const [habitat, setHabitat] = useState("");
  const [origin, setOrigin] = useState("");
  const [imgData, setImgData] = useState<string | undefined>(undefined);

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setImgData(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !lead.trim()) return;
    const id = `custom-${Date.now()}`;
    onAdd({
      id,
      kind: "creature",
      name: name.trim(),
      epithet: epithet.trim() || "موجود افسانه‌ای افزوده‌شده",
      years: "افسانه‌های ایران",
      sort: 100,
      category: "افزودهٔ کاربر",
      lead: lead.trim(),
      image: imgData || "./images/aaa/myth-bg.webp",
      imageCaption: imgData
        ? "تصویر بارگذاری‌شده توسط کاربر"
        : "نگارهٔ پیش‌فرض تالار اساطیر",
      userAdded: true,
      facts: [
        {
          label: "خاستگاه / منبع",
          value: origin.trim() || "فرهنگ عامه و اساطیر ایران",
        },
        {
          label: "زیستگاه اساطیری",
          value: habitat.trim() || "نامشخص / ثبت‌نشده",
        },
        { label: "وضعیت", value: "ذخیره‌شده روی مرورگر تو" },
      ],
      sections: [{ title: "یادداشت و داستان", paragraphs: [lead.trim()] }],
      wiki: {
        title: name.trim(),
        url: `https://fa.wikipedia.org/wiki/${encodeURIComponent(name.trim().replace(/\s+/g, "_"))}`,
      },
    });
  };

  return (
    <form className="creature-form glass" onSubmit={submit}>
      <h3>افزودن موجود افسانه‌ای</h3>
      <div className="form-grid">
        <label>
          <span>نام موجود *</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثلاً: رخ، بختک، آل..."
          />
        </label>
        <label>
          <span>عنوان کوتاه</span>
          <input
            value={epithet}
            onChange={(e) => setEpithet(e.target.value)}
            placeholder="مثلاً: پرندهٔ افسانه و اسطوره"
          />
        </label>
        <label>
          <span>زیستگاه اساطیری</span>
          <input
            value={habitat}
            onChange={(e) => setHabitat(e.target.value)}
            placeholder="مثلاً: کوهستان البرز"
          />
        </label>
        <label>
          <span>منبع یا متن کهن</span>
          <input
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            placeholder="مثلاً: اوستا، شاهنامه"
          />
        </label>
        <label className="full">
          <span>توضیحات کامل *</span>
          <textarea
            required
            rows={3}
            value={lead}
            onChange={(e) => setLead(e.target.value)}
            placeholder="شرح کامل ویژگی‌ها و جایگاه در اساطیر..."
          />
        </label>
        <label className="full">
          <span>انتخاب تصویر از دستگاه (اختیاری)</span>
          <input type="file" accept="image/*" onChange={handleFile} />
        </label>
      </div>
      <div className="form-actions">
        <button type="submit" className="gold-btn">
          ذخیره و نمایش کارت
        </button>
        <button type="button" className="ghost-btn" onClick={onCancel}>
          انصراف
        </button>
      </div>
    </form>
  );
}

function CardMedia({ src, name }: { src?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="card-thumb fallback">
        <span className="glyph">{name.slice(0, 1)}</span>
      </div>
    );
  }
  return (
    <div className="card-thumb">
      <img
        src={src}
        alt={name}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export function DetailView({
  kind,
  id,
  embedded = false,
  gems = [],
  onGem,
  customCreatures = [],
  onDeleteCreature,
  onZoom,
}: {
  kind: Kind;
  id: string;
  embedded?: boolean;
  gems?: string[];
  onGem?: (token: string) => void;
  customCreatures?: Entry[];
  onDeleteCreature?: (id: string) => void;
  onZoom: ZoomHandler;
}) {
  const hall = HALLS.find((item) => item.kind === kind)!;
  const list = byKind(kind, customCreatures);
  const index = list.findIndex((item) => item.id === id);
  const entry = list[index];

  const relatedLeaders = useMemo(() => {
    if (!entry?.dynasty?.relatedLeaderIds?.length) return [];
    return entry.dynasty.relatedLeaderIds
      .map((lid: string) => findEntry("leader", lid))
      .filter((item): item is Entry => Boolean(item));
  }, [entry]);

  if (!entry) {
    return (
      <div className="wrap" style={{ padding: "40px 0" }}>
        <div className="sheet">
          <h1>برگه یافت نشد</h1>
          <button
            type="button"
            className="ink-btn solid"
            onClick={() => go(hall.path)}
          >
            بازگشت به {hall.title}
          </button>
        </div>
      </div>
    );
  }

  const token = `${kind}:${id}`;
  const saved = gems.includes(token);
  const extra = entry.dynasty;

  // Build separate individual attribute boxes for EVERY single fact + dynasty meta
  const attributeBoxes: { label: string; value: string; wide?: boolean }[] = [
    ...entry.facts.map((fact) => ({ label: fact.label, value: fact.value })),
    ...(extra
      ? [
          { label: "مدت فرمانروایی", value: extra.duration },
          { label: "پایتخت / مرکز", value: extra.capital },
          { label: "نوع حکومت", value: extra.govType },
          { label: "دین یا آیین", value: extra.religion },
          ...(extra.peakExtent
            ? [
                {
                  label: "گسترهٔ قلمرو در اوج",
                  value: extra.peakExtent,
                  wide: true,
                },
              ]
            : []),
        ]
      : []),
  ];

  // Standalone full-page dark 3D glassmorphic bento experience for ALL halls!
  const body = (
    <article
      className={`detail-page-shell tone-${hall.accent} ${embedded ? "is-embedded" : ""}`}
    >
      {!embedded && (
        <SparkCanvas theme={hall.spark ?? "gold"} className="detail-sparks" />
      )}

      {/* Top Navigation Bar */}
      <div className="detail-topbar glass">
        <div className="detail-top-left">
          {embedded ? (
            <>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => go("timeline")}
              >
                بستن فلش‌کارت ✕
              </button>
              <button
                type="button"
                className="gold-btn"
                onClick={() => {
                  // Force opening in clean view scrolled to top
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                نمای بالا ↑
              </button>
            </>
          ) : (
            <button
              type="button"
              className="gold-btn"
              onClick={() => go(hall.path)}
            >
              → بازگشت به {hall.title}
            </button>
          )}
          {hall.parent && (
            <button
              type="button"
              className="ghost-btn"
              onClick={() => go("wildlife")}
            >
              حیات وحش ایران
            </button>
          )}
          <button type="button" className="ghost-btn" onClick={() => go("/")}>
            خانه
          </button>
        </div>

        <div className="detail-top-right">
          {onGem && (
            <button
              type="button"
              className={`ghost-btn ${saved ? "is-saved" : ""}`}
              onClick={() => onGem(token)}
            >
              {saved ? "★ در گنجینه" : "☆ افزودن به گنجینه"}
            </button>
          )}
          {entry.userAdded && onDeleteCreature && (
            <button
              type="button"
              className="ghost-btn danger-btn"
              onClick={() => {
                onDeleteCreature(entry.id);
                go(hall.path);
              }}
            >
              حذف کارت
            </button>
          )}
        </div>
      </div>

      {/* Hero Split Box (Title/Intro box + Media Showcase box) */}
      <div className="detail-hero-grid">
        <section className="detail-box detail-hero-info glass">
          <div className="detail-badges">
            <span className="detail-pill">
              {hall.symbol} {hall.title}
            </span>
            {extra && (
              <span className="detail-pill alt">
                {SCOPE_LABEL[extra.scope]}
              </span>
            )}
            {entry.category && (
              <span className="detail-pill alt">{entry.category}</span>
            )}
            {entry.provisional && (
              <span className="detail-pill warn">در دست تکمیل</span>
            )}
          </div>
          <h1>{entry.name}</h1>
          <p className="detail-epithet">{entry.epithet}</p>
          <div className="detail-years-box">
            {entry.years}
            {entry.habitat && (
              <span className="habitat-chip">زیستگاه: {entry.habitat}</span>
            )}
          </div>
          {entry.verse && (
            <blockquote className="detail-verse">«{entry.verse}»</blockquote>
          )}
          <div className="detail-lead-box">
            <span className="box-kicker">معرفی و چکیده</span>
            <p>{entry.lead}</p>
          </div>
        </section>

        <section className="detail-box detail-hero-media glass">
          {entry.gallery && entry.gallery.length > 1 ? (
            <FaunaGallery
              shots={entry.gallery}
              name={entry.name}
              accent={hall.accent}
            />
          ) : extra?.emblem || entry.image ? (
            <Frame
              src={extra?.emblem || entry.image}
              alt={extra?.emblem ? `درفش یا نشان ${entry.name}` : entry.name}
              caption={
                extra?.emblemNote ||
                entry.imageCaption ||
                `${entry.name} (برای بزرگ‌نمایی کلیک کن)`
              }
              fit={extra?.emblem ? "contain" : "cover"}
              onZoom={onZoom}
            />
          ) : (
            <PendingArt
              label={`گالری اختصاصی «${entry.name}» در مرحلهٔ بعد تصویرسازی می‌شود`}
            />
          )}
          {extra?.map && !extra?.extentRegions?.length && (
            <div style={{ marginTop: 14 }}>
              <Frame
                src={extra.map}
                alt={`نقشهٔ وسعت قلمرو ${entry.name}`}
                caption={
                  extra.mapNote || "نقشهٔ تاریخی قلمرو (برای بزرگ‌نمایی کلیک کن)"
                }
                fit="contain"
                onZoom={onZoom}
              />
            </div>
          )}
        </section>
      </div>

      {entry.id === "achaemenid" && (
        <section className="detail-section-wrap">
          <AchaemenidShowcase onZoom={onZoom} />
        </section>
      )}

      {extra?.extentRegions && extra.extentRegions.length > 0 && (
        <section className="detail-section-wrap">
          <div className="detail-subhead">
            <span className="box-kicker">نقشهٔ قلمرو</span>
            <h2>گسترهٔ قلمرو {entry.name}</h2>
          </div>
          <div className="glass" style={{ padding: 16 }}>
            <DynastyExtentMap
              entry={entry}
              regions={extra.extentRegions}
              areaLabel={extra.peakExtent}
              note={extra.mapNote}
            />
          </div>
        </section>
      )}

      {/* SEPARATE BOX PER ATTRIBUTE (زیست‌بوم در یک کادر، مدت عمر در یک کادر، وزن در یک کادر...) */}
      {attributeBoxes.length > 0 && (
        <section className="detail-section-wrap">
          <div className="detail-subhead">
            <span className="box-kicker">اطلاعات و مشخصات کلیدی</span>
            <h2>کادرهای مجزای مشخصات {entry.name}</h2>
          </div>
          <div className="attr-boxes-grid">
            {attributeBoxes.map((box, idx) => (
              <div
                key={`${box.label}-${idx}`}
                className={`attr-box glass ${box.wide ? "is-wide" : ""}`}
              >
                <span className="attr-label">{box.label}</span>
                <strong className="attr-value">{box.value}</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Dynasty Deep Modular Boxes */}
      {extra && (
        <section className="detail-section-wrap">
          <div className="detail-subhead">
            <span className="box-kicker">تحلیل ساختار و کارنامه</span>
            <h2>ارزیابی تفصیلی {entry.name}</h2>
          </div>

          <div className="modular-3-grid">
            <article className="essay-box glass box-good">
              <h3>✓ قوت‌ها و دستاوردها</h3>
              <ul>
                {extra.strengths.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article className="essay-box glass box-bad">
              <h3>⚠ ضعف‌ها و چالش‌ها</h3>
              <ul>
                {extra.weaknesses.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article className="essay-box glass box-do">
              <h3>✦ اقدامات و کارهای شاخص</h3>
              <ul>
                {extra.actions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          </div>

          <div className="modular-2-grid">
            <article className="essay-box glass">
              <h3>شیوهٔ فرمانروایی و دیوان</h3>
              <p>{extra.governance}</p>
            </article>
            <article className="essay-box glass">
              <h3>رفتار با مردم و جامعه</h3>
              <p>{extra.people}</p>
            </article>
            {extra.economy && (
              <article className="essay-box glass">
                <h3>اقتصاد، راه و بازرگانی</h3>
                <p>{extra.economy}</p>
              </article>
            )}
            {extra.riseAndFall && (
              <article className="essay-box glass">
                <h3>آغاز و پایان</h3>
                <p>{extra.riseAndFall}</p>
              </article>
            )}
          </div>

          <article className="essay-box glass" style={{ marginTop: 16 }}>
            <h3>پادشاهان، امیران و چهره‌های شاخص</h3>
            <div className="kings-dark">
              {extra.kings.map((king) => (
                <span key={king}>{king}</span>
              ))}
            </div>
            {relatedLeaders.length > 0 && (
              <div className="related-leaders-dark">
                <span className="rel-label">ورود به صفحهٔ مستقل هر پادشاه:</span>
                {relatedLeaders.map((leader) => (
                  <button
                    key={leader.id}
                    type="button"
                    className="gold-btn sm-btn"
                    onClick={() => go(`leaders/${leader.id}`)}
                  >
                    {leader.name} ←
                  </button>
                ))}
              </div>
            )}
          </article>

          {extra.milestones && extra.milestones.length > 0 && (
            <article className="essay-box glass" style={{ marginTop: 16 }}>
              <h3>رویدادهای کلیدی این دوره</h3>
              <div className="attr-boxes-grid">
                {extra.milestones.map((ms) => (
                  <div
                    key={`${ms.year}-${ms.event}`}
                    className="attr-box glass"
                  >
                    <span className="attr-label">{ms.year}</span>
                    <strong
                      className="attr-value"
                      style={{ fontSize: 13.5, fontWeight: 500 }}
                    >
                      {ms.event}
                    </strong>
                  </div>
                ))}
              </div>
            </article>
          )}
        </section>
      )}

      {/* SEPARATE BOX PER ESSAY / EXPLANATION SECTION */}
      {entry.sections.length > 0 && (
        <section className="detail-section-wrap">
          <div className="detail-subhead">
            <span className="box-kicker">شرح و روایت تفصیلی</span>
            <h2>بخش‌های جداگانهٔ توضیحات</h2>
          </div>
          <div className="modular-2-grid">
            {entry.sections.map((section, idx) => (
              <article
                key={section.title}
                className={`essay-box glass ${entry.sections.length === 1 || (idx === entry.sections.length - 1 && entry.sections.length % 2 === 1) ? "is-full" : ""}`}
              >
                <span className="essay-index">بخش {idx + 1}</span>
                <h3>{section.title}</h3>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.items && (
                  <ul>
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Prev / Next Navigation Cards */}
      <SpeciesDossier entry={entry} />

      <div className="detail-nav-dark">
        {index > 0 ? (
          <button
            type="button"
            className="glass nav-jump-card"
            onClick={() => go(`${hall.path}/${list[index - 1].id}`)}
          >
            <span className="attr-label">← برگهٔ قبلی</span>
            <strong>{list[index - 1].name}</strong>
          </button>
        ) : (
          <span />
        )}
        {index < list.length - 1 && (
          <button
            type="button"
            className="glass nav-jump-card is-next"
            onClick={() => go(`${hall.path}/${list[index + 1].id}`)}
          >
            <span className="attr-label">برگهٔ بعدی →</span>
            <strong>{list[index + 1].name}</strong>
          </button>
        )}
      </div>
    </article>
  );

  if (embedded) return <div style={{ margin: "24px 0 36px" }}>{body}</div>;
  return (
    <div className="wrap" style={{ padding: "24px 0 42px" }}>
      {body}
    </div>
  );
}

export function QuizView() {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [done, setDone] = useState(false);

  const item = QUIZ[idx];
  const pick = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    if (optIdx === item.answer) {
      setScore((s) => s + 100);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const next = () => {
    if (idx + 1 >= QUIZ.length) {
      setDone(true);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    setIdx(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setDone(false);
  };

  return (
    <div className="wrap" style={{ padding: "28px 0 48px" }}>
      <div className="detail-page-shell tone-gold">
        <SparkCanvas theme="gold" className="detail-sparks" />
        <div className="detail-topbar glass">
          <div className="detail-top-left">
            <button type="button" className="ghost-btn" onClick={() => go("/")}>
              → خانه
            </button>
            <strong style={{ color: "var(--gold2)" }}>
              بازی هوش تاریخ، اساطیر و طبیعت ایران
            </strong>
          </div>
          <div className="detail-top-right">
            <span className="detail-pill">امتیاز: {score} XP</span>
            <span className="detail-pill alt">زنجیره: {streak} 🔥</span>
          </div>
        </div>

        {done ? (
          <div
            className="essay-box glass"
            style={{ textAlign: "center", padding: "36px 24px" }}
          >
            <h2 style={{ color: "var(--gold2)", fontSize: 30 }}>پایان چالش!</h2>
            <p style={{ fontSize: 18, margin: "12px 0" }}>
              امتیاز نهایی تو: <strong>{score}</strong> از {QUIZ.length * 100}
            </p>
            <div
              style={{
                display: "flex",
                gap: 10,
                justifyContent: "center",
                flexWrap: "wrap",
                marginTop: 18,
              }}
            >
              <button type="button" className="gold-btn" onClick={restart}>
                شروع دوباره
              </button>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => go("timeline")}
              >
                مشاهدهٔ خط زمان
              </button>
            </div>
          </div>
        ) : (
          <div className="essay-box glass">
            <div className="detail-badges">
              <span className="detail-pill">{item.category}</span>
              <span className="detail-pill alt">پرسش</span>
            </div>
            <h2
              style={{ fontSize: 22, margin: "12px 0 18px", lineHeight: 1.6 }}
            >
              {item.q}
            </h2>
            <div className="quiz-grid-dark">
              {item.options.map((opt, optIdx) => {
                let cls = "quiz-opt glass";
                if (picked !== null) {
                  if (optIdx === item.answer) cls += " is-correct";
                  else if (optIdx === picked) cls += " is-wrong";
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    className={cls}
                    onClick={() => pick(optIdx)}
                  >
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <div className="quiz-explain glass">
                <p>
                  <strong>
                    {picked === item.answer
                      ? "آفرین! پاسخ درست است."
                      : "پاسخ درست گزینهٔ مشخص‌شده است."}
                  </strong>{" "}
                  {item.explain}
                </p>
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    flexWrap: "wrap",
                    marginTop: 12,
                  }}
                >
                  <button type="button" className="gold-btn" onClick={next}>
                    {idx + 1 >= QUIZ.length ? "مشاهدهٔ نتیجه" : "پرسش بعدی ←"}
                  </button>
                  {item.link && (
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() =>
                        go(`${pathOf(item.link!.kind)}/${item.link!.id}`)
                      }
                    >
                      {item.link.label}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function StoryView() {
  return (
    <div className="wrap story-layout" style={{ padding: "28px 0" }}>
      <aside className="story-toc glass" aria-label="فهرست فصل‌های تاریخ ایران">
        <p className="kicker">۱۲ CHAPTERS</p>
        <h3>فهرست روایت</h3>
        <nav>
          {STORY.map((chapter) => (
            <button
              type="button"
              key={chapter.id}
              onClick={() =>
                document
                  .getElementById(`ch-${chapter.id}`)
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
            >
              <b>{chapter.num}</b>
              <span>{chapter.title}</span>
            </button>
          ))}
        </nav>
        <button
          type="button"
          className="gold-btn"
          style={{ width: "100%", marginTop: 12 }}
          onClick={() => go("timeline")}
        >
          بازگشت به خط زمان
        </button>
      </aside>

      <article className="sheet story-sheet">
        <p className="kicker">گاه‌نامه و روایت تفصیلی تاریخ ایران</p>
        <h1>روایت کامل تاریخ ایران</h1>
        <p className="lead">
          سفری کامل، پیوسته و مفصل در دوازده فصل از کهن‌ترین غارهای دیرینه‌سنگی
          و شهر سوخته تا تمدن ایلام، ماد، هخامنشیان، سلوکیان، اشکانیان،
          ساسانیان، ورود اسلام، میان‌پردهٔ ایرانی، سلجوقیان، ایلخانان، حکومت‌های
          منطقه‌ای، تیموریان، صفویان، افشاریه، زندیه، قاجار، مشروطه، پهلوی و
          جمهوری اسلامی تا امروز.
        </p>

        {STORY.map((chapter) => (
          <section
            key={chapter.id}
            id={`ch-${chapter.id}`}
            className="story-block prose"
          >
            <div className="ch-head">
              <span className="ch-num">{chapter.num}</span>
              <div>
                <span className="ch-era">
                  {chapter.eraLabel} · {chapter.years}
                </span>
                <h2>{chapter.title}</h2>
              </div>
            </div>
            <div className="ch-takeaway">
              <strong>خلاصهٔ کلیدی فصل:</strong> {chapter.takeaway}
            </div>
            {chapter.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            {chapter.linkedDynasties.length > 0 && (
              <div className="ch-links">
                {chapter.linkedDynasties.map((did) => {
                  const d = findEntry("dynasty", did);
                  if (!d) return null;
                  return (
                    <button
                      key={did}
                      type="button"
                      className="ink-btn solid"
                      onClick={() => go(`timeline/${did}`)}
                    >
                      دیدن فلش‌کارت {d.name} ←
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        ))}

        <div className="detail-nav">
          <button
            type="button"
            className="ink-btn solid"
            onClick={() => go("timeline")}
          >
            مشاهدهٔ نقشهٔ خط زمان ←
          </button>
          <button
            type="button"
            className="ink-btn"
            onClick={() => go("sources")}
          >
            فهرست منابع
          </button>
        </div>
      </article>
    </div>
  );
}

export function SourcesView({
  customCreatures = [],
}: {
  customCreatures?: Entry[];
}) {
  const groups = HALLS.map((hall) => ({
    hall,
    items: byKind(hall.kind, customCreatures),
  })).filter((group) => group.items.length > 0);
  return (
    <div className="wrap" style={{ padding: "28px 0" }}>
      <article className="sheet prose">
        <p className="kicker">SOURCES &amp; REFERENCES</p>
        <h1>منابع و ارجاع‌های پروژه</h1>
        <p className="lead">
          تمام منابع پژوهشی، لینک مدخل‌های اصلی، گزارش‌های چندمنبعی حقوق بشری و
          علمی و مراجع تصاویر و نقشه‌ها به صورت متمرکز در همین صفحه گردآوری
          شده‌اند تا فضای مطالعهٔ سایر صفحات خلوت، یکپارچه و خواندنی باقی بماند.
        </p>
        <div className="block">
          <h3>منبع اصلی و روش گردآوری</h3>
          <ul>
            <li>
              پایهٔ اطلاعات تاریخی، جغرافیایی و شرح حال شخصیت‌ها، مدخل‌های{" "}
              <strong>ویکی‌پدیای فارسی</strong> (تحت مجوز آزاد{" "}
              <strong>CC BY-SA 4.0</strong>) است.
            </li>
            <li>
              پرچم‌ها، درفش‌های بازسازی‌شده، سکه‌های تاریخی و نقشه‌های وسعت
              قلمرو از بایگانی آزاد{" "}
              <strong>ویکی‌انبار (Wikimedia Commons)</strong> دریافت شده‌اند.
            </li>
            <li>
              پژوهش دایناسورهای ایران بر پایهٔ گزارش‌های علمی{" "}
              <em>Geologica Carpathica (2014)</em>،{" "}
              <em>Rivista Italiana di Paleontologia e Stratigrafia (2012)</em> و
              کاوش‌های زرند کرمان تدوین شده است.
            </li>
            <li>
              پروندهٔ یادبود ۱۸ و ۱۹ دی‌ماه ۱۴۰۴ به‌صورت چندمنبعی از گزارش رسمی
              دولت ایران، IHRNGO، هرانا، GOV.UK، تایم، ایران اینترنشنال و میمتا
              گردآوری شده است.
            </li>
            <li>
              برخی نگاره‌های سینمایی تالارها به شکل اختصاصی برای پروژه تولید و
              بهینه‌سازی شده‌اند.
            </li>
          </ul>
        </div>
        <div className="sheet-actions">
          <a
            className="ink-btn solid"
            href="https://fa.wikipedia.org/wiki/ایران"
            target="_blank"
            rel="noreferrer"
          >
            مدخل ایران ↗
          </a>
          <a
            className="ink-btn"
            href="https://fa.wikipedia.org/wiki/تاریخ_ایران"
            target="_blank"
            rel="noreferrer"
          >
            تاریخ ایران ↗
          </a>
          <a
            className="ink-btn"
            href="https://fa.wikipedia.org/wiki/رد_پای_دایناسور_زرند"
            target="_blank"
            rel="noreferrer"
          >
            دایناسور زرند ↗
          </a>
          <a
            className="ink-btn"
            href="https://www.gov.uk/government/publications/iran-country-policy-and-information-notes/country-bulletin-iran-protests-of-december-2025-to-january-2026-accessible"
            target="_blank"
            rel="noreferrer"
          >
            گزارش GOV.UK ↗
          </a>
          <a
            className="ink-btn"
            href="https://commons.wikimedia.org/"
            target="_blank"
            rel="noreferrer"
          >
            ویکی‌انبار ↗
          </a>
        </div>

        <p className="note" style={{ marginTop: 14 }}>
          همهٔ برگه‌های فهرست‌شده و فصل‌های روایت در زیر آمده‌اند
        </p>

        <section className="src-group">
          <h2>فصل‌های روایت کامل تاریخ</h2>
          <div className="src-list">
            {STORY.map((ch) => (
              <div key={ch.id} className="src-row">
                <button
                  type="button"
                  className="ink-btn"
                  onClick={() => go("story")}
                >
                  فصل {ch.num}: {ch.title}
                </button>
                <a href={ch.wiki.url} target="_blank" rel="noreferrer">
                  {ch.wiki.title} ↗
                </a>
              </div>
            ))}
          </div>
        </section>

        {groups.map(({ hall, items }) => (
          <section key={hall.kind} className="src-group">
            <h2>{hall.title}</h2>
            <div className="src-list">
              {items.map((item) => (
                <div key={item.id} className="src-row">
                  <button
                    type="button"
                    className="ink-btn"
                    onClick={() => go(`${pathOf(item.kind)}/${item.id}`)}
                  >
                    {item.name}
                  </button>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <a href={item.wiki.url} target="_blank" rel="noreferrer">
                      {item.wiki.title} ↗
                    </a>
                    {item.more?.map((m) => (
                      <a
                        key={m.url}
                        href={m.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {m.title} ↗
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </article>
    </div>
  );
}

export function GemsView({
  tokens,
  onGem,
  customCreatures = [],
}: {
  tokens: string[];
  onGem: (token: string) => void;
  customCreatures?: Entry[];
}) {
  const saved = tokens
    .map((token) => {
      const [kind, id] = token.split(":");
      return findEntry(kind as Kind, id, customCreatures);
    })
    .filter((item): item is Entry => Boolean(item));

  return (
    <div className="wrap" style={{ padding: "28px 0" }}>
      <div className="section-head">
        <div>
          <p className="kicker">PERSONAL ARCHIVE</p>
          <h2>گنجینهٔ من</h2>
        </div>
        <p>
          برگه‌های نشان‌شده روی همین مرورگر ذخیره می‌شوند تا به‌سرعت دوباره
          بازشان کنی.
        </p>
      </div>
      {saved.length === 0 ? (
        <div className="sheet prose">
          <p>
            هنوز هیچ برگه‌ای را در گنجینه ذخیره نکرده‌ای. در بالای هر برگه دکمهٔ
            «افزودن به گنجینه» قرار دارد.
          </p>
          <button
            type="button"
            className="ink-btn solid"
            onClick={() => go("timeline")}
          >
            رفتن به خط زمان
          </button>
        </div>
      ) : (
        <div className="card-grid">
          {saved.map((item) => (
            <article
              key={`${item.kind}-${item.id}`}
              className="entry-card glass"
            >
              <CardMedia
                src={item.image || item.dynasty?.emblem}
                name={item.name}
              />
              <h3>{item.name}</h3>
              <p className="card-ep">{item.epithet}</p>
              <div className="gem-actions">
                <button
                  type="button"
                  className="gold-btn"
                  onClick={() => go(`${pathOf(item.kind)}/${item.id}`)}
                >
                  باز کردن
                </button>
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => onGem(`${item.kind}:${item.id}`)}
                >
                  برداشتن
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
