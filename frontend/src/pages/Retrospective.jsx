// Instagram/Spotify-Wrapped-style season recap: a full-screen, auto-advancing
// "stories" carousel built from the /retrospective slide data. On desktop it's
// constrained to a phone-sized frame centered on the page; on mobile it just
// takes over the whole screen, same as a real stories viewer.

import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useApi, formatDate } from "../lib/format";
import { useApp } from "../context/AppContext";
import { Avatar } from "../components/ui";

const SLIDE_MS = 5500;
// The closing slide has a crowded photo collage worth lingering on.
const DURATION_OVERRIDES = { outro: 11000 };

// Keeps the whole recap feeling like one coherent thing: every slide uses the
// same dark base, only the accent gradient + decorative blob colours shift by
// "mood", so colour changes read as intentional, not random.
const THEME = {
  cover: { bg: "from-slate-950 via-slate-900 to-pitch-800", blobs: ["bg-pitch-500", "bg-emerald-400"] },
  outro: { bg: "from-slate-950 via-slate-900 to-pitch-800", blobs: ["bg-pitch-500", "bg-amber-400"] },
  good: { bg: "from-slate-950 via-slate-900 to-pitch-900", blobs: ["bg-pitch-500", "bg-teal-400"] },
  bad: { bg: "from-slate-950 via-slate-900 to-rose-950", blobs: ["bg-rose-500", "bg-fuchsia-500"] },
  fun: { bg: "from-slate-950 via-slate-900 to-indigo-950", blobs: ["bg-indigo-500", "bg-sky-400"] },
  neutral: { bg: "from-slate-950 via-slate-900 to-slate-800", blobs: ["bg-slate-500", "bg-slate-400"] },
};

const MOOD_BY_KEY = {
  cover: "cover",
  outro: "outro",
  goals: "good",
  assists: "good",
  attendance: "good",
  aprov_best: "good",
  win_streak: "good",
  mvp: "good",
  duo_best: "good",
  ga_rate: "good",
  aprov_worst: "bad",
  wins_losses_combo: "neutral",
  loss_streak: "bad",
  hattricks: "good",
  duo_worst: "bad",
  family: "fun",
  injuries: "bad",
  gringo: "fun",
  blowout: "fun",
  tight: "fun",
};

function theme(key) {
  return THEME[MOOD_BY_KEY[key]] || THEME.neutral;
}

// Lucas goes by "Volcov" here, same as everyone else goes by one name.
function playerLabel(item) {
  if (item.player === "lucas volcov") return "Volcov";
  return item.name;
}

// For tight badges: never cut a name mid-word. If it doesn't fit as a full
// two-part name, abbreviate the last word to an initial ("Miguel M.")
// instead of a CSS ellipsis slicing through a letter.
function compactLabel(item) {
  const name = playerLabel(item);
  const parts = name.split(" ");
  if (parts.length <= 1) return name;
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

// Animated count-up: restarts whenever `value` changes (the parent remounts
// the whole slide via `key={index}`, so this always plays fresh).
function CountUp({ value, duration = 900, decimals = 0, suffix = "" }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const target = Number(value) || 0;
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(target * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return (
    <>
      {display.toFixed(decimals)}
      {suffix}
    </>
  );
}

function Blobs({ colors }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className={`absolute -left-10 -top-10 h-56 w-56 rounded-full opacity-25 blur-3xl animate-float ${colors[0]}`}
      />
      <div
        className={`absolute -bottom-16 -right-8 h-64 w-64 rounded-full opacity-20 blur-3xl animate-float-slow ${colors[1]}`}
      />
    </div>
  );
}

// Tries <base>/photos/<date>.jpg, same graceful fallback as the match page —
// quietly renders nothing if that session has no photo yet.
function MatchPhoto({ date, className }) {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  return (
    <img
      src={`${import.meta.env.BASE_URL}photos/${date}.jpg`}
      alt=""
      onError={() => setOk(false)}
      className={className}
    />
  );
}

// Deterministic PRNG seeded from a string, so every viewer (and every
// reload) computes the exact same "random" layout instead of a fresh one
// each time — FNV-1a hash feeds a mulberry32 generator, which spreads much
// more evenly than a modulo formula (that previously clustered positions).
function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One big tilted photo that pops in, lands at its resting rotation, then
// keeps a gentle idle drift — like a photo landing on a memories pile.
// Split across three nested layers on purpose: a CSS `animation` on
// `transform` always wins over an inline `style.transform` on that *same*
// element, silently discarding it. So each transform concern gets its own
// element: this outer div only ever sets position (via left/top + negative
// margins, never transform), the middle div owns the idle float animation,
// and the <img> owns the pop-in + rotation animation. None compete.
function CollagePhoto({ date, left, top, rot, size, delay }) {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  const h = size * 0.72;
  return (
    <div
      className="absolute"
      style={{ left: `${left}%`, top: `${top}%`, marginLeft: -size / 2, marginTop: -h / 2, width: size, height: h }}
    >
      <div className="h-full w-full animate-float-slow" style={{ animationDelay: `${delay + 0.75}s` }}>
        <img
          src={`${import.meta.env.BASE_URL}photos/${date}.jpg`}
          onError={() => setOk(false)}
          alt=""
          style={{ "--rot": `${rot}deg`, animationDelay: `${delay}s` }}
          className="h-full w-full animate-photo-pop rounded-2xl object-cover shadow-2xl ring-2 ring-white/20"
        />
      </div>
    </div>
  );
}

// Every match photo of the season, large and overlapping, scattered edge to
// edge so the whole background is covered — like an animated photo-memories
// pile, not a tidy grid. Each photo's spot is derived from its own date
// string, so the layout is identical for every viewer and every reload.
// The text card sits roughly in this vertical band (as a fraction of the
// slide's height); a photo centred in there would land almost entirely
// behind it and barely show. Map every "top" draw out of that band instead,
// into whichever half (above/below the card) it's already closer to — so no
// photo is wasted hidden behind the card, and the top/bottom regions (which
// is all anyone actually sees) get the full set to fill their gaps.
const CARD_BAND = [0.36, 0.64];

function placeOutsideBand(r, [lo, hi]) {
  const span = (1 - (hi - lo)) / 2;
  return r < 0.5 ? r * (span / 0.5) : hi + (r - 0.5) * (span / 0.5);
}

function PhotoCollage({ dates }) {
  const items = useMemo(
    () =>
      dates.map((d, i) => {
        const rand = mulberry32(hashSeed(d));
        const r1 = rand();
        const r2 = rand();
        const r3 = rand();
        const r4 = rand();
        return {
          date: d,
          // A small bleed (not a big one — these photos are large, so even a
          // modest percentage overflow pushes most of a photo off-screen)
          // just softens the edges instead of a hard clean margin.
          left: r1 * 106 - 3,
          top: placeOutsideBand(r2, CARD_BAND) * 106 - 3,
          // Spread across the full tilt range so some clearly lean left, some
          // right, some nearly straight — not all clustered on one side.
          rot: r3 * 44 - 22,
          // Large enough that ~35-40 of them, scattered and overlapping, fill
          // the whole background with little empty space showing through.
          size: 150 + r4 * 120,
          delay: i * 0.07,
        };
      }),
    [dates]
  );
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((it) => (
        <CollagePhoto key={it.date} {...it} />
      ))}
    </div>
  );
}

function Medal({ rank }) {
  return <span className="text-xl leading-none">{{ 1: "🥇", 2: "🥈", 3: "🥉" }[rank]}</span>;
}

function Winner({ item, unit }) {
  return (
    <div className="animate-pop-in flex flex-col items-center">
      <div className="relative">
        <div className="absolute inset-0 rounded-full animate-glow-pulse" />
        <div className="relative rounded-full ring-[3px] ring-white">
          <Avatar name={item.name} size="xl" />
        </div>
        <span className="absolute -right-1 -top-1 text-3xl drop-shadow">🥇</span>
      </div>
      <p className="mt-4 text-center font-display text-2xl font-extrabold text-white">{playerLabel(item)}</p>
      {item.value != null && (
        <>
          <p className="mt-1 font-display text-6xl font-black tabular-nums text-white drop-shadow-lg">
            <CountUp value={item.value} decimals={Number.isInteger(item.value) ? 0 : 1} />
          </p>
          {unit && <p className="mt-1 text-sm font-medium uppercase tracking-wide text-white/70">{unit}</p>}
        </>
      )}
      {item.sub && <p className="mt-1 text-xs font-semibold text-white/60">{item.sub}</p>}
    </div>
  );
}

function Runner({ item, rank }) {
  return (
    <div
      className="flex animate-rise-in flex-col items-center"
      style={{ animationDelay: `${rank * 120}ms`, animationFillMode: "both" }}
    >
      <div className={`flex flex-col items-center ${rank === 3 ? "mt-4" : ""}`}>
        <div className="relative">
          <Avatar name={item.name} size="lg" />
          <span className="absolute -right-1.5 -top-1.5 text-xl drop-shadow">
            <Medal rank={rank} />
          </span>
        </div>
        <p className="mt-2 max-w-[7.5rem] text-center text-sm font-bold text-white">{compactLabel(item)}</p>
        <p className="text-lg font-extrabold text-white/90">{item.value}</p>
      </div>
    </div>
  );
}

function SlideBody({ s }) {
  const { lang } = useApp();

  switch (s.kind) {
    case "cover":
      return (
        <div className="flex flex-col items-center text-center">
          <p className="animate-pop-in text-7xl">{s.icon}</p>
          <h1 className="mt-6 animate-rise-in font-display text-4xl font-black text-white">{s.title}</h1>
          {s.subtitle && (
            <p
              className="mt-3 animate-rise-in text-base text-white/70"
              style={{ animationDelay: "150ms", animationFillMode: "both" }}
            >
              {s.subtitle}
            </p>
          )}
          <p className="mt-10 animate-pulse text-sm text-white/50">toque pra começar ▸</p>
        </div>
      );
    case "outro":
      return (
        <div className="relative flex h-full w-full flex-col items-center justify-center text-center">
          {s.photo_dates?.length > 0 && <PhotoCollage dates={s.photo_dates} />}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/30 via-transparent to-slate-950/50" />
          <div className="relative z-10 animate-pop-in rounded-3xl bg-slate-950/50 px-8 py-7 ring-1 ring-white/10 backdrop-blur-md">
            <p className="text-7xl">{s.icon}</p>
            <h1 className="mt-6 font-display text-3xl font-black text-white drop-shadow-lg">{s.title}</h1>
            {s.subtitle && (
              <p className="mt-3 text-base text-white/80 drop-shadow">{s.subtitle}</p>
            )}
          </div>
        </div>
      );
    case "top3": {
      const [first, ...rest] = s.items;
      return (
        <div className="flex w-full flex-col items-center">
          <p className="animate-pop-in text-5xl">{s.icon}</p>
          <h2 className="mt-3 text-center font-display text-xl font-bold text-white">{s.title}</h2>
          {first ? (
            <div className="mt-5">
              <Winner item={first} unit={s.unit} />
            </div>
          ) : (
            <p className="mt-8 text-white/60">Sem dados suficientes ainda.</p>
          )}
          {rest.length > 0 && (
            <div className="mt-6 flex items-start gap-8">
              {rest.map((it, i) => (
                <Runner key={it.player} item={it} rank={i + 2} />
              ))}
            </div>
          )}
          {s.note && <p className="mt-8 max-w-xs text-center text-xs text-white/50">{s.note}</p>}
        </div>
      );
    }
    case "tied": {
      const hot = s.key === "win_streak";
      return (
        <div className="flex w-full flex-col items-center">
          <p className="animate-pop-in text-5xl">{s.icon}</p>
          <h2 className="mt-3 text-center font-display text-xl font-bold text-white">{s.title}</h2>
          <p
            className={`mt-6 bg-clip-text font-display text-7xl font-black tabular-nums text-transparent drop-shadow-lg ${
              hot
                ? "bg-gradient-to-b from-amber-200 to-orange-500 animate-flicker"
                : "bg-gradient-to-b from-sky-200 to-blue-500"
            }`}
          >
            <CountUp value={s.value} />
          </p>
          <p className="mt-1 text-sm font-medium uppercase tracking-wide text-white/70">{s.unit}</p>
          <p className="mt-6 text-xs uppercase tracking-wide text-white/50">
            {s.items.length > 1 ? `Empate entre ${s.items.length}` : "Recorde de"}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-4">
            {s.items.map((it, i) => (
              <div
                key={it.player}
                className="flex animate-rise-in flex-col items-center"
                style={{ animationDelay: `${i * 90}ms`, animationFillMode: "both" }}
              >
                <Avatar name={it.name} size="md" />
                <p className="mt-1 max-w-[6rem] text-xs font-semibold text-white">{compactLabel(it)}</p>
              </div>
            ))}
          </div>
          {s.note && <p className="mt-8 max-w-xs text-center text-xs text-white/50">{s.note}</p>}
        </div>
      );
    }
    case "combo": {
      const person = s.items[0];
      return (
        <div className="flex w-full flex-col items-center">
          <p className="animate-pop-in text-5xl">{s.icon}</p>
          <h2 className="mt-3 text-center font-display text-xl font-bold text-white">{s.title}</h2>
          <div className="mt-5 animate-pop-in">
            <div className="rounded-full ring-[3px] ring-white">
              <Avatar name={person.name} size="xl" />
            </div>
          </div>
          <p className="mt-3 font-display text-2xl font-extrabold text-white">{playerLabel(person)}</p>
          <div className="mt-6 flex gap-4">
            <div className="flex w-28 flex-col items-center rounded-2xl bg-white/10 py-4 ring-1 ring-white/15">
              <p className="font-display text-4xl font-black text-pitch-300">
                <CountUp value={s.stat_a.value} />
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-white/60">
                {s.stat_a.label}
              </p>
            </div>
            <div className="flex w-28 flex-col items-center rounded-2xl bg-white/10 py-4 ring-1 ring-white/15">
              <p className="font-display text-4xl font-black text-rose-300">
                <CountUp value={s.stat_b.value} />
              </p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-white/60">
                {s.stat_b.label}
              </p>
            </div>
          </div>
          {s.note && <p className="mt-8 max-w-xs text-center text-xs text-white/50">{s.note}</p>}
        </div>
      );
    }
    case "duo": {
      const [a, b] = s.items;
      const bad = s.key === "duo_worst";
      return (
        <div className="flex w-full flex-col items-center">
          <p className="animate-pop-in text-5xl">{s.icon}</p>
          <h2 className="mt-3 text-center font-display text-xl font-bold text-white">{s.title}</h2>
          <div className="mt-8 flex items-center gap-3">
            <div className="animate-rise-in flex flex-col items-center">
              <Avatar name={a.name} size="lg" />
              <p className="mt-2 max-w-[6.5rem] text-sm font-semibold text-white">{compactLabel(a)}</p>
            </div>
            <span className={`text-3xl ${bad ? "" : "animate-pulse"}`}>{bad ? "💔" : "🤝"}</span>
            <div
              className="animate-rise-in flex flex-col items-center"
              style={{ animationDelay: "120ms", animationFillMode: "both" }}
            >
              <Avatar name={b.name} size="lg" />
              <p className="mt-2 max-w-[6.5rem] text-sm font-semibold text-white">{compactLabel(b)}</p>
            </div>
          </div>
          <p
            className={`mt-6 font-display text-6xl font-black tabular-nums drop-shadow-lg ${
              bad ? "text-rose-300" : "text-pitch-300"
            }`}
          >
            <CountUp value={s.value} suffix="%" decimals={Number.isInteger(s.value) ? 0 : 1} />
          </p>
          <p className="mt-1 text-sm font-medium uppercase tracking-wide text-white/70">
            vitórias em {s.games} jogos juntos
          </p>
          {s.note && <p className="mt-8 max-w-xs text-center text-xs text-white/50">{s.note}</p>}
        </div>
      );
    }
    case "match": {
      const m = s.items[0];
      const [a, b] = m.score.split("x").map((n) => n.trim());
      return (
        <div className="flex w-full flex-col items-center text-center">
          <p className="animate-pop-in text-5xl">{s.icon}</p>
          <h2 className="mt-2 font-display text-xl font-bold text-white">{s.title}</h2>
          <MatchPhoto
            date={m.date}
            className="mt-4 aspect-[8/5] w-full max-w-[280px] animate-pop-in rounded-2xl object-cover shadow-xl ring-1 ring-white/20"
          />
          <div className="mt-4 flex animate-pop-in items-center gap-3 rounded-3xl bg-white/10 px-5 py-3 ring-1 ring-white/15">
            <span className="font-display text-5xl font-black text-white">{a}</span>
            <span className="text-xl font-bold text-white/40">×</span>
            <span className="font-display text-5xl font-black text-white">{b}</span>
          </div>
          <p className="mt-3 text-sm text-white/70">
            {formatDate(m.date, lang)} · {m.players} jogadores
          </p>
          <p className="mt-1 text-xs uppercase tracking-wide text-white/50">
            {s.value} {s.unit}
          </p>
          {m.top_scorers?.length > 0 && (
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {m.top_scorers.map((p, i) => (
                <div
                  key={p.player}
                  className="flex animate-rise-in items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/10"
                  style={{ animationDelay: `${i * 90}ms`, animationFillMode: "both" }}
                >
                  <Avatar name={p.name} size="sm" />
                  <span className="text-xs font-semibold text-white">{compactLabel(p)}</span>
                  <span className="text-xs font-bold text-white/70">⚽{p.goals}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }
    case "roster": {
      return (
        <div className="flex w-full flex-col items-center">
          <p className="animate-pop-in text-5xl">{s.icon}</p>
          <h2 className="mt-3 text-center font-display text-xl font-bold text-white">{s.title}</h2>
          <div className="mt-7 flex flex-wrap justify-center gap-5">
            {s.items.map((it, i) => (
              <div
                key={it.player}
                className="flex animate-rise-in flex-col items-center"
                style={{ animationDelay: `${i * 120}ms`, animationFillMode: "both" }}
              >
                <Avatar name={it.name} size="lg" />
                <p className="mt-2 max-w-[6.5rem] text-center text-sm font-semibold text-white">
                  {compactLabel(it)}
                </p>
              </div>
            ))}
          </div>
          {s.note && <p className="mt-8 max-w-xs text-center text-xs text-white/50">{s.note}</p>}
        </div>
      );
    }
    case "family": {
      return (
        <div className="flex w-full flex-col items-center">
          <p className="animate-pop-in text-5xl">{s.icon}</p>
          <h2 className="mt-3 text-center font-display text-xl font-bold text-white">{s.title}</h2>
          <div className="mt-6 flex w-full flex-col gap-3">
            {s.items.map((pair, i) => (
              <div
                key={pair.parent.player}
                className="animate-rise-in rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/15"
                style={{ animationDelay: `${i * 140}ms`, animationFillMode: "both" }}
              >
                <div className="flex items-center justify-center gap-5">
                  <div className="flex flex-col items-center">
                    <Avatar name={pair.parent.name} size="md" />
                    <p className="mt-1 max-w-[5.5rem] text-center text-xs font-semibold text-white">
                      {compactLabel(pair.parent)}
                    </p>
                  </div>
                  <div className="flex flex-col items-center">
                    <Avatar name={pair.child.name} size="md" />
                    <p className="mt-1 max-w-[5.5rem] text-center text-xs font-semibold text-white">
                      {compactLabel(pair.child)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex justify-center gap-6 border-t border-white/10 pt-3">
                  <div className="flex flex-col items-center">
                    <p className="font-display text-xl font-black tabular-nums text-pitch-300">
                      <CountUp value={pair.games_together} />
                    </p>
                    <p className="text-[0.55rem] font-medium uppercase tracking-wide text-white/60">jogos juntos</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <p className="font-display text-xl font-black tabular-nums text-white">
                      <CountUp value={pair.goals_total} />
                    </p>
                    <p className="text-[0.55rem] font-medium uppercase tracking-wide text-white/60">gols somados</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <p className="font-display text-xl font-black tabular-nums text-white">
                      <CountUp value={pair.assists_total} />
                    </p>
                    <p className="text-[0.55rem] font-medium uppercase tracking-wide text-white/60">
                      assist. somadas
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }
    case "joke": {
      const it = s.items[0];
      return (
        <div className="flex w-full flex-col items-center text-center">
          <p className="animate-pop-in text-5xl">{s.icon}</p>
          <h2 className="mt-3 font-display text-xl font-bold text-white">{s.title}</h2>
          <div className="mt-5">
            <Winner item={it} unit={s.unit} />
          </div>
          {s.note && <p className="mt-8 max-w-xs text-sm text-white/70">{s.note}</p>}
        </div>
      );
    }
    default:
      return null;
  }
}

function ProgressBar({ count, index, duration, playKey }) {
  return (
    <div className="flex gap-1.5 px-3 pt-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
          <div
            key={i === index ? playKey : undefined}
            className="h-full rounded-full bg-white"
            style={
              i < index
                ? { width: "100%" }
                : i > index
                ? { width: "0%" }
                : { animation: `retro-fill ${duration}ms linear forwards` }
            }
          />
        </div>
      ))}
    </div>
  );
}

// How long a press has to be held before it counts as "hold to pause"
// rather than a tap (matches the Instagram Stories feel).
const HOLD_MS = 180;
// Minimum drag distance (px) before a tap is instead treated as an
// accidental drag (ignored) or, if mostly downward, a close gesture.
const DRAG_THRESHOLD = 10;
const SWIPE_CLOSE_THRESHOLD = 90;

export default function Retrospective() {
  const navigate = useNavigate();
  const { data, error, loading } = useApi(api.retrospective);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);
  const gestureRef = useRef({ startX: 0, startY: 0, active: false, holding: false, holdTimer: null });
  const slides = data?.slides || [];
  const count = slides.length;

  const goTo = (i) => setIndex(Math.max(0, Math.min(count - 1, i)));
  const next = () => (index >= count - 1 ? navigate("/") : goTo(index + 1));
  const prev = () => goTo(index - 1);
  const duration = DURATION_OVERRIDES[slides[index]?.key] || SLIDE_MS;

  function clearHoldTimer() {
    const g = gestureRef.current;
    if (g.holdTimer) {
      clearTimeout(g.holdTimer);
      g.holdTimer = null;
    }
  }

  // Single gesture layer for the whole card: resolves a tap into prev/next,
  // a hold into pause-without-navigating, and a mostly-downward drag into
  // closing — the same three gestures a real stories viewer supports.
  function onGesturePointerDown(e) {
    const g = gestureRef.current;
    g.startX = e.clientX;
    g.startY = e.clientY;
    g.active = true;
    g.holding = false;
    clearHoldTimer();
    g.holdTimer = setTimeout(() => {
      g.holding = true;
      setPaused(true);
    }, HOLD_MS);
  }

  function onGesturePointerMove(e) {
    const g = gestureRef.current;
    if (!g.active || g.holding) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    if (Math.hypot(dx, dy) > DRAG_THRESHOLD) clearHoldTimer();
  }

  function onGesturePointerUp(e) {
    const g = gestureRef.current;
    if (!g.active) return;
    clearHoldTimer();
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    const wasHolding = g.holding;
    g.active = false;
    g.holding = false;
    setPaused(false);

    if (dy > SWIPE_CLOSE_THRESHOLD && Math.abs(dy) > Math.abs(dx)) {
      navigate("/");
      return;
    }
    if (wasHolding) return;
    if (Math.hypot(dx, dy) > DRAG_THRESHOLD) return;

    const rect = e.currentTarget.getBoundingClientRect();
    if (e.clientX - rect.left < rect.width / 3) prev();
    else next();
  }

  function onGesturePointerCancel() {
    const g = gestureRef.current;
    clearHoldTimer();
    g.active = false;
    g.holding = false;
    setPaused(false);
  }

  useEffect(() => {
    if (!count || paused) return;
    timerRef.current = setTimeout(next, duration);
    return () => clearTimeout(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, count, paused, duration]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") navigate("/");
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, count]);

  const current = slides[index];
  const t = useMemo(() => theme(current?.key), [current?.key]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <style>{`@keyframes retro-fill { from { width: 0% } to { width: 100% } }`}</style>
      <div
        className={`relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-br text-white sm:h-[88vh] sm:max-h-[820px] sm:w-[420px] sm:rounded-[2rem] sm:shadow-2xl sm:ring-1 sm:ring-white/10 ${t.bg}`}
      >
        <Blobs colors={t.blobs} />

        {/* Above the gesture layer so it stays reliably clickable/tappable. */}
        <button
          onClick={() => navigate("/")}
          aria-label="Fechar"
          className="absolute right-3 top-3 z-40 flex h-9 w-9 items-center justify-center rounded-full bg-black/30 text-xl text-white/90 backdrop-blur hover:bg-black/50"
        >
          ✕
        </button>

        {count > 0 && (
          <div className="relative z-20 pointer-events-none">
            <ProgressBar count={count} index={index} duration={duration} playKey={`${index}`} />
          </div>
        )}

        {loading && (
          <div className="relative z-20 flex flex-1 items-center justify-center text-white/60">
            Carregando…
          </div>
        )}
        {error && (
          <div className="relative z-20 flex flex-1 flex-col items-center justify-center gap-2 px-8 text-center text-white/70">
            <p>Não foi possível carregar a retrospectiva.</p>
            <p className="text-xs text-white/40">{error}</p>
          </div>
        )}

        {/* Purely visual — all interaction goes through the gesture layer below. */}
        {current && (
          <div
            key={index}
            className="pointer-events-none relative z-20 flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-6"
          >
            <SlideBody s={current} />
          </div>
        )}

        {/* Single gesture layer: tap left third = previous, tap rest = next,
            hold = pause, swipe down = close (same conventions as IG stories). */}
        {count > 0 && (
          <div
            className="absolute inset-0 z-30 select-none"
            style={{ touchAction: "none" }}
            onPointerDown={onGesturePointerDown}
            onPointerMove={onGesturePointerMove}
            onPointerUp={onGesturePointerUp}
            onPointerCancel={onGesturePointerCancel}
          />
        )}
      </div>
    </div>
  );
}
