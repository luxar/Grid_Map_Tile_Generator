import { describe, expect, it } from 'vitest';
import { parseChangelog, parseInline } from '../utils/changelog';
import changelog from '../CHANGELOG.md?raw';
import pkg from '../package.json';

const SAMPLE = `# Changelog

Intro text that is not a release.

## [Unreleased]

## [1.1.0] - 2026-12-06

Some notes
on two lines.

### Added
- First item
  continues here.
- Second item

### Fixed
- A fix

[1.1.0]: https://example.com/compare
`;

describe('parseChangelog', () => {
  it('reads versions, dates, notes, groups and wrapped items', () => {
    const releases = parseChangelog(SAMPLE);
    expect(releases).toHaveLength(1); // the empty Unreleased section is dropped
    expect(releases[0]).toEqual({
      version: '1.1.0',
      date: '2026-12-06',
      notes: ['Some notes on two lines.'],
      groups: [
        { title: 'Added', items: ['First item continues here.', 'Second item'] },
        { title: 'Fixed', items: ['A fix'] },
      ],
    });
  });

  it('parses the real CHANGELOG.md, current version included', () => {
    const releases = parseChangelog(changelog);
    expect(releases.some(r => r.version === pkg.version)).toBe(true);
    for (const release of releases) {
      for (const group of release.groups) expect(group.items.every(item => !item.startsWith('['))).toBe(true);
    }
  });
});

describe('parseInline', () => {
  it('splits bold, code and links from plain text', () => {
    expect(parseInline('Use **Fill** (`G`) or see [docs](AGENTS.md#x).')).toEqual([
      { type: 'text', text: 'Use ' },
      { type: 'bold', text: 'Fill' },
      { type: 'text', text: ' (' },
      { type: 'code', text: 'G' },
      { type: 'text', text: ') or see ' },
      { type: 'link', text: 'docs', href: 'AGENTS.md#x' },
      { type: 'text', text: '.' },
    ]);
  });
});
