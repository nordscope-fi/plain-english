import { describe, expect, it } from "vitest";
import { lintText } from "../src/lint.ts";
import { chatRuleSet, compile, loadDefault } from "../src/rules.ts";

const set = compile(loadDefault());
const shapes = (text: string) => lintText(text, set).findings.filter((f) => f.ruleId === "bold-led-list");

describe("bold-led list labels", () => {
  it.each(["- **Cache:** Keep results for an hour.", "1. **Cache**: Keep results for an hour.", "- **Cache.** Keep results for an hour."])("reports a labelled bullet at its source position", (text) => {
    expect(shapes(text)).toMatchObject([{ severity: "warn", line: 1, column: text.indexOf("**") + 1 }]);
  });

  it("finds every labelled item and applies the same rule to chat", () => {
    const text = "- **Cache:** Keep results.\n- **Retry:** Repeat failed calls.";
    expect(shapes(text)).toHaveLength(2);
    expect(lintText(text, chatRuleSet(compile(loadDefault()))).findings.filter((f) => f.ruleId === "bold-led-list")).toHaveLength(2);
  });

  it.each(["- Keep **cached results** for an hour.", "- **Cache** results for an hour.", "`- **Cache:** Keep results.`", "> - **Cache:** Keep results.", "```md\n- **Cache:** Keep results.\n```", "---\nsummary: '- **Cache:** Keep results.'\n---"])("keeps ordinary emphasis and examples clear", (text) => {
    expect(shapes(text)).toEqual([]);
  });

  it("honours a documented waiver", () => {
    expect(shapes("<!-- plain-english-disable-next-line bold-led-list: required glossary format -->\n- **Cache:** Keep results.")).toEqual([]);
  });
});

describe("lexical findings", () => {
  it("warns when a synonym swap would evade the check", () => {
    const result = lintText("We leverage a seamless paradigm shift.", set);
    expect(result.errorCount).toBe(0);
    expect(result.findings.map((f) => [f.ruleId, f.severity])).toEqual([["leverage", "warn"], ["seamless", "warn"], ["paradigm-shift", "warn"]]);
  });

  it("keeps punctuation and assistant residue blocking", () => {
    expect(lintText("As an AI, the result — ready.", set).findings.filter((f) => f.severity === "error").map((f) => f.ruleId)).toEqual(["as-an-ai", "em-dash"]);
  });
});
