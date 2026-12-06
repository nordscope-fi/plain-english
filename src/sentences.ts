/**
 * Sentence and word structure, with offsets back into the original source.
 *
 * Readability rules need to know where a sentence starts and ends. Splitting on
 * `[.!?]` is the obvious approach and it is wrong in the ways that matter here:
 * it breaks on "e.g.", on "v0.1.3", on "Node.js", and it happily counts words
 * inside a fenced code block as a sentence.
 *
 * `mdast-util-to-nlcst` walks the markdown tree we already parse and produces a
 * natural-language tree instead, so code, tables and link destinations never
 * reach the sentence layer at all. Every node carries a source offset, so a
 * finding still points at the right line.
 */

import { toNlcst } from "mdast-util-to-nlcst";
import { decodeHTMLStrict } from "entities";
import { ParseEnglish } from "parse-english";
import { toString as nlcstToString } from "nlcst-to-string";
import { VFile } from "vfile";
import { parseMarkdown } from "./markdown.ts";
import { walk } from "./tree-walk.ts";


export interface Sentence {
  /** The sentence as a reader sees it. */
  text: string;
  /** Word count, punctuation and symbols excluded. */
  words: number;
  /** Offset of the first character in the original source. */
  start: number;
  /** Offset one past the last character. */
  end: number;
}

export interface Term {
  text: string;
  start: number;
  end: number;
  /** Index of the sentence this term sits in. */
  sentence: number;
}

interface NlcstNode {
  type: string;
  value?: string;
  children?: NlcstNode[];
  position?: { start?: { offset?: number }; end?: { offset?: number } };
}

let lastSentences: { text: string; tree: NlcstNode | null } | undefined;

/**
 * The document's sentence tree. Kept for the last document, as the Markdown
 * tree is, because each readability rule asks for it again (#156).
 */
function parse(text: string): NlcstNode | null {
  if (lastSentences?.text === text) return lastSentences.tree;
  const tree = parseSentences(text);
  lastSentences = { text, tree };
  return tree;
}

function parseSentences(text: string): NlcstNode | null {
  try {
    const mdast = parseMarkdown(text);
    const starts: number[] = [];
    const ends: number[] = [];
    const escaped = /\\([!-/:-@[-`{-~])|&(?:#(?:\d{1,7}|x[\da-f]{1,6})|[\da-z]{1,31});/giy;
    walk<NlcstNode>(mdast, (node) => {
      if (node.type !== "text" || node.value === undefined) return;
      const start = node.position?.start?.offset;
      const end = node.position?.end?.offset;
      if (start == null || end == null || text.slice(start, end) === node.value) return;
      let at = 0;
      for (let raw = start; raw < end && at < node.value.length;) {
        escaped.lastIndex = raw;
        const token = escaped.exec(text);
        const decoded = token ? token[1] ?? decodeHTMLStrict(token[0]) : text[raw]!;
        const width = token && decoded !== token[0] ? token[0].length : 1;
        const value = width === 1 ? text[raw]! : decoded;
        // Markdown removes continuation indentation and normalizes newlines.
        if (/\s/.test(value) && value !== node.value[at]) {
          raw += width;
          continue;
        }
        for (let i = 0; i < value.length; i++) {
          starts[start + at + i] = raw;
          ends[start + at + i + 1] = raw + width;
        }
        at += value.length;
        raw += width;
      }
    });
    // A real VFile is required. A duck-typed object with `value` and
    // `toString` is rejected with "mdast-util-to-nlcst expected file".
    //
    // `ignore` keeps blockquotes out of the sentence layer, matching the
    // masker: a quote is someone else's words, so its sentence length and its
    // unexplained terms are not ours to fix.
    const tree = toNlcst(mdast, new VFile(text), ParseEnglish as never, {
      ignore: ["blockquote"],
    }) as unknown as NlcstNode;
    walk(tree, (node) => {
      const start = node.position?.start;
      const end = node.position?.end;
      if (start?.offset == null || end?.offset == null) return;
      // Positions can share point objects, so replace them before remapping.
      node.position = {
        start: { ...start, offset: starts[start.offset] ?? start.offset },
        end: { ...end, offset: ends[end.offset] ?? end.offset },
      };
    });
    return tree;
  } catch {
    // A parse failure must never crash the linter. No sentences means no
    // readability findings, which under-reports instead of blocking a write.
    return null;
  }
}

/** Sentences in reading order, with word counts and source offsets. */
export function sentences(text: string): Sentence[] {
  const tree = parse(text);
  if (!tree) return [];

  const out: Sentence[] = [];
  walk(tree, (node) => {
    if (node.type !== "SentenceNode") return;
    const start = node.position?.start?.offset;
    const end = node.position?.end?.offset;
    if (start == null || end == null) return;

    let words = 0;
    walk(node, (n) => {
      if (n.type === "WordNode") words++;
    });
    if (words === 0) return;

    out.push({ text: nlcstToString(node as never), words, start, end });
  });
  return out;
}

/**
 * Capitalised terms that read as jargon: acronyms of three or more letters, and
 * camel-cased names. Returned in reading order with the sentence they sit in,
 * so a caller can tell whether a term appeared before or after its explanation.
 */
const JARGON = /^(?:[A-Z][A-Z0-9]{2,}|[A-Z][a-z]+(?:[A-Z]\w*)+)$/;

export function jargonTerms(text: string): Term[] {
  const tree = parse(text);
  if (!tree) return [];

  const headings: Array<{ start: number; end: number }> = [];
  walk<NlcstNode>(parseMarkdown(text), (node) => {
    const start = node.position?.start?.offset;
    const end = node.position?.end?.offset;
    if (node.type === "heading" && start != null && end != null) headings.push({ start, end });
  });
  const out: Term[] = [];
  let index = -1;
  walk(tree, (sentence) => {
    if (sentence.type !== "SentenceNode") return;
    index++;
    walk(sentence, (word) => {
      if (word.type !== "WordNode") return;
      const value = nlcstToString(word as never);
      if (!JARGON.test(value)) return;
      const start = word.position?.start?.offset;
      const end = word.position?.end?.offset;
      if (start == null || end == null) return;
      if (headings.some((heading) => start >= heading.start && end <= heading.end)) return;
      out.push({ text: value, start, end, sentence: index });
    });
  });
  return out;
}

/**
 * English inflections. A run of capitals ending in one of these is a word
 * somebody shouted, not an acronym.
 *
 * This is the half of the emphasis problem that generalises. `CONFIRMED`,
 * `UPDATING`, `PARTIALLY` and `UNVERIFIABLE` are all caught here without
 * anybody having to list them, and an acronym five letters or longer that ends
 * in `-ing` or `-ly` is not a thing English does.
 *
 * The short ones are left to the `emphasis` list in the ruleset, because at
 * three or four letters the shapes really do collide: `LED` and `RED` end the
 * same way and only one of them is a word.
 */
const INFLECTIONS = [
  "ED",
  "ING",
  "LY",
  "TION",
  "SION",
  "MENT",
  "NESS",
  "ABLE",
  "IBLE",
  "FUL",
  "LESS",
  "EST",
  "IES",
  "OUS",
  "IVE",
  "ANCE",
  "ENCE",
];

/** Shortest token the suffix test will judge. */
const INFLECTION_MIN = 5;

/**
 * True when an all-capitals token is an ordinary word typed for emphasis.
 *
 * Only all-capitals tokens are judged. A camel-cased name is a name whatever
 * it ends in, so the `Marketing` inside `HubSpotMarketing` is not evidence.
 */
export function isShoutedWord(value: string): boolean {
  if (!/^[A-Z][A-Z0-9]{2,}$/.test(value)) return false;
  if (value.length < INFLECTION_MIN) return false;
  return INFLECTIONS.some((suffix) => value.endsWith(suffix));
}

export const __testing = { JARGON, INFLECTIONS, parse };
