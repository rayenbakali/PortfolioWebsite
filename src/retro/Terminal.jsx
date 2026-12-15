import { useCallback, useEffect, useRef, useState } from "react";
import { experiences, links, projects, skills } from "../config/data";
import { ACHIEVEMENTS, CAREER_START, LEVEL, useGame } from "./game";

const PROMPT = "rayen@tor-bot:~$";
const ZONE_IDS = ["title", "player", "quests", "loot", "arcade", "trophies", "contact"];

const BANNER = [
  { text: "RAYEN-OS v2.6 · ROS2 bridge online · 1 operator connected", cls: "green" },
  { text: "Type 'help' to list commands. TAB completes, ↑ ↓ for history, ESC closes.", cls: "dim" },
];

const HELP = [
  ["help", "show this list"],
  ["whoami", "who's driving this robot"],
  ["neofetch", "system info, robot edition"],
  ["ls [dir]", "list files: projects, quests, skills"],
  ["cat <file>", "read about.txt or contact.txt"],
  ["open <n>", "launch project n in a new tab"],
  ["goto <zone>", ZONE_IDS.join(" · ")],
  ["play", "jump to the arcade"],
  ["ros2 node list", "running nodes"],
  ["ros2 topic list", "available topics"],
  ["ros2 topic echo <topic>", "subscribe to a topic"],
  ["achievements", "trophy progress"],
  ["hire", "copy my email and start a conversation"],
  ["clear · history · date · exit", ""],
];

const COMMANDS = ["help", "whoami", "neofetch", "ls", "cat", "open", "goto", "play", "ros2", "achievements", "hire", "clear", "history", "date", "echo", "exit", "sudo"];
const TOPICS = ["/rayen/skills", "/rayen/status", "/rayen/location", "/rayen/stack"];
const COMPLETIONS = [
  ...COMMANDS,
  "ls projects", "ls quests", "ls skills",
  "cat about.txt", "cat contact.txt",
  ...ZONE_IDS.map((z) => `goto ${z}`),
  "ros2 node list", "ros2 topic list",
  ...TOPICS.map((t) => `ros2 topic echo ${t}`),
];

const L = (text, cls = "") => ({ text, cls });

function topicStream(topic) {
  switch (topic) {
    case "/rayen/skills":
      return [
        ...skills.flatMap((g) => [L(`${g.label.toLowerCase().replace(/[^a-z]+/g, "_")}:`, "cyan"), L(`  [${g.items.join(", ")}]`)]),
        L("---", "dim"),
      ];
    case "/rayen/status":
      return [
        L("header: { stamp: now, frame_id: tilburg }", "dim"),
        L("available: true", "green"),
        L("looking_for: [freelance, robotics product work, full-stack roles]"),
        L("response_time: within a couple of days"),
        L("---", "dim"),
      ];
    case "/rayen/location":
      return [
        L("header: { frame_id: gps }", "dim"),
        L("status: RTK_FIXED", "green"),
        L("latitude: 51.5555"),
        L("longitude: 5.0913"),
        L("city: Tilburg, North Brabant, NL"),
        L("---", "dim"),
      ];
    case "/rayen/stack":
      return [
        L("browser:  React · Next.js · Zustand", "cyan"),
        L("   ↕ websockets", "dim"),
        L("server:   Python (FastAPI · Flask) · Node (Express)", "cyan"),
        L("   ↕ ros2 bridge", "dim"),
        L("robot:    ROS2 · Python · GPS/RTK · sensors", "green"),
        L("---", "dim"),
      ];
    default:
      return null;
  }
}

export default function Terminal({ open, onClose, unlocked }) {
  const { unlock, sfx } = useGame();
  const [lines, setLines] = useState(BANNER);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [histIdx, setHistIdx] = useState(-1);
  const inputRef = useRef(null);
  const outRef = useRef(null);
  const queue = useRef([]);
  const timer = useRef(null);

  const print = useCallback((...ls) => setLines((prev) => [...prev, ...ls].slice(-300)), []);

  // Streamed output drips out line by line; a new command flushes whatever is left.
  const flush = useCallback(() => {
    clearInterval(timer.current);
    timer.current = null;
    if (queue.current.length) print(...queue.current);
    queue.current = [];
  }, [print]);

  const stream = useCallback(
    (ls, delay = 90) => {
      queue.current.push(...ls);
      if (timer.current) return;
      timer.current = setInterval(() => {
        const next = queue.current.shift();
        if (next) print(next);
        if (!queue.current.length) flush();
      }, delay);
    },
    [print, flush]
  );

  const goto = useCallback(
    (id) => {
      onClose();
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 50);
    },
    [onClose]
  );

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 0);
    else flush();
  }, [open, flush]);

  useEffect(() => () => clearInterval(timer.current), []);

  // Clicking anywhere in the terminal returns focus to the prompt, unless the visitor is selecting text to copy.
  const refocus = () => {
    if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
  };

  // If focus slipped away anyway, typing still lands in the prompt.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      const input = inputRef.current;
      if (!input || document.activeElement === input || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.length === 1 || e.key === "Backspace" || e.key === "Enter" || e.key.startsWith("Arrow")) {
        input.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);

  useEffect(() => {
    outRef.current?.scrollTo({ top: outRef.current.scrollHeight });
  }, [lines]);

  const run = (raw) => {
    const cmd = raw.trim();
    flush();
    print(L(`${PROMPT} ${raw}`, "prompt"));
    if (!cmd) return;
    setHistory((h) => [...h, cmd]);
    setHistIdx(-1);
    unlock("terminal");
    sfx(520, 0.03);

    const [name, ...args] = cmd.split(/\s+/);
    const arg = args.join(" ");

    switch (name.toLowerCase()) {
      case "help":
        print(...HELP.map(([c, d]) => L(`  ${c.padEnd(26)} ${d}`)));
        break;
      case "whoami":
        print(L("rayen bakali: full-stack engineer & robotics enthusiast", "green"), L(`level ${LEVEL} · class: multiclass · base: Tilburg, NL`));
        break;
      case "neofetch":
        print(
          L("   [■■]     rayen@tor-bot", "cyan"),
          L("  /|oo|\\    ------------", "cyan"),
          L("   |==|     OS: RAYEN-OS 2.6 (pixel edition)", "cyan"),
          L("  _/  \\_    Role: Software Engineer @ TOR by Trabotyx", "cyan"),
          L("            Shell: React + FastAPI + ROS2", "cyan"),
          L(`            Quests: ${experiences.length} · Items: ${projects.length}`, "cyan"),
          L("            Languages: EN · FR · AR", "cyan"),
          L(`            Uptime: since ${CAREER_START}`, "cyan")
        );
        break;
      case "ls":
        if (!arg) print(L("about.txt  contact.txt  projects/  quests/  skills/", "cyan"));
        else if (/^projects\/?$/.test(arg))
          print(...projects.map((p, i) => L(`  [${i + 1}] ${p.title}${p.liveUrl ? "" : "  (offline)"}`)), L("run 'open <n>' to launch one", "dim"));
        else if (/^quests\/?$/.test(arg))
          print(...experiences.map((q) => L(`  ${q.current ? "[~]" : "[✓]"} ${q.title} @ ${q.company} (${q.period})`)));
        else if (/^skills\/?$/.test(arg)) print(...skills.map((g) => L(`  ${g.label}: ${g.items.join(", ")}`)));
        else print(L(`ls: cannot access '${arg}': No such file or directory`, "red"));
        break;
      case "cat":
        if (arg === "about.txt")
          print(
            L("I'm a full-stack software engineer based in Tilburg. By day I build the web and"),
            L("robotics platform behind TOR's laser-weeding robots: ROS2 ↔ web bridges, live"),
            L("telemetry, operator dashboards. By night: freelance design and side projects.")
          );
        else if (arg === "contact.txt")
          print(
            L(`linkedin  ${links.linkedin}`),
            L(`github    ${links.github}`),
            L(`upwork    ${links.upwork}`),
            L("email     run 'hire' to copy it", "dim")
          );
        else if (!arg) print(L("cat: missing file operand", "red"));
        else print(L(`cat: ${arg}: No such file or directory`, "red"));
        break;
      case "open": {
        const p = projects[Number(arg) - 1];
        if (!p) print(L("usage: open <n>  (see 'ls projects')", "red"));
        else if (!p.liveUrl) print(L(`${p.title} is internal and not publicly available.`, "amber"));
        else {
          window.open(p.liveUrl, "_blank", "noopener,noreferrer");
          print(L(`launching ${p.title}...`, "green"));
        }
        break;
      }
      case "goto":
        if (ZONE_IDS.includes(arg)) goto(arg);
        else print(L(`goto: unknown zone. try: ${ZONE_IDS.join(", ")}`, "red"));
        break;
      case "play":
        goto("arcade");
        break;
      case "ros2": {
        const sub = args.slice(0, 2).join(" ");
        if (sub === "node list")
          stream(["/rayen/frontend", "/rayen/backend", "/rayen/robotics_bridge", "/rayen/design_studio", "/rayen/coffee_driver"].map((n) => L(n)));
        else if (sub === "topic list") stream(TOPICS.map((t) => L(t)));
        else if (sub === "topic echo") {
          const out = topicStream(args[2]);
          if (out) stream(out);
          else print(L(`WARNING: topic [${args[2] || ""}] does not appear to be published yet`, "amber"));
        } else print(L("usage: ros2 node list | ros2 topic list | ros2 topic echo <topic>", "red"));
        break;
      }
      case "achievements":
        print(
          ...ACHIEVEMENTS.map((a) => L(`  ${unlocked.has(a.id) ? "[★]" : "[ ]"} ${unlocked.has(a.id) ? a.name : "???"}  · ${a.hint}`, unlocked.has(a.id) ? "amber" : "")),
          L(`${unlocked.size}/${ACHIEVEMENTS.length} unlocked`, "dim")
        );
        break;
      case "hire":
        unlock("network");
        navigator.clipboard?.writeText(links.email).then(
          () => print(L("✓ email copied to clipboard. paste it in a new message and say hi!", "green")),
          () => print(L("couldn't reach the clipboard. try the SEND MESSAGE button in the save point.", "amber"))
        );
        break;
      case "sudo":
        print(L("rayen is not in the sudoers file. This incident will be reported.", "red"));
        break;
      case "rm":
        print(L("rm: permission denied. nice try.", "red"));
        break;
      case "history":
        print(...[...history, cmd].map((h, i) => L(`  ${String(i + 1).padStart(3)}  ${h}`)));
        break;
      case "date":
        print(L(new Date().toString()));
        break;
      case "echo":
        print(L(arg));
        break;
      case "clear":
        setLines([]);
        break;
      case "exit":
        onClose();
        break;
      default:
        print(L(`command not found: ${name}. type 'help'.`, "red"));
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter") {
      run(input);
      setInput("");
    } else if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const i = histIdx < 0 ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(i);
      setInput(history[i]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx < 0) return;
      const i = histIdx + 1;
      if (i >= history.length) {
        setHistIdx(-1);
        setInput("");
      } else {
        setHistIdx(i);
        setInput(history[i]);
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const value = input.replace(/^\s+/, "");
      const matches = COMPLETIONS.filter((c) => c.startsWith(value) && c !== value);
      if (matches.length === 1) setInput(matches[0] + " ");
      else if (matches.length > 1) {
        let prefix = matches[0];
        for (const m of matches) while (!m.startsWith(prefix)) prefix = prefix.slice(0, -1);
        if (prefix.length > value.length) setInput(prefix);
        else print(L(`${PROMPT} ${input}`, "prompt"), L(matches.join("   "), "dim"));
      }
    }
  };

  if (!open) return null;

  return (
    <div className="terminal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="terminal" role="dialog" aria-label="Robot terminal" onClick={refocus}>
        <div className="terminal-bar">
          <span>ros2-console — rayen@tor-bot</span>
          <button className="terminal-close" onClick={onClose} aria-label="Close terminal">
            ×
          </button>
        </div>
        <div className="terminal-out" ref={outRef}>
          {lines.map((l, i) => (
            <div key={i} className={`tl ${l.cls}`}>
              {l.text || " "}
            </div>
          ))}
          <div className="terminal-input">
            <label htmlFor="term-in" className="tl prompt">
              {PROMPT}
            </label>
            <input
              id="term-in"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
