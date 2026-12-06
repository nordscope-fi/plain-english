import { loadDefault } from "../src/rules.ts";

// Historical adapter payloads need a blocking word to exercise refusal paths.
export function fixtureRules() {
  const set = loadDefault();
  for (const rule of set.rules) {
    if (["leverage", "delve", "furthermore"].includes(rule.id)) rule.severity = "error";
  }
  return set;
}
