// Parses CHANGELOG.md (Keep a Changelog format) for the in-app changelog dialog. Only what that
// file uses is supported: "## [version] - date", "### Group", "- item" with indented continuation
// lines, plain paragraphs, and the link references at the end (skipped).

export interface ChangelogGroup {
  /** "Added", "Changed", "Fixed", "Removed". */
  title: string;
  items: string[];
}

export interface ChangelogRelease {
  /** "1.2.0", or "Unreleased". */
  version: string;
  /** "2026-12-06"; missing for Unreleased. */
  date?: string;
  /** Paragraphs written under the version heading, before the groups. */
  notes: string[];
  groups: ChangelogGroup[];
}

const RELEASE = /^## \[([^\]]+)\](?:\s*-\s*(\S+))?/;
const GROUP = /^### (.+)/;
const ITEM = /^[-*] (.*)/;
const LINK_REFERENCE = /^\[[^\]]+\]:\s/;

export const parseChangelog = (markdown: string): ChangelogRelease[] => {
  const releases: ChangelogRelease[] = [];
  let release: ChangelogRelease | null = null;
  let group: ChangelogGroup | null = null;
  /** What an indented line continues: the last item or the open paragraph. */
  let open: { list: string[]; index: number } | null = null;

  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trimEnd();
    const releaseMatch = RELEASE.exec(line);
    if (releaseMatch) {
      release = { version: releaseMatch[1], date: releaseMatch[2], notes: [], groups: [] };
      releases.push(release);
      group = null;
      open = null;
      continue;
    }
    if (!release) continue; // the introduction above the first version
    if (line === '' || LINK_REFERENCE.test(line)) {
      open = null;
      continue;
    }
    const groupMatch = GROUP.exec(line);
    if (groupMatch) {
      group = { title: groupMatch[1].trim(), items: [] };
      release.groups.push(group);
      open = null;
      continue;
    }
    const itemMatch = ITEM.exec(line);
    if (itemMatch) {
      if (!group) {
        group = { title: '', items: [] };
        release.groups.push(group);
      }
      group.items.push(itemMatch[1].trim());
      open = { list: group.items, index: group.items.length - 1 };
      continue;
    }
    const text = line.trim();
    if (open) {
      open.list[open.index] += ` ${text}`;
    } else {
      release.notes.push(text);
      open = { list: release.notes, index: release.notes.length - 1 };
    }
  }

  // Unreleased with nothing in it is not worth showing
  return releases.filter(r => r.notes.length > 0 || r.groups.some(g => g.items.length > 0));
};

export type InlinePart =
  | { type: 'text'; text: string }
  | { type: 'bold'; text: string }
  | { type: 'code'; text: string }
  | { type: 'link'; text: string; href: string };

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/;

/** Splits a line into plain text, **bold**, `code` and [links](url). */
export const parseInline = (text: string): InlinePart[] =>
  text
    .split(INLINE)
    .filter(part => part !== '')
    .map((part): InlinePart => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return { type: 'bold', text: part.slice(2, -2) };
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) return { type: 'code', text: part.slice(1, -1) };
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
      if (link) return { type: 'link', text: link[1], href: link[2] };
      return { type: 'text', text: part };
    });
