import React from 'react';
import { ICON_REGISTRY, type IconComponent } from '@/lib/icons/registry';

/**
 * Outils de conversion des anciennes données statiques — qui contenaient du JSX
 * et des composants React — vers les chaînes et noms d'icônes stockables en base.
 */

/**
 * Aplatit un nœud React en texte, en transformant `<b>`/`<strong>` en `**gras**`
 * (le balisage léger que `RichText` sait restituer).
 */
export function serializeRichNode(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(serializeRichNode).join('');

  if (React.isValidElement(node)) {
    const element = node as React.ReactElement<{ children?: React.ReactNode }>;
    const inner = serializeRichNode(element.props.children);
    return element.type === 'b' || element.type === 'strong' ? `**${inner}**` : inner;
  }

  return '';
}

/**
 * Retrouve le nom de registre d'un composant d'icône, par identité.
 * Les anciennes données référençaient directement `FaBacteria`, `DnaOff`… ;
 * le registre expose les mêmes composants sous un nom.
 */
export function iconNameOf(component: unknown, fallback: string): string {
  for (const [name, candidate] of Object.entries(ICON_REGISTRY)) {
    if ((candidate as IconComponent) === component) return name;
  }
  return fallback;
}

/** Tracés SVG des icônes de FAQ historiques (Heroicons) → nom de registre. */
const SVG_PATH_TO_ICON: { prefix: string; icon: string }[] = [
  { prefix: 'M8 7V3m8 4V3', icon: 'calendar' },
  { prefix: 'M9 12h6m-6 4h6', icon: 'file-text' },
  { prefix: 'M12 8c-1.657', icon: 'arrow-left-right' },
  { prefix: 'M8 10h.01M12 10h.01', icon: 'message-square' },
];

/**
 * Les icônes de FAQ étaient des SVG en ligne : on lit l'attribut `d` du tracé
 * pour retrouver l'icône équivalente du registre.
 */
export function faqIconName(renderIcon: unknown, fallback = 'info'): string {
  if (typeof renderIcon !== 'function') return fallback;

  let element: unknown;
  try {
    element = (renderIcon as () => React.ReactNode)();
  } catch {
    return fallback;
  }

  if (!React.isValidElement(element)) return fallback;

  const svg = element as React.ReactElement<{ children?: React.ReactNode }>;
  const path = svg.props.children;
  if (!React.isValidElement(path)) return fallback;

  const d = (path as React.ReactElement<{ d?: string }>).props.d;
  if (typeof d !== 'string') return fallback;

  return SVG_PATH_TO_ICON.find((entry) => d.startsWith(entry.prefix))?.icon ?? fallback;
}
