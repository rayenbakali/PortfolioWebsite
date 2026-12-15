import { useEffect, useRef, useState } from "react";
import { CROP, ROVER, WEED, drawSprite } from "./sprites";

const H = 64; // logical height in pixels
const GROUND = 50; // y of the soil line
const SPACING = 12; // distance between plants
const SPEED = 20; // logical px per second
const LASER_COL = 16;
const LASER_ROW = 13;

// Deterministic pseudo-random per index, so the endless field is stable.
const rand = (i, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const plantAt = (i) => (rand(i) < 0.28 ? "weed" : "crop");

export default function FieldScene() {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [zapped, setZapped] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0;
    let scale = 3;
    const resize = () => {
      scale = wrap.clientWidth >= 700 ? 3 : 2;
      W = Math.ceil(wrap.clientWidth / scale);
      canvas.width = W;
      canvas.height = H;
      canvas.style.width = `${W * scale}px`;
      canvas.style.height = `${H * scale}px`;
      wrap.style.height = `${H * scale}px`;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const state = { scroll: 0, t: 0, laser: 0, gone: new Set(), particles: [], count: 0 };

    const hill = (x, salt, amp, base) => {
      // stepped, smooth-ish hills from blended noise
      const i = Math.floor(x / 24);
      const f = (x % 24) / 24;
      const a = rand(i, salt);
      const b = rand(i + 1, salt);
      return Math.round(base - amp * (a + (b - a) * (f * f * (3 - 2 * f))));
    };

    const drawWindmill = (x, y, angle) => {
      ctx.fillStyle = "#171338";
      for (let r = 0; r < 12; r++) {
        const w = 2 + Math.floor(r / 3);
        ctx.fillRect(x - Math.floor(w / 2), y - 12 + r, w, 1);
      }
      ctx.fillRect(x - 2, y - 15, 4, 3);
      for (let k = 0; k < 4; k++) {
        const a = angle + (k * Math.PI) / 2;
        for (let r = 1; r <= 8; r++) {
          ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y - 14 + Math.sin(a) * r), 1, 1);
        }
      }
    };

    const draw = () => {
      const s = state;
      ctx.clearRect(0, 0, W, H);

      // far hills with windmills
      const far = s.scroll * 0.15;
      ctx.fillStyle = "#251e55";
      for (let x = 0; x < W; x++) {
        const y = hill(x + far, 1, 10, GROUND - 8);
        ctx.fillRect(x, y, 1, GROUND - y);
      }
      const millEvery = 260;
      for (let m = Math.floor(far / millEvery) - 1; m * millEvery - far < W + 20; m++) {
        const wx = m * millEvery + 90;
        const x = Math.round(wx - far);
        drawWindmill(x, hill(wx, 1, 10, GROUND - 8) + 1, s.t * 0.8 + m);
      }

      // near hills
      const near = s.scroll * 0.35;
      ctx.fillStyle = "#30276a";
      for (let x = 0; x < W; x++) {
        const y = hill(x + near, 2, 6, GROUND - 1);
        ctx.fillRect(x, y, 1, GROUND - y);
      }

      // soil
      ctx.fillStyle = "#4a2f22";
      ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = "#2f9e44";
      ctx.fillRect(0, GROUND, W, 1);
      ctx.fillStyle = "#5b3a29";
      const off = Math.floor(s.scroll) % 8;
      for (let x = -off; x < W; x += 8) {
        ctx.fillRect(x + 2, GROUND + 4, 2, 1);
        ctx.fillRect(x + 6, GROUND + 9, 1, 1);
        ctx.fillRect(x + 1, GROUND + 12, 2, 1);
      }

      // plants
      const first = Math.floor(s.scroll / SPACING) - 1;
      for (let i = first; (i * SPACING) - s.scroll < W + SPACING; i++) {
        const x = Math.round(i * SPACING - s.scroll);
        if (plantAt(i) === "weed") {
          if (s.gone.has(i)) {
            ctx.fillStyle = "#1e1410";
            ctx.fillRect(x + 2, GROUND - 1, 4, 1);
            ctx.fillRect(x + 3, GROUND, 2, 1);
          } else drawSprite(ctx, WEED, x, GROUND - 8, 1);
        } else drawSprite(ctx, CROP, x, GROUND - 7, 1);
      }

      // rover
      const rx = Math.round(W * 0.28);
      const bob = Math.floor(s.t * 4) % 2;
      const ry = GROUND - ROVER.length + 1;
      drawSprite(ctx, ROVER.slice(0, 17), rx, ry - bob, 1);
      drawSprite(ctx, ROVER.slice(17), rx, ry + 17, 1);

      if (s.laser > 0) {
        const lx = rx + LASER_COL;
        ctx.fillStyle = "#ff4d6d";
        ctx.fillRect(lx - 1, ry + LASER_ROW + 1 - bob, 3, GROUND - (ry + LASER_ROW) - 2 + bob);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(lx, ry + LASER_ROW + 1 - bob, 1, GROUND - (ry + LASER_ROW) - 2 + bob);
      }

      for (const p of s.particles) {
        ctx.fillStyle = p.c;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
      }
    };

    const step = (dt) => {
      const s = state;
      s.t += dt;
      s.scroll += SPEED * dt;
      s.laser = Math.max(0, s.laser - dt);

      const lx = Math.round(W * 0.28) + LASER_COL;
      const i = Math.round((lx - 4 + s.scroll) / SPACING);
      const center = i * SPACING - s.scroll + 4;
      if (plantAt(i) === "weed" && !s.gone.has(i) && Math.abs(center - lx) < 1) {
        s.gone.add(i);
        s.laser = 0.25;
        s.count += 1;
        setZapped(s.count);
        for (let k = 0; k < 10; k++) {
          s.particles.push({
            x: lx,
            y: GROUND - 4,
            vx: (Math.random() - 0.5) * 30,
            vy: -Math.random() * 30,
            life: 0.5,
            c: k % 3 ? "#b65cff" : "#ffc53d",
          });
        }
      }
      for (const g of s.gone) if (g * SPACING - s.scroll < -20) s.gone.delete(g);

      for (const p of s.particles) {
        p.x += p.vx * dt - SPEED * dt;
        p.y += p.vy * dt;
        p.vy += 60 * dt;
        p.life -= dt;
      }
      s.particles = s.particles.filter((p) => p.life > 0);
    };

    if (reduced) {
      draw();
      return () => ro.disconnect();
    }

    let raf = 0;
    let last = 0;
    const loop = (now) => {
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };

    // Only animate while the scene is on screen.
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (entry.isIntersecting) raf = requestAnimationFrame(loop);
    });
    io.observe(wrap);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <div className="field-scene" ref={wrapRef}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <div className="field-hud">
        <span>
          WEEDS ZAPPED <span className="amber">{String(zapped).padStart(4, "0")}</span>
        </span>
        <a href="#arcade" className="field-play">
          YOUR TURN &gt;
        </a>
      </div>
    </div>
  );
}
