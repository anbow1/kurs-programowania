// Nazwa ze znacznika <!-- widzet: nazwa --> → funkcja tworząca widżet.
import { bfs, planista } from "./grafy.js";
import { harness, petlaAgenta } from "./agent.js";
import { collatz, cosinus, monteCarlo, temperatura } from "./matematyka.js";
import { terminal } from "./terminal.js";

const WIDZETY = {
  collatz, cosinus, temperatura, bfs, planista, harness,
  "monte-carlo": monteCarlo,
  "petla-agenta": petlaAgenta,
  terminal: () => terminal("terminal"),
  "terminal git": () => terminal("git"),
};

export const widzet = (nazwa) => WIDZETY[nazwa]();
