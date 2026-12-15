import { createContext, useContext } from "react";

export const ACHIEVEMENTS = [
  { id: "start", name: "FIRST STEPS", hint: "Press START on the title screen" },
  { id: "explorer", name: "EXPLORER", hint: "Discover every zone" },
  { id: "zapper", name: "WEED WHACKER", hint: "Score 100+ in the arcade" },
  { id: "boss", name: "BOSS SLAYER", hint: "Defeat a boss weed" },
  { id: "terminal", name: "ROOT ACCESS", hint: "Find the robot terminal" },
  { id: "network", name: "PARTY UP", hint: "Open a contact channel" },
  { id: "cheat", name: "OLD SCHOOL", hint: "↑↑↓↓←→←→BA" },
];

// First engineering role (Feb 2021); player level = years since.
export const CAREER_START = 2021;
export const LEVEL = new Date().getFullYear() - CAREER_START;

export const GameContext = createContext(null);
export const useGame = () => useContext(GameContext);

let audioCtx;
// Tiny square-wave blip. Only plays when the visitor has turned sound on.
export function blip(freq = 660, duration = 0.08, type = "square") {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // audio unavailable; stay silent
  }
}
