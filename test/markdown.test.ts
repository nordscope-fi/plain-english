import { describe, expect, it } from "vitest";
import { parseMarkdown } from "../src/markdown.ts";
import { lintText } from "../src/lint.ts";
import { compile, loadDefault } from "../src/rules.ts";
import { jargonTerms, sentences } from "../src/sentences.ts";

/**
 * One check used to parse its document up to nine times (#156). The tree is
 * now kept for the last document, which is only safe while every caller reads
 * it and none changes it.
 */
describe("parseMarkdown", () => {
  it("returns the kept tree for the same text and a new one for other text", () => {
    const first = parseMarkdown("One paragraph.\n\nAnother one.");
    expect(parseMarkdown("One paragraph.\n\nAnother one.")).toBe(first);
    const other = parseMarkdown("A different document.");
    expect(other).not.toBe(first);
    expect(parseMarkdown("One paragraph.\n\nAnother one.")).not.toBe(other);
  });

  it("gives the same findings when one document is checked twice in a row", () => {
    const set = compile(loadDefault());
    const text = [
      "# Notes",
      "",
      "We will leverage the cache. Furthermore, it is worth noting the API is fast.",
      "",
      "Use <code>leverage()</code> here. <!-- a comment -->",
      "",
      "> A quoted line that would delve into details.",
    ].join("\n");
    const once = lintText(text, set).findings;
    expect(once.length).toBeGreaterThan(0);
    expect(lintText(text, set).findings).toEqual(once);
    expect(sentences(text)).toEqual(sentences(text));
  });
});

describe("readability source positions", () => {
  it("keeps term offsets after indented paragraph continuations", () => {
    const text = "The first line\n  uses RDB in a\n  paragraph with LDAP\n  terms.";
    const terms = jargonTerms(text);
    expect(terms.map((term) => text.slice(term.start, term.end))).toEqual(["RDB", "LDAP"]);
    expect(lintText(text, compile(loadDefault())).findings.filter((f) => f.ruleId === "unglossed-term").map((f) => ({ match: f.match, line: f.line, column: f.column }))).toEqual([
      { match: "RDB", line: 2, column: 8 },
      { match: "LDAP", line: 3, column: 18 },
    ]);
  });

  it.each([
    ["The \\*start\\*", "The *start*"],
    ["The &amp; start", "The & start"],
    ["The &#x1F680; start", "The 🚀 start"],
  ])("keeps term positions after decoded text %s", (prefix, rendered) => {
    const text = prefix + "\n  uses RDB in a\n  paragraph with LDAP terms.";
    expect(jargonTerms(text).map((term) => text.slice(term.start, term.end))).toEqual(["RDB", "LDAP"]);
    expect(sentences(text).map((sentence) => sentence.text).join("")).toBe(rendered + "\nuses RDB in a\nparagraph with LDAP terms.");
    expect(lintText(text, compile(loadDefault())).findings.filter((f) => f.ruleId === "unglossed-term").map((f) => ({ match: f.match, line: f.line, column: f.column }))).toEqual([
      { match: "RDB", line: 2, column: 8 },
      { match: "LDAP", line: 3, column: 18 },
    ]);
  });

  it("maps a character reference within a term to the full source span", () => {
    const text = "The R&#68;B cache stores results.";
    expect(jargonTerms(text)).toEqual([{ text: "RDB", start: 4, end: 11, sentence: 0 }]);
  });

  it("leaves headings out of jargon findings", () => {
    const text = "# OPTIONS\n\nSYNOPSIS\n========\n\nThe OIDC publisher handles uploads.";
    expect(lintText(text, compile(loadDefault())).findings.filter((f) => f.ruleId === "unglossed-term").map((f) => f.match)).toEqual(["OIDC"]);
  });

  it("leaves identifier usages out of jargon findings", () => {
    const text = "Call ResultSet.next() and WidgetFactory() before the OIDC exchange.";
    expect(lintText(text, compile(loadDefault())).findings.filter((f) => f.ruleId === "unglossed-term").map((f) => f.match)).toEqual(["OIDC"]);
  });

  it("accepts a bold-wrapped term with its explanation", () => {
    const text = "**RDB** (Redis Database) stores the data.";
    expect(lintText(text, compile(loadDefault())).findings.filter((f) => f.ruleId === "unglossed-term")).toEqual([]);
  });
});
