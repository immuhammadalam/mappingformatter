/**
 * VICS / Mapping Standard comment formatter (no DOM).
 * Used by index.html, Google Sheets sidebar, and Excel task pane.
 */
(function (global) {
  "use strict";

  const BULLETS = ["•", "○", "♦", "♣", "♠"];
  const BULLET_SET = new Set(BULLETS);

  const ROOT_PLAIN_PREFIX =
    /^(MAP\b|LOOKUP\b|POPULATE\b|DEFAULT\b|SPLIT\b|REPEAT\b|STRIP\b|INHERIT\b|COPY\b|CREATE\b|GROUP\b|DEDUPLICATE\b|NO-MAP\b|REFER\b|ROUND\b|REMOVE\b|DIRECT-COPY\b|FORMAT\b|SET\b|VALIDATE\b|TRUNCATE\b|CONCATENATE\b|CONTINUE\b|MOVE\b|RENAME\b|SEARCH\b|TRANSFORM\b|VALUESPLIT\b|AVP\s+TRANSFORM\b)/i;

  const FUNCTION_UPPER = [
    "MAP",
    "LOOKUP",
    "POPULATE",
    "DEFAULT",
    "SPLIT",
    "REPEAT",
    "STRIP",
    "INHERIT",
    "COPY",
    "CREATE",
    "GROUP",
    "DEDUPLICATE",
    "NO-MAP",
    "REFER",
    "ROUND",
    "REMOVE",
    "DIRECT-COPY",
    "FORMAT",
    "SET",
    "VALIDATE",
    "TRUNCATE",
    "CONCATENATE",
    "CONTINUE",
    "MOVE",
    "RENAME",
    "SEARCH",
    "TRANSFORM",
    "VALUESPLIT",
    "IF",
    "THEN",
    "OTHERWISE",
    "WHERE",
    "IN",
    "FROM",
    "TO",
    "FOR",
    "WITH",
    "AND",
    "OR",
    "NOT",
    "EACH",
    "PRESENT",
    "NULL",
    "FAIL",
    "SINGLE",
    "MULTIPLE",
    "ADDITIONAL",
    "UP",
    "DOWN",
    "WORD-BOUNDARY",
    "SENTENCE-BOUNDARY",
    "DEFAULT-LANGUAGE",
    "FIRST-LANGUAGE",
    "EACH-LANGUAGE",
    "SINGLE-CR",
    "DOUBLE-CR",
    "COMMA",
    "COMMASPACE",
    "SPACE",
    "SEMICOLON",
    "SEMICOLONSPACE",
    "UNDERSCORE",
    "FULLSTOPSPACE",
    "UPPERCASE",
    "AVP",
  ];

  function leadingSpaceCount(line) {
    let n = 0;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === " ") n += 1;
      else if (c === "\t") n += 2;
      else break;
    }
    return n;
  }

  function stripOuterBullet(trimmed) {
    const first = trimmed[0];
    if (BULLET_SET.has(first)) {
      let rest = trimmed.slice(1);
      if (rest.startsWith(" ")) rest = rest.slice(1);
      return { bullet: first, content: rest };
    }
    return null;
  }

  function bulletIndex(ch) {
    const i = BULLETS.indexOf(ch);
    return i === -1 ? 0 : i;
  }

  function maybeUppercaseFunctions(content) {
    return content.replace(
      /\b([A-Za-z][A-Za-z0-9-]*)\b/g,
      (match, word) => {
        const up = word.toUpperCase();
        if (FUNCTION_UPPER.includes(up)) return up;
        return match;
      }
    );
  }

  function splitIfThen(content) {
    const re = /^IF\s+([\s\S]+?)\s+THEN\s+(\S[\s\S]*)$/i;
    const m = content.match(re);
    if (!m) return null;
    const tail = m[2].trim();
    if (!tail) return null;
    return { head: `IF ${m[1].trim()} THEN`, tail };
  }

  /** OTHERWISE with action on same line → header line + nested action (○ under •). */
  function splitOtherwise(content) {
    const t = content.trim();
    if (!/^OTHERWISE\b/i.test(t)) return null;
    const after = t.replace(/^OTHERWISE\s*/i, "").trim();
    if (!after) return null;
    return { head: "OTHERWISE", tail: after };
  }

  function shouldBulletLevel0(content, hadBullet) {
    if (hadBullet) return true;
    if (/^(IF|OTHERWISE)\b/i.test(content)) return true;
    return false;
  }

  function formatLine(level, content, options) {
    const lv = Math.max(0, Math.min(level, BULLETS.length - 1));
    let text = content.trim();
    if (options.uppercaseFunctions) text = maybeUppercaseFunctions(text);
    const spaces = "  ".repeat(lv);
    return spaces + BULLETS[lv] + " " + text;
  }

  function formatMapping(input, options) {
    options = Object.assign(
      {
        splitIfThen: true,
        splitOtherwise: true,
        preserveBlank: true,
        uppercaseFunctions: false,
      },
      options || {}
    );

    const lines = input.split(/\r?\n/);
    const out = [];

    for (let line of lines) {
      const trimmedEnd = line.replace(/\s+$/, "");
      if (!trimmedEnd.trim()) {
        if (options.preserveBlank) out.push("");
        continue;
      }

      const versionMatch = trimmedEnd.match(/^\s*(\[v\d+\][^\n]*)$/i);
      if (versionMatch) {
        out.push(versionMatch[1].trim());
        continue;
      }

      if (/^\s*\/\//.test(trimmedEnd)) {
        out.push(trimmedEnd.trim());
        continue;
      }

      const lead = leadingSpaceCount(trimmedEnd);
      let depth = Math.min(Math.floor(lead / 2), BULLETS.length - 1);
      let rest = trimmedEnd.slice(lead);
      const stripped = stripOuterBullet(rest);
      let hadBullet = false;
      let content = rest;

      if (stripped) {
        hadBullet = true;
        content = stripped.content;
        depth = bulletIndex(stripped.bullet);
      }

      if (
        options.splitIfThen &&
        /^\s*IF\b/i.test(content) &&
        /\bTHEN\b/i.test(content)
      ) {
        const sp = splitIfThen(content.trim());
        if (sp) {
          out.push(formatLine(depth, sp.head, options));
          out.push(
            formatLine(
              Math.min(depth + 1, BULLETS.length - 1),
              sp.tail,
              options
            )
          );
          continue;
        }
      }

      if (
        /^\s*IF\b/i.test(content) &&
        /\bTHEN\b/i.test(content) &&
        !splitIfThen(content.trim())
      ) {
        out.push(formatLine(depth, content.trim(), options));
        continue;
      }

      if (options.splitOtherwise && /^OTHERWISE\b/i.test(content.trim())) {
        const ow = splitOtherwise(content.trim());
        if (ow) {
          out.push(formatLine(depth, ow.head, options));
          out.push(
            formatLine(
              Math.min(depth + 1, BULLETS.length - 1),
              ow.tail,
              options
            )
          );
          continue;
        }
      }

      const plain0 =
        depth === 0 &&
        !hadBullet &&
        !/^(IF|OTHERWISE)\b/i.test(content.trim()) &&
        ROOT_PLAIN_PREFIX.test(content.trim());

      if (plain0) {
        out.push(content.trim());
        continue;
      }

      if (depth === 0 && !hadBullet && !shouldBulletLevel0(content, false)) {
        out.push(content.trim());
        continue;
      }

      out.push(formatLine(depth, content, options));
    }

    return out.join("\n");
  }

  global.MappingFormatter = { formatMapping };
})(typeof globalThis !== "undefined" ? globalThis : this);
