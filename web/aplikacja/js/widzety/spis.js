// Nazwa ze znacznika <!-- widzet: nazwa --> → funkcja tworząca widżet.
import { sortowanie, zgadywanie, zycie } from "./algorytmy.js";
import { bfs, planista } from "./grafy.js";
import { harness, petlaAgenta } from "./agent.js";
import { collatz, cosinus, monteCarlo, temperatura } from "./matematyka.js";
import { terminal } from "./terminal.js";
import { regresja, spadek } from "./uczenie.js";

const WIDZETY = {
  collatz, cosinus, temperatura, bfs, planista, harness, zgadywanie, sortowanie, zycie, regresja, spadek,
  "monte-carlo": monteCarlo,
  "petla-agenta": petlaAgenta,
  terminal: () => terminal("terminal"),
  "terminal git": () => terminal("git"),
};

export const widzet = (nazwa) => WIDZETY[nazwa]();
