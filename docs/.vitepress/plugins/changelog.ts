import { execSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { PluginOption } from 'vite';

type Commit = {
  hash: string;
  type: string;
  scope?: string;
  version?: string;
  timestamp: string;
  description: string;
};

type Release = {
  name: string;
  date: string;
  commits: Commit[];
};

const unreleasedHeader = 'Nightly / Unreleased';

const typesI18n: Record<string, string> = {
  feat: '✨ Features',
  fix: '🐛 Bug Fixes',
  chore: '🧹 Chores',
  docs: '📚 Documentation',
  refactor: '♻ Code Refactoring',
  test: '🧪 Tests',
  improve: '🚀 Improvements' // Legacy, no longer used
};

// Retrieve all commits
const commitRegex =
  /^(?<timestamp>\d+) (?<hash>\w+) ( \((?<refs>.*?)\))? (?<type>\w+)(\((?<scope>.*?)\))?: (?<description>.*)$/;

const commits = execSync('git log --pretty=format:"%ct %H %d %s"')
  .toString()
  .split('\n')
  .map((line) => {
    const parsed = line.match(commitRegex)?.groups;
    if (!parsed) return;

    const version = parsed.refs
      ?.split(',')
      .map((ref) => ref.trim())
      .find((ref) => ref.startsWith('tag: '))
      ?.replace('tag: ', '');

    return { ...parsed, version } as Commit;
  })
  .filter((commit): commit is Commit => commit !== undefined);

const formatInstant = (instant: Temporal.Instant) =>
  instant.toLocaleString('en-us', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

const releases: Release[] = [
  {
    name: unreleasedHeader,
    date: formatInstant(Temporal.Now.instant()),
    commits: []
  }
];

// Group commits by release
for (const commit of commits) {
  const release = releases.at(-1);

  if (commit.version) {
    releases.push({
      name: commit.version,
      date: formatInstant(Temporal.Instant.fromEpochMilliseconds(parseInt(commit.timestamp) * 1000)),
      commits: []
    });
  }

  release!.commits.push(commit);
}

// Generate Markdown
const h = (level: number, text: string) => `${'#'.repeat(level)} ${text}`;
const list = (items: string[]) => items.map((item) => `- ${item}`).join('\n');
const text = (text: string[]) => text.join('\n');
const block = (content: string[]) => content.join('\n\n');
const alert = (type: 'info' | 'tip' | 'warning' | 'danger', text: string) => `::: ${type}\n${text}\n:::`;

const changelog = releases
  .map((release) => {
    const types = Object.groupBy(release.commits, (commit) => commit.type);
    const sections: string[] = [];

    for (const [type, commits] of Object.entries(types)) {
      if (!commits?.length) continue;

      if (!(type in typesI18n)) {
        throw new Error(`Unknown commit type "${type}". Please add it to the typesI18n object in changelog.ts.`);
      }

      const title = typesI18n[type];
      const content = list(
        commits.map((commit) => {
          const hash = `[${commit.hash.slice(0, 7)}](https://github.com/simonwep/ocular/commit/${commit.hash})`;
          const scope = `**${commit.scope ?? 'general'}**: `;
          return `${scope}${commit.description} (${hash})`;
        })
      );

      sections.push(block([h(4, title), content]));
    }

    return block([
      h(2, release.name),
      release.name === unreleasedHeader
        ? alert(
            'warning',
            "The following changes are not yet released and will be part of the next minor release. For bug-fixes there's a chance that they will be released earlier in a patch release. However, these changes can already be tried out in the [demo](https://ocularbudget.org/demo/index.html#demo)."
          )
        : alert(
            'info',
            `This version was released on ${release.date}. [View release on GitHub](https://github.com/simonwep/ocular/releases/tag/${release.name}).`
          ),
      ...sections
    ]);
  })
  .join('\n');

export const changelogPlugin = (): PluginOption => ({
  name: 'changelog-plugin',
  configResolved: async (config) => {
    const changelogPath = join(config.root, 'installation', 'changelog.md');
    await writeFile(
      changelogPath,
      [
        h(1, 'Changelog'),
        text([
          'The following changelog is automatically generated from the git commit history.',
          'For information regarding migrating from one version to another, please refer to the [migration guide](migrating-v1-to-v2.html).'
        ]),
        changelog
      ].join('\n\n')
    );
  }
});
