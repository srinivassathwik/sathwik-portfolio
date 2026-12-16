/* ============================================================
   textUtils — small text-formatting helpers shared across
   components that render admin-edited plain-text fields.
   ============================================================ */

/**
 * Splits admin-edited text into lines on either a real newline
 * character (from pressing Enter in a textarea) or a literal
 * two-character "\n" (from someone typing backslash-n expecting
 * it to act like a line break, e.g. copy-pasted from elsewhere).
 * Callers map the result to JSX with a <br /> between each line.
 *
 * Example: "Hello\\nWorld" and "Hello\nWorld" both → ["Hello", "World"]
 */
export function splitLines(text) {
  return text.split(/\\n|\n/);
}