import React from 'react';

/**
 * Rendu d'un texte enrichi très léger : `**ainsi**` devient du gras.
 *
 * Les titres et descriptions de services contenaient historiquement du JSX
 * (`<>Analyses <b className="font-extrabold">Biologiques</b></>`). Comme MongoDB
 * ne peut stocker que du texte, cette mise en forme est conservée sous forme de
 * balisage `**` et restituée ici.
 */

const BOLD_PATTERN = /\*\*([\s\S]+?)\*\*/g;

export type RichTextProps = {
  text: string | undefined | null;
  /** Classes appliquées aux portions en gras. */
  strongClassName?: string;
};

export function RichText({ text, strongClassName = 'font-extrabold' }: RichTextProps) {
  if (!text) return null;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  // `exec` dans une boucle nécessite un lastIndex remis à zéro entre deux appels.
  BOLD_PATTERN.lastIndex = 0;
  while ((match = BOLD_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    nodes.push(
      <b key={`b-${match.index}`} className={strongClassName}>
        {match[1]}
      </b>,
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return <>{nodes}</>;
}

/** Version texte brut (métadonnées, attributs alt, balises title…). */
export function stripRichText(text: string | undefined | null): string {
  return (text ?? '').replace(BOLD_PATTERN, '$1');
}
