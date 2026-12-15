import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  achievements,
  education,
  experiences,
  links,
  partners,
  projects,
  services,
} from "../config/data";
import { Sprite } from "./Sprite";
import { BOOK, COIN, ENGINEER, ENVELOPE, HEART, LOCK, MONITOR, PHONE, ROBOT, TROPHY } from "./sprites";
import { ACHIEVEMENTS, GameContext, LEVEL, blip } from "./game";
import WeedZapper from "./WeedZapper";
import Terminal from "./Terminal";
import FieldScene from "./FieldScene";
import "./retro.css";

// Character classes. Stat values are self-assessed: tune them to taste.
const CLASSES = {
  fullstack: {
    name: "FULL-STACK ENGINEER",
    color: "cyan",
    sprite: ENGINEER,
    blurb:
      "Ships product end to end: React front ends, back ends in both Python (FastAPI, Flask) and Node (Express), real-time sockets, databases, and the UI/UX that ties it together.",
    stats: [
      ["FRONTEND", 9],
      ["BACKEND", 8],
      ["UI / UX", 9],
      ["DEVOPS", 6],
    ],
    gear: ["React", "Next.js", "Python", "FastAPI", "Flask", "Node.js", "Express", "MongoDB", "MySQL", "Zustand", "Docker", "Jest", "CI/CD", "Figma"],
  },
  robotics: {
    name: "ROBOTICS ENGINEER",
    color: "green",
    sprite: ROBOT,
    blurb:
      "Builds the software between laser-weeding robots and the people who run them: ROS2 bridges, live telemetry, and control surfaces that hold up in the field.",
    stats: [
      ["ROS2", 8],
      ["REAL-TIME", 9],
      ["TELEMETRY", 8],
      ["FIELD OPS", 7],
    ],
    gear: ["ROS2", "Python", "FastAPI", "Flask", "WebSockets", "GPS/RTK", "Sensor streams", "Telemetry"],
  },
};

const ZONES = [
  { id: "player", label: "PLAYER" },
  { id: "quests", label: "QUESTS" },
  { id: "loot", label: "LOOT" },
  { id: "arcade", label: "ARCADE" },
  { id: "trophies", label: "TROPHIES" },
  { id: "contact", label: "CONTACT" },
];

const RARITY = ["LEGENDARY", "EPIC", "RARE", "RARE", "EPIC", "UNCOMMON"];
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const UNLOCK_KEY = "rb-achievements";

function useGameState() {
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(UNLOCK_KEY)) || []);
    } catch {
      return new Set();
    }
  });
  const [toasts, setToasts] = useState([]);
  const [sound, setSound] = useState(false);
  const soundRef = useRef(sound);
  soundRef.current = sound;

  const sfx = useCallback((...args) => soundRef.current && blip(...args), []);

  const toast = useCallback((title, body, kind = "zone") => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t.slice(-2), { id, title, body, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const unlock = useCallback(
    (id) => {
      setUnlocked((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev).add(id);
        localStorage.setItem(UNLOCK_KEY, JSON.stringify([...next]));
        const a = ACHIEVEMENTS.find((x) => x.id === id);
        setTimeout(() => {
          toast("ACHIEVEMENT UNLOCKED", a.name, "achievement");
          if (soundRef.current) [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.09), i * 90));
        });
        return next;
      });
    },
    [toast]
  );

  return { unlocked, toasts, sound, setSound, sfx, toast, unlock };
}

function Hud({ discovered, sound, setSound, xp, onTerminal }) {
  return (
    <header className="hud">
      <a href="#title" className="hud-logo">
        RAYEN<span className="blink-cursor">_</span>
      </a>
      <nav className="hud-nav" aria-label="Zones">
        {ZONES.map((z) => (
          <a key={z.id} href={`#${z.id}`} className={discovered.has(z.id) ? "seen" : ""}>
            {z.label}
          </a>
        ))}
      </nav>
      <div className="hud-stats">
        <span className="hud-coins" title="Zones discovered">
          <Sprite map={COIN} size={14} /> ×{String(discovered.size).padStart(2, "0")}
        </span>
        <div className="xp" title="Scroll progress">
          <span>LV{LEVEL}</span>
          <div className="xp-bar">
            <div style={{ width: `${xp}%` }} />
          </div>
        </div>
        <button className="hud-sound hud-term" onClick={onTerminal} title="Robot terminal (~)">
          &gt;_
        </button>
        <button className="hud-sound" onClick={() => setSound((s) => !s)} aria-pressed={sound}>
          {sound ? "♪ ON" : "♪ OFF"}
        </button>
      </div>
    </header>
  );
}

function TitleScreen({ onStart }) {
  return (
    <section id="title" className="title-screen">
      <div className="stars" aria-hidden="true" />
      <div className="title-inner">
        <p className="eyebrow">© {new Date().getFullYear()} · TILBURG, NL · 1 PLAYER</p>
        <h1 className="title-logo">
          <span>RAYEN</span>
          <span>BAKALI</span>
        </h1>
        <p className="title-sub">
          <span className="cyan">FULL-STACK</span> <span className="dim">×</span>{" "}
          <span className="green">ROBOTICS</span>
        </p>

        <div className="dialog">
          <p>
            <span className="amber">▶</span> I build real-time web platforms and the software that drives
            laser-weeding robots in the field. Equal parts React, ROS2, and pixel-pushing.
          </p>
        </div>

        <a href="#player" className="press-start" onClick={onStart}>
          PRESS START
        </a>
        <p className="term-hint">
          psst: press <kbd>~</kbd> to open the robot terminal
        </p>
      </div>

      <FieldScene />
    </section>
  );
}

function Zone({ id, num, title, subtitle, children }) {
  return (
    <section id={id} className="zone" data-zone={id}>
      <div className="zone-head">
        <span className="zone-num">WORLD {num}</span>
        <h2 className="zone-title">{title}</h2>
        {subtitle && <p className="zone-sub">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function StatBar({ label, value, color }) {
  return (
    <div className="stat">
      <span className="stat-label">{label}</span>
      <div className="stat-bar" role="meter" aria-valuemin={0} aria-valuemax={10} aria-valuenow={value} aria-label={label}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={i < value ? `on ${color}-bg` : ""} />
        ))}
      </div>
      <span className="stat-num">{value}</span>
    </div>
  );
}

function PlayerZone({ sfx }) {
  const [pick, setPick] = useState("fullstack");
  const cls = CLASSES[pick];

  return (
    <Zone id="player" num="1-1" title="SELECT YOUR CLASS" subtitle="Trick question. This player multiclasses.">
      <div className="class-grid">
        <div className="class-tabs" role="tablist">
          {Object.entries(CLASSES).map(([key, c]) => (
            <button
              key={key}
              role="tab"
              aria-selected={pick === key}
              className={`class-tab ${c.color} ${pick === key ? "active" : ""}`}
              onClick={() => {
                setPick(key);
                sfx(pick === key ? 440 : 660, 0.06);
              }}
            >
              <Sprite map={c.sprite} size={72} className={pick === key ? "bob" : ""} />
              <span>{c.name}</span>
            </button>
          ))}
        </div>

        <div className={`panel class-sheet ${cls.color}-edge`} role="tabpanel">
          <h3 className={`panel-title ${cls.color}`}>{cls.name}</h3>
          <p className="body">{cls.blurb}</p>
          <div className="stats">
            {cls.stats.map(([label, v]) => (
              <StatBar key={label} label={label} value={v} color={cls.color} />
            ))}
          </div>
          <p className="label">EQUIPPED</p>
          <ul className="chips">
            {cls.gear.map((g) => (
              <li key={g} className={`chip ${cls.color}-chip`}>
                {g}
              </li>
            ))}
          </ul>
        </div>

        <div className="panel player-card">
          <p className="label">PLAYER CARD</p>
          <dl>
            <div><dt>NAME</dt><dd>Rayen Bakali</dd></div>
            <div><dt>LEVEL</dt><dd>{LEVEL} <span className="dim">(yrs shipping)</span></dd></div>
            <div><dt>GUILD</dt><dd>TOR by Trabotyx</dd></div>
            <div><dt>BASE</dt><dd>Tilburg, North Brabant</dd></div>
            <div><dt>LANGS</dt><dd>EN · FR · AR</dd></div>
            <div><dt>SIDE QUEST</dt><dd>UI/UX engineer</dd></div>
          </dl>
          <div className="hearts" aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => (
              <Sprite key={i} map={HEART} size={20} />
            ))}
          </div>
        </div>
      </div>

      <p className="label moves-label">SPECIAL MOVES</p>
      <div className="moves">
        {services.map((s, i) => (
          <div key={s.title} className="panel move">
            <span className="move-key">{["A", "B", "X"][i]}</span>
            <h3 className="move-title">{s.title}</h3>
            <p className="body small">{s.description}</p>
          </div>
        ))}
      </div>
    </Zone>
  );
}

function QuestZone({ sfx }) {
  const [open, setOpen] = useState(0);
  return (
    <Zone id="quests" num="1-2" title="QUEST LOG" subtitle={`${experiences.length} quests · ${experiences.filter((e) => e.current).length} in progress`}>
      <ol className="quests">
        {experiences.map((q, i) => {
          const isOpen = open === i;
          const robotics = q.technologies.includes("ROS2");
          return (
            <li key={q.company} className={`panel quest ${robotics ? "green-edge" : "cyan-edge"}`}>
              <button
                className="quest-head"
                aria-expanded={isOpen}
                onClick={() => {
                  setOpen(isOpen ? -1 : i);
                  sfx(isOpen ? 330 : 550, 0.05);
                }}
              >
                <span className="quest-arrow">{isOpen ? "▼" : "▶"}</span>
                <span className="quest-main">
                  <span className="quest-title">{q.title}</span>
                  <span className="quest-meta">
                    {q.company} · {q.location}
                  </span>
                </span>
                <span className={`quest-status ${q.current ? "amber" : "green"}`}>
                  {q.current ? "IN PROGRESS" : "COMPLETE"}
                </span>
              </button>
              {isOpen && (
                <div className="quest-body">
                  <p className="dim small">{q.period}</p>
                  <p className="body">{q.description}</p>
                  <p className="label">OBJECTIVES</p>
                  <ul className="objectives">
                    {q.highlights.map((h) => (
                      <li key={h.label}>
                        <span className="green">[✓]</span> <strong>{h.label}.</strong> {h.text}
                      </li>
                    ))}
                  </ul>
                  <p className="label">REWARDS</p>
                  <ul className="chips">
                    {q.technologies.map((t) => (
                      <li key={t} className="chip">
                        {t}
                      </li>
                    ))}
                  </ul>
                  {q.companyUrl && (
                    <a className="px-link" href={q.companyUrl} target="_blank" rel="noopener noreferrer">
                      VISIT {q.company.toUpperCase()} &gt;
                    </a>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </Zone>
  );
}

function LootZone() {
  return (
    <Zone id="loot" num="2-1" title="INVENTORY" subtitle="Shipped projects. Hover to inspect.">
      <div className="loot-grid">
        {projects.map((p, i) => {
          const robotics = p.technologies.includes("ROS2");
          const rarity = RARITY[i] || "COMMON";
          return (
            <article key={p.title} className={`panel loot rarity-${rarity.toLowerCase()}`}>
              <div className="loot-art">
                {p.image ? (
                  <img src={p.image} alt="" loading="lazy" />
                ) : (
                  <div className="loot-placeholder">
                    <Sprite map={robotics ? ROBOT : MONITOR} size={72} />
                  </div>
                )}
                <span className="rarity">{rarity}</span>
              </div>
              <h3 className="loot-title">{p.title}</h3>
              <p className="body small">{p.description}</p>
              <ul className="chips">
                {p.technologies.map((t) => (
                  <li key={t} className={`chip ${t === "ROS2" ? "green-chip" : t === "FastAPI" ? "cyan-chip" : ""}`}>
                    {t}
                  </li>
                ))}
              </ul>
              <div className="loot-links">
                {p.liveUrl && (
                  <a className="px-link" href={p.liveUrl} target="_blank" rel="noopener noreferrer">
                    PLAY &gt;
                  </a>
                )}
                {p.githubUrl && (
                  <a className="px-link" href={p.githubUrl} target="_blank" rel="noopener noreferrer">
                    SOURCE &gt;
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </Zone>
  );
}

function ArcadeZone() {
  return (
    <Zone
      id="arcade"
      num="2-2"
      title="ARCADE"
      subtitle="My day job, as a game: a robot that lasers weeds and leaves the crops alone."
    >
      <div className="arcade">
        <div className="cabinet">
          <div className="cabinet-marquee">★ INSERT COIN ★</div>
          <WeedZapper />
        </div>
        <div className="panel arcade-notes">
          <p className="label">HOW IT REALLY WORKS</p>
          <p className="body small">
            Real laser-weeding robots spot weeds among the crops and zap them while they drive.
            I build the platform around them: the ROS2 ↔ web bridge, live telemetry in the browser, and the control
            dashboards operators use in the field.
          </p>
          <p className="body small green">Score 100+ to unlock an achievement.</p>
        </div>
      </div>
    </Zone>
  );
}

function TrophyZone({ unlocked }) {
  return (
    <Zone id="trophies" num="3-1" title="TROPHY ROOM" subtitle={`${unlocked.size}/${ACHIEVEMENTS.length} secret achievements unlocked`}>
      <div className="trophy-grid">
        {achievements.map((a) => (
          <div key={a.title} className={`panel trophy ${a.featured ? "trophy-featured" : ""}`}>
            <Sprite map={TROPHY} size={a.featured ? 56 : 40} />
            <div>
              {a.featured && <span className="trophy-badge">1ST PLACE</span>}
              <h3 className="trophy-title">{a.title}</h3>
              <p className="dim small">
                {a.detail}
                {a.date && ` · ${a.date}`}
              </p>
              {a.url && (
                <a className="px-link" href={a.url} target="_blank" rel="noopener noreferrer">
                  VERIFY &gt;
                </a>
              )}
            </div>
          </div>
        ))}
        {education.map((e) => (
          <div key={e.degree} className="panel trophy">
            <Sprite map={BOOK} size={40} />
            <div>
              <h3 className="trophy-title">{e.degree}</h3>
              <p className="dim small">
                {e.school} · {e.period}
              </p>
            </div>
          </div>
        ))}
      </div>

      <p className="label moves-label">SECRET ACHIEVEMENTS</p>
      <ul className="secret-grid">
        {ACHIEVEMENTS.map((a) => {
          const got = unlocked.has(a.id);
          return (
            <li key={a.id} className={`secret ${got ? "got" : ""}`}>
              <Sprite map={got ? TROPHY : LOCK} size={28} />
              <span className="secret-name">{got ? a.name : "???"}</span>
              <span className="dim small">{a.hint}</span>
            </li>
          );
        })}
      </ul>

      <p className="label moves-label">GUILD ALLIES</p>
      <ul className="allies">
        {partners.map((p) => (
          <li key={p.name}>
            <a href={p.url} target="_blank" rel="noopener noreferrer" title={p.name}>
              <img src={p.logo} alt={p.name} loading="lazy" />
            </a>
          </li>
        ))}
      </ul>
    </Zone>
  );
}

function ContactZone({ unlock, sfx }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const party = () => {
    unlock("network");
    sfx(784, 0.08);
  };

  const channels = [
    { label: "LINKEDIN", href: links.linkedin },
    { label: "GITHUB", href: links.github },
    { label: "UPWORK", href: links.upwork },
    { label: "BEHANCE", href: links.behance },
  ];

  return (
    <Zone id="contact" num="3-2" title="SAVE POINT" subtitle="Your progress has been saved. Want to team up?">
      <div className="panel contact">
        <p className="body">
          Open to freelance projects, robotics-adjacent product work, and full-stack roles. Tell me what you&apos;re
          building. I&apos;ll respond within a couple of days.
        </p>
        <div className="contact-main">
          <a
            className="px-btn px-btn-green big"
            href={`mailto:${links.email}`}
            onClick={() => {
              party();
              navigator.clipboard?.writeText(links.email).then(() => setCopied(true), () => {});
            }}
          >
            <Sprite map={ENVELOPE} size={20} />
            {copied ? "EMAIL COPIED!" : "SEND MESSAGE"}
          </a>
          <a className="px-btn big" href={`tel:${links.phone}`} onClick={party}>
            <Sprite map={PHONE} size={20} />
            CALL ME
          </a>
        </div>
        <div className="contact-alt">
          {channels.map((c) => (
            <a key={c.label} className="px-link" href={c.href} target="_blank" rel="noopener noreferrer" onClick={party}>
              {c.label} &gt;
            </a>
          ))}
        </div>
      </div>
    </Zone>
  );
}

export default function RetroApp() {
  const game = useGameState();
  const { unlock, toast, sfx, unlocked, toasts, sound, setSound } = game;
  const [discovered, setDiscovered] = useState(() => new Set());
  const [xp, setXp] = useState(0);
  const [cheat, setCheat] = useState(false);
  const [terminal, setTerminal] = useState(false);
  const closeTerminal = useCallback(() => setTerminal(false), []);

  // "~" or "`" toggles the terminal (outside of text fields).
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "`" && e.key !== "~") return;
      if (e.target.closest?.("input, textarea")) return;
      e.preventDefault();
      setTerminal((t) => !t);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // XP bar follows scroll progress.
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setXp(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // First visit to each zone earns a coin and a toast.
  useEffect(() => {
    const seen = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = e.target.dataset.zone;
          if (!e.isIntersecting || seen.has(id)) continue;
          seen.add(id);
          setDiscovered(new Set(seen));
          const zone = ZONES.find((z) => z.id === id);
          toast("ZONE DISCOVERED", `${zone.label} · +1 COIN`);
          sfx(988, 0.05);
          setTimeout(() => sfx(1319, 0.08), 70);
          if (seen.size === ZONES.length) unlock("explorer");
        }
      },
      { threshold: 0.25 }
    );
    document.querySelectorAll("[data-zone]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [toast, sfx, unlock]);

  // Konami code.
  useEffect(() => {
    let i = 0;
    const onKey = (e) => {
      if (e.target.closest?.("input, textarea") || document.querySelector(".terminal")) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      i = k === KONAMI[i] ? i + 1 : k === KONAMI[0] ? 1 : 0;
      if (i === KONAMI.length) {
        i = 0;
        setCheat((c) => !c);
        unlock("cheat");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [unlock]);

  const ctx = useMemo(() => ({ unlock, sfx, toast }), [unlock, sfx, toast]);

  return (
    <GameContext.Provider value={ctx}>
      <div className={`retro ${cheat ? "cheat" : ""}`}>
        <a href="#player" className="skip">
          Skip to content
        </a>
        <Hud discovered={discovered} sound={sound} setSound={setSound} xp={xp} onTerminal={() => setTerminal(true)} />
        <main>
          <TitleScreen onStart={() => { unlock("start"); sfx(880, 0.12); }} />
          <PlayerZone sfx={sfx} />
          <QuestZone sfx={sfx} />
          <LootZone />
          <ArcadeZone />
          <TrophyZone unlocked={unlocked} />
          <ContactZone unlock={unlock} sfx={sfx} />
        </main>
        <footer className="retro-footer">
          <p>THANKS FOR PLAYING</p>
          <p className="dim small">© {new Date().getFullYear()} Rayen Bakali · Built with React, pixels, and too many semicolons</p>
        </footer>

        <div className="toasts" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast toast-${t.kind}`}>
              <Sprite map={t.kind === "achievement" ? TROPHY : COIN} size={22} />
              <div>
                <p className="toast-title">{t.title}</p>
                <p className="toast-body">{t.body}</p>
              </div>
            </div>
          ))}
        </div>
        <Terminal open={terminal} onClose={closeTerminal} unlocked={unlocked} />
        <div className="crt" aria-hidden="true" />
      </div>
    </GameContext.Provider>
  );
}
