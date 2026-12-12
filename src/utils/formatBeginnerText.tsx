import { Fragment } from 'react';

export type FileTagKind = 'HTML' | 'CSS' | null;

/**
 * Splits a leading `[HTML]` or `[CSS]` prefix from exercise/check text so UI views
 * can render clear beginner file badges without changing stored plain strings.
 */
export function extractFilePrefix(text: string): { fileTag: FileTagKind; cleanText: string } {
  const match = text.match(/^\[(HTML|CSS)\]\s*(.+)$/i);
  if (!match) {
    return { fileTag: null, cleanText: text };
  }
  return {
    fileTag: match[1].toUpperCase() as 'HTML' | 'CSS',
    cleanText: match[2],
  };
}

/**
 * Renders **bold** spans and `inline code` pills inside beginner explanations,
 * practice steps, challenge prompts, hints, and check labels.
 */
export function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code key={i} className="inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}
