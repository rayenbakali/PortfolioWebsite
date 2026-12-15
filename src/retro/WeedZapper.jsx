import { useCallback, useEffect, useRef, useState } from "react";
import { BOSS, CAPSULE, CROP, HEART, PALETTE, ROVER_TOP, ROVER_TOP_2, THISTLE, WEED, drawSprite } from "./sprites";
import { Sprite } from "./Sprite";
import { useGame } from "./game";

const W = 192;
const H = 160;
const LANES = 6;
const LANE_W = W / LANES;
const ROBOT_Y = H - 30; // top of the bird's-eye rover sprite (32×26)
const BEAM_FROM = ROBOT_Y + 1; // laser emitter at the front of the rover
const MAX_HP = 3;
const WEEDS_PER_LEVEL = 12;
const BEST_KEY = "rb-zapper-best";

// Shoot a capsule to collect it.
const POWERS = {
  wide: { letter: "W", color: "#3fd0ff", label: "WIDE LASER", duration: 8 },
  slow: { letter: "T", color: "#ffc53d", label: "SLOW-MO", duration: 6 },
  shield: { letter: "S", color: "#6cff5a", label: "SHIELD" },
  heal: { letter: "+", color: "#ff4d6d", label: "+1 HP" },
};
const POWER_KEYS = Object.keys(POWERS);
const capsulePalettes = Object.fromEntries(
  POWER_KEYS.map((k) => [k, { ...PALETTE, X: POWERS[k].color }])
);

const SPRITES = { weed: WEED, thistle: THISTLE, crop: CROP };

function newState() {
  return {
    lane: 2,
    entities: [],
    particles: [],
    texts: [],
    beams: [],
    score: 0,
    hp: MAX_HP,
    level: 1,
    zapped: 0,
    combo: 0,
    elapsed: 0,
    spawnIn: 0,
    scroll: 0,
    cooldown: 0,
    shake: 0,
    banner: { text: "LEVEL 1", life: 1.4 },
    wide: 0,
    slow: 0,
    shield: false,
    bossesBeaten: 0,
  };
}

const multiplier = (combo) => Math.min(4, 1 + Math.floor(combo / 5));

export default function WeedZapper() {
  const { unlock, sfx } = useGame();
  const canvasRef = useRef(null);
  const stateRef = useRef(newState());
  const [status, setStatus] = useState("idle");
  const [hud, setHud] = useState({ score: 0, hp: MAX_HP, level: 1, combo: 0 });
  const [best, setBest] = useState(() => Number(localStorage.getItem(BEST_KEY)) || 0);
  const [lastRun, setLastRun] = useState(null);

  const start = useCallback(() => {
    stateRef.current = newState();
    setHud({ score: 0, hp: MAX_HP, level: 1, combo: 0 });
    setStatus("playing");
    sfx(880, 0.12);
    canvasRef.current?.parentElement?.focus({ preventScroll: true });
  }, [sfx]);

  const move = useCallback(
    (dir) => {
      const s = stateRef.current;
      s.lane = Math.max(0, Math.min(LANES - 1, s.lane + dir));
      sfx(330, 0.03);
    },
    [sfx]
  );

  const fire = useCallback(() => {
    const s = stateRef.current;
    if (s.cooldown > 0) return;
    s.cooldown = 0.22;

    const lanes = s.wide > 0 ? [s.lane - 1, s.lane, s.lane + 1].filter((l) => l >= 0 && l < LANES) : [s.lane];
    let hitAnything = false;

    const burst = (x, y, color, n = 10) => {
      for (let i = 0; i < n; i++) {
        s.particles.push({ x, y, vx: (Math.random() - 0.5) * 100, vy: (Math.random() - 0.8) * 100, life: 0.45, color });
      }
    };
    const say = (x, y, text, color, life = 0.7) => s.texts.push({ x, y, text, color, life });

    for (const lane of lanes) {
      const x = lane * LANE_W + LANE_W / 2;
      let target = null;
      for (const e of s.entities) {
        if (!e.alive || e.y >= ROBOT_Y) continue;
        if (e.lane === lane && (!target || e.y > target.y)) target = e;
      }
      const height = target?.type === "boss" ? 32 : 16;
      s.beams.push({ x, toY: target ? target.y + height - 4 : 0, life: 0.09, color: s.wide > 0 ? "#3fd0ff" : "#ff4d6d" });
      if (!target) continue;
      hitAnything = true;
      const ty = target.y + height / 2;

      if (target.type === "weed" || target.type === "thistle" || target.type === "boss") {
        target.hp -= 1;
        if (target.hp > 0) {
          burst(x, ty, "#ffffff", 4);
          say(x, target.y, target.type === "boss" ? `${target.hp}` : "HIT", "#ffffff", 0.4);
          sfx(600, 0.04);
          continue;
        }
        target.alive = false;
        s.combo += 1;
        const base = target.type === "boss" ? 100 : target.type === "thistle" ? 20 : 10;
        const pts = base * multiplier(s.combo);
        s.score += pts;
        say(x, target.y, `+${pts}`, "#6cff5a");
        burst(x, ty, target.type === "thistle" ? "#ff4d6d" : "#b65cff", target.type === "boss" ? 40 : 10);
        sfx(target.type === "boss" ? 1400 : 990, target.type === "boss" ? 0.3 : 0.06);

        if (target.type === "boss") {
          s.bossesBeaten += 1;
          s.shake = 0.4;
          s.banner = { text: "BOSS DEFEATED!", life: 1.6 };
          unlock("boss");
        } else {
          s.zapped += 1;
          if (s.zapped % WEEDS_PER_LEVEL === 0) {
            s.level += 1;
            s.banner = { text: s.level % 3 === 0 ? "!! BOSS WEED !!" : `LEVEL ${s.level}`, life: 1.4 };
            sfx(1046, 0.15);
            if (s.level % 3 === 0) {
              s.entities.push({ type: "boss", lane: Math.floor(Math.random() * LANES), y: -32, hp: 8 + s.level, maxHp: 8 + s.level, alive: true, moveIn: 0.8 });
            }
          }
          if (Math.random() < 0.12) {
            const kind = POWER_KEYS[Math.floor(Math.random() * POWER_KEYS.length)];
            s.entities.push({ type: "power", kind, lane: target.lane, y: target.y - 18, hp: 1, alive: true });
          }
        }
      } else if (target.type === "power") {
        target.alive = false;
        const p = POWERS[target.kind];
        if (target.kind === "wide") s.wide = p.duration;
        if (target.kind === "slow") s.slow = p.duration;
        if (target.kind === "shield") s.shield = true;
        if (target.kind === "heal") s.hp = Math.min(MAX_HP, s.hp + 1);
        say(x, target.y, p.label, p.color, 1);
        burst(x, ty, p.color, 14);
        [660, 880, 1100].forEach((f, i) => setTimeout(() => sfx(f, 0.06), i * 60));
      } else {
        target.alive = false;
        s.combo = 0;
        s.score = Math.max(0, s.score - 15);
        s.shake = 0.2;
        say(x, target.y, "CROP! -15", "#ff4d6d", 0.8);
        burst(x, ty, "#2f9e44");
        sfx(140, 0.2, "sawtooth");
      }
    }
    if (!hitAnything) sfx(1200, 0.04);
  }, [sfx, unlock]);

  // Keyboard controls, active only while a round runs.
  useEffect(() => {
    if (status !== "playing") return;
    const onKey = (e) => {
      if (document.querySelector(".terminal")) return;
      const k = e.key;
      if (k === "ArrowLeft" || k === "a" || k === "A") move(-1);
      else if (k === "ArrowRight" || k === "d" || k === "D") move(1);
      else if (k === " " || k === "ArrowUp" || k === "w" || k === "W") fire();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [status, move, fire]);

  // Game loop.
  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    let raf;
    let last = performance.now();

    const text = (str, x, y, color, size = 8) => {
      ctx.font = `${size}px 'Press Start 2P', monospace`;
      ctx.fillStyle = "#14112b";
      ctx.fillText(str, x + 1, y + 1);
      ctx.fillStyle = color;
      ctx.fillText(str, x, y);
    };

    const draw = () => {
      const s = stateRef.current;
      ctx.save();
      if (s.shake > 0) ctx.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 4);

      ctx.fillStyle = s.slow > 0 ? "#4a3a46" : "#5b3a29";
      ctx.fillRect(-4, -4, W + 8, H + 8);
      for (let i = 1; i < LANES; i++) {
        ctx.fillStyle = "#47291c";
        ctx.fillRect(i * LANE_W - 1, 0, 2, H);
      }
      ctx.fillStyle = "#6e4a35";
      for (let y = -16; y < H; y += 16) {
        const yy = Math.floor(y + (s.scroll % 16));
        for (let l = 0; l < LANES; l++) ctx.fillRect(l * LANE_W + 6 + ((y / 16) % 2 ? 12 : 0), yy, 2, 2);
      }

      for (const e of s.entities) {
        if (!e.alive) continue;
        const y = Math.floor(e.y);
        if (e.type === "boss") {
          drawSprite(ctx, BOSS, e.lane * LANE_W, y, 2);
          ctx.fillStyle = "#14112b";
          ctx.fillRect(e.lane * LANE_W, y - 5, 32, 4);
          ctx.fillStyle = "#ff4d6d";
          ctx.fillRect(e.lane * LANE_W + 1, y - 4, Math.round((30 * e.hp) / e.maxHp), 2);
        } else if (e.type === "power") {
          drawSprite(ctx, CAPSULE, e.lane * LANE_W + 8, y, 2, capsulePalettes[e.kind]);
          ctx.textAlign = "center";
          text(POWERS[e.kind].letter, e.lane * LANE_W + 16, y + 12, "#14112b", 6);
        } else {
          drawSprite(ctx, SPRITES[e.type], e.lane * LANE_W + 8, y, 2);
          if (e.type === "thistle" && e.hp === 1) {
            ctx.fillStyle = "rgba(255,255,255,0.35)";
            ctx.fillRect(e.lane * LANE_W + 8, y, 16, 16);
          }
        }
      }

      for (const b of s.beams) {
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x - 2, b.toY, 4, BEAM_FROM - b.toY);
        ctx.fillStyle = "#fff";
        ctx.fillRect(b.x - 1, b.toY, 2, BEAM_FROM - b.toY);
      }

      if (s.shield) {
        ctx.strokeStyle = "#6cff5a";
        ctx.lineWidth = 2;
        ctx.strokeRect(s.lane * LANE_W + 1, ROBOT_Y - 1, 30, 27);
      }
      // treads roll while driving
      const rolling = status === "playing" && Math.floor(s.scroll / 2) % 2;
      drawSprite(ctx, rolling ? ROVER_TOP_2 : ROVER_TOP, s.lane * LANE_W, ROBOT_Y, 1);

      for (const p of s.particles) {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), 2, 2);
      }

      ctx.textAlign = "center";
      for (const t of s.texts) text(t.text, t.x, t.y, t.color);

      ctx.textAlign = "left";
      let py = 12;
      if (s.wide > 0) {
        text(`WIDE ${Math.ceil(s.wide)}`, 4, py, "#3fd0ff", 6);
        py += 9;
      }
      if (s.slow > 0) text(`SLOW ${Math.ceil(s.slow)}`, 4, py, "#ffc53d", 6);

      if (s.banner) {
        ctx.textAlign = "center";
        text(s.banner.text, W / 2, H / 2 - 10, s.banner.text.includes("BOSS") ? "#ff4d6d" : "#ffc53d", 10);
      }
      ctx.restore();
    };

    const tick = (now) => {
      const realDt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (status === "playing") {
        const dt = s.slow > 0 ? realDt * 0.5 : realDt;
        s.elapsed += dt;
        const speed = 30 + s.level * 7;
        s.scroll += speed * dt;
        s.cooldown = Math.max(0, s.cooldown - realDt);
        s.shake = Math.max(0, s.shake - realDt);
        s.wide = Math.max(0, s.wide - realDt);
        s.slow = Math.max(0, s.slow - realDt);
        if (s.banner && (s.banner.life -= realDt) <= 0) s.banner = null;

        const bossAlive = s.entities.some((e) => e.type === "boss" && e.alive);
        s.spawnIn -= dt;
        if (s.spawnIn <= 0) {
          const interval = Math.max(0.32, 0.95 - s.level * 0.07);
          s.spawnIn = bossAlive ? interval * 1.8 : interval;
          const r = Math.random();
          const thistleChance = s.level >= 2 ? Math.min(0.25, 0.08 * (s.level - 1)) : 0;
          const type = r < thistleChance ? "thistle" : r < 0.52 ? "weed" : "crop";
          s.entities.push({
            lane: Math.floor(Math.random() * LANES),
            y: -16,
            type,
            hp: type === "thistle" ? 2 : 1,
            alive: true,
          });
        }

        const lose = (n, x, label) => {
          if (s.shield) {
            s.shield = false;
            s.texts.push({ x, y: H - 6, text: "BLOCKED", color: "#6cff5a", life: 0.8 });
            sfx(500, 0.1);
            return;
          }
          s.hp -= n;
          s.combo = 0;
          s.shake = 0.25;
          s.texts.push({ x, y: H - 6, text: label, color: "#ffc53d", life: 0.8 });
          sfx(110, 0.25, "triangle");
        };

        for (const e of s.entities) {
          if (e.type === "boss") {
            e.y += speed * 0.35 * dt;
            e.moveIn -= dt;
            if (e.moveIn <= 0) {
              e.moveIn = 0.7;
              e.lane = Math.max(0, Math.min(LANES - 1, e.lane + (Math.random() < 0.5 ? -1 : 1)));
            }
            if (e.alive && e.y > ROBOT_Y) {
              e.alive = false;
              lose(2, e.lane * LANE_W + 16, "BOSS ESCAPED!");
            }
            continue;
          }
          e.y += speed * dt;
          if (e.alive && (e.type === "weed" || e.type === "thistle") && e.y > ROBOT_Y + 14) {
            e.alive = false;
            lose(1, e.lane * LANE_W + LANE_W / 2, "MISSED!");
          }
        }
        s.entities = s.entities.filter((e) => e.alive && e.y < H + 16);

        for (const b of s.beams) b.life -= realDt;
        s.beams = s.beams.filter((b) => b.life > 0);
        for (const p of s.particles) {
          p.x += p.vx * realDt;
          p.y += p.vy * realDt;
          p.vy += 160 * realDt;
          p.life -= realDt;
        }
        s.particles = s.particles.filter((p) => p.life > 0);
        for (const t of s.texts) {
          t.y -= 20 * realDt;
          t.life -= realDt;
        }
        s.texts = s.texts.filter((t) => t.life > 0);

        setHud((h) =>
          h.score !== s.score || h.hp !== s.hp || h.level !== s.level || h.combo !== s.combo
            ? { score: s.score, hp: s.hp, level: s.level, combo: s.combo }
            : h
        );

        if (s.hp <= 0) {
          setStatus("over");
          setLastRun({ score: s.score, level: s.level, bosses: s.bossesBeaten, newBest: s.score > best });
          sfx(220, 0.4, "triangle");
          if (s.score >= 100) unlock("zapper");
          if (s.score > best) {
            localStorage.setItem(BEST_KEY, String(s.score));
            setBest(s.score);
          }
        }
      }

      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [status, sfx, unlock, best]);

  const mult = multiplier(hud.combo);

  return (
    <div className="zapper">
      <div className="zapper-hud">
        <span>SCORE {String(hud.score).padStart(5, "0")}</span>
        <span className="zapper-hp" aria-label={`${hud.hp} lives`}>
          {Array.from({ length: MAX_HP }, (_, i) => (
            <Sprite key={i} map={HEART} size={14} className={i < hud.hp ? "" : "lost"} />
          ))}
        </span>
        <span>LV {hud.level}</span>
        <span className={mult > 1 ? "green" : "dim"}>×{mult}</span>
        <span className="amber">HI {String(best).padStart(5, "0")}</span>
      </div>

      <div className="zapper-screen" tabIndex={0} aria-label="Weed Zapper game">
        <canvas ref={canvasRef} width={W} height={H} />
        {status !== "playing" && (
          <div className="zapper-overlay">
            {status === "over" && lastRun ? (
              <>
                <p className="px-title">GAME OVER</p>
                <p>
                  SCORE <span className="green">{lastRun.score}</span> · LEVEL {lastRun.level}
                  {lastRun.bosses > 0 && ` · ${lastRun.bosses} BOSS${lastRun.bosses > 1 ? "ES" : ""}`}
                </p>
                {lastRun.newBest && <p className="amber">NEW HIGH SCORE!</p>}
              </>
            ) : (
              <>
                <p className="px-title">WEED ZAPPER</p>
                <p>Laser the weeds. Spare the lettuce.</p>
                <ul className="zapper-legend">
                  <li><Sprite map={WEED} size={16} /> weed +10</li>
                  <li><Sprite map={THISTLE} size={16} /> thistle, 2 hits</li>
                  <li><Sprite map={CROP} size={16} /> crop, don&apos;t!</li>
                  <li><Sprite map={CAPSULE} size={16} palette={capsulePalettes.wide} /> power-up, shoot it</li>
                </ul>
                <p className="dim">← → move · SPACE fire · combos multiply · boss every 3rd level</p>
              </>
            )}
            <button className="px-btn px-btn-green" onClick={start}>
              {status === "over" ? "▶ RETRY" : "▶ PLAY"}
            </button>
          </div>
        )}
      </div>

      <div className="zapper-pad" aria-hidden={status !== "playing"}>
        <button className="px-btn" onPointerDown={() => move(-1)} disabled={status !== "playing"}>
          ◀
        </button>
        <button className="px-btn px-btn-red" onPointerDown={fire} disabled={status !== "playing"}>
          ZAP
        </button>
        <button className="px-btn" onPointerDown={() => move(1)} disabled={status !== "playing"}>
          ▶
        </button>
      </div>
    </div>
  );
}
