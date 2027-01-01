import { useEffect, useMemo, useState } from "react";
import { searchEntries, searchStory } from "../data";
import { HALLS, type Entry, type Kind } from "../data/types";
import { go, parseHash } from "../lib/route";
import { ScrollProgress, Shamsa } from "./visual";

export function Chrome({
  gemCount,
  nastaliq,
  onToggleNastaliq,
  customCreatures,
}: {
  gemCount: number;
  nastaliq: boolean;
  onToggleNastaliq: () => void;
  customCreatures: Entry[];
}) {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const route = parseHash(window.location.hash);
  const active =
    route.name === "hall" || route.name === "entry" ? route.kind : route.name;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === "Escape") {
        setOpen(false);
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <a className="skip" href="#content">
        پرش به محتوا
      </a>
      <ScrollProgress />
      <header className="topbar">
        <div className="brand-row">
          <div className="brand-left-cluster">
            <button type="button" className="brand" onClick={() => go("/")}>
              <Shamsa className="brand-mark spin-slow" />
              <span>
                <span className="brand-name">جهان پارس</span>
                <span className="brand-en">PERSIA WORLD</span>
              </span>
            </button>
            {/* ONLY «خانه» as navigation item in the top taskbar */}
            <button
              type="button"
              className={`home-only-btn ${active === "home" ? "active" : ""}`}
              onClick={() => go("/")}
            >
              خانه
            </button>
          </div>

          <div className="brand-actions">
            <button
              type="button"
              className="text-btn menu-btn"
              onClick={() => setMenuOpen(true)}
              aria-label="بازکردن فهرست سایت"
            >
              ☰ فهرست
            </button>
            <button
              type="button"
              className="text-btn"
              onClick={onToggleNastaliq}
            >
              {nastaliq ? "متن ساده" : "نستعلیق"}
            </button>
            <button
              type="button"
              className="text-btn gem-btn"
              onClick={() => go("gems")}
            >
              <span>گنجینه</span>
              <b key={gemCount} className="gem-count">
                {gemCount}
              </b>
            </button>
            <button
              type="button"
              className={`text-btn sources-corner-btn ${active === "sources" ? "active" : ""}`}
              onClick={() => go("sources")}
            >
              منابع
            </button>
          </div>
        </div>
      </header>
      {menuOpen && (
        <div className="menu-back" onClick={() => setMenuOpen(false)}>
          <aside
            className="side-menu"
            role="dialog"
            aria-modal="true"
            aria-label="فهرست سایت"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="side-menu-cap">
              <img
                src="./images/dynasties/griffin-capital.webp"
                alt="سرستون دو شیردال تخت‌جمشید — سردیس دائمی جهان پارس"
              />
              <button
                type="button"
                className="side-menu-close"
                onClick={() => setMenuOpen(false)}
                aria-label="بستن فهرست"
              >
                ✕
              </button>
            </div>
            <nav className="side-menu-list" aria-label="فهرست بخش‌های سایت">
              <button
                type="button"
                className={active === "home" ? "is-active" : ""}
                onClick={() => {
                  go("/");
                  setMenuOpen(false);
                }}
              >
                <span>خانه</span>
                <b>⌂</b>
              </button>
              {HALLS.filter((hall) => !hall.hub).map((hall) => (
                <button
                  key={hall.kind}
                  type="button"
                  className={active === hall.kind ? "is-active" : ""}
                  onClick={() => {
                    go(hall.path);
                    setMenuOpen(false);
                  }}
                >
                  <span>{hall.title}</span>
                  <b>{hall.symbol}</b>
                </button>
              ))}
              <button
                type="button"
                className={active === "gems" ? "is-active" : ""}
                onClick={() => {
                  go("gems");
                  setMenuOpen(false);
                }}
              >
                <span>گنجینه</span>
                <b>✦</b>
              </button>
              <button
                type="button"
                className={active === "sources" ? "is-active" : ""}
                onClick={() => {
                  go("sources");
                  setMenuOpen(false);
                }}
              >
                <span>منابع</span>
                <b>❧</b>
              </button>
            </nav>
            <p className="side-menu-foot">
              سرستون دو شیردال تخت‌جمشید — پروتوم هخامنشی، سردیس دائمی جهان پارس
            </p>
          </aside>
        </div>
      )}
      {open && (
        <SearchModal
          onClose={() => setOpen(false)}
          customCreatures={customCreatures}
        />
      )}
    </>
  );
}

function SearchModal({
  onClose,
  customCreatures,
}: {
  onClose: () => void;
  customCreatures: Entry[];
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Kind | "all">("all");
  const hits = useMemo(
    () => searchEntries(query, filter, customCreatures),
    [query, filter, customCreatures],
  );
  const storyHits = useMemo(
    () => (filter === "all" ? searchStory(query) : []),
    [query, filter],
  );

  return (
    <div
      className="modal-back"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="search-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="search-modal-head">
          <label htmlFor="site-search">جست‌وجو در سراسر جهان پارس</label>
          <button type="button" className="ink-btn" onClick={onClose}>
            بستن ✕
          </button>
        </div>
        <input
          id="site-search"
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="نام دودمان، پادشاه، نبرد، موجود افسانه‌ای، دایناسور، پلنگ، گیاه..."
        />
        <div className="search-chips">
          <button
            type="button"
            className={filter === "all" ? "on" : ""}
            onClick={() => setFilter("all")}
          >
            همه
          </button>
          {HALLS.filter((hall) => !hall.hub).map((hall) => (
            <button
              type="button"
              key={hall.kind}
              className={filter === hall.kind ? "on" : ""}
              onClick={() => setFilter(hall.kind)}
            >
              {hall.title}
            </button>
          ))}
        </div>
        <div className="search-results">
          {!query.trim() && (
            <p className="search-hint">
              نمونه: هخامنشی، کوروش، سیمرغ، حران، پلنگ، دایناسور، سرو، دی ۱۴۰۴
            </p>
          )}
          {query.trim() && hits.length === 0 && storyHits.length === 0 && (
            <p className="search-hint">موردی یافت نشد. واژهٔ دیگری امتحان کن.</p>
          )}
          {storyHits.map((chapter) => (
            <button
              type="button"
              key={chapter.id}
              className="hit"
              onClick={() => {
                go("story");
                onClose();
              }}
            >
              <b>روایت کامل: {chapter.title}</b>
              <span>
                {chapter.years} · {chapter.takeaway.slice(0, 90)}...
              </span>
            </button>
          ))}
          {hits.map((entry) => {
            const hall = HALLS.find((item) => item.kind === entry.kind)!;
            return (
              <button
                type="button"
                key={`${entry.kind}-${entry.id}`}
                className="hit"
                onClick={() => {
                  go(`${hall.path}/${entry.id}`);
                  onClose();
                }}
              >
                <b>{entry.name}</b>
                <span>
                  {hall.title} · {entry.years}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div>
          <strong className="footer-brand">جهان پارس · Persia World</strong>
          <p>
            تاریخ، پادشاهان، اساطیر، نبردها، حیات وحش، پوشش گیاهی، هنر و دانش
            ایران‌زمین.
          </p>
          <p className="footer-sub">
            تمام منابع و پیوندهای مرجع به صورت متمرکز در دکمهٔ «منابع» در گوشهٔ چپ
            بالای صفحه گردآوری شده‌اند.
          </p>
        </div>
      </div>
    </footer>
  );
}
