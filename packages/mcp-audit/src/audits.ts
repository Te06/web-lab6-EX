import { readdir, readFile, realpath } from 'node:fs/promises';
import { isAbsolute, relative, resolve, sep } from 'node:path';

export type AuditIssue = { file: string; code: string; message: string };
const root = resolve(process.cwd());
const skip = new Set(['.git', 'node_modules', 'dist', 'coverage', 'web-lab6-evidence']);
const sourceExtensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.html', '.css']);
const secretPatterns: Array<[string, RegExp]> = [
  ['private-key', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['aws-access-key', /\bAKIA[0-9A-Z]{16}\b/],
  ['firebase-api-key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['secret-assignment', /(?:api[_-]?secret|client[_-]?secret|access[_-]?token)\s*[:=]\s*["'][^"']{12,}["']/i],
];

export function detectCredentialPatterns(source: string) {
  return secretPatterns.filter(([, pattern]) => pattern.test(source)).map(([code]) => code);
}

export function detectWcagSourceIssues(source: string, file: string): AuditIssue[] {
  const issues: AuditIssue[] = [];
  const clickableDiv = /<div\b(?=[^>]*(?:onClick|onKeyDown))[^>]*>/;
  if (clickableDiv.test(source)) issues.push({ file, code: 'interactive-div', message: 'Use a native button for interactive actions.' });
  const buttons = source.match(/<button\b[^>]*>/g) ?? [];
  for (const button of buttons) {
    if (/aria-label\s*=|aria-labelledby\s*=/.test(button)) continue;
    if (/\b(?:title|children)\s*=\s*\{/.test(button)) continue;
    const opening = source.indexOf(button);
    const closing = source.indexOf('</button>', opening + button.length);
    const children = closing < 0 ? '' : source.slice(opening + button.length, closing);
    const visibleText = children.replace(/<[^>]*>/g, '').trim();
    const hasDynamicText = /\{[^}]*['"`][^}'"`]{2,}['"`][^}]*\}/s.test(children);
    if (!visibleText && !hasDynamicText) issues.push({ file, code: 'button-label-review', message: 'Check that this button has an accessible name.' });
  }
  return issues;
}

async function projectPath(input: string) {
  if (!input || isAbsolute(input)) throw new Error('Use a relative path inside the repository.');
  const base = await realpath(root);
  const target = await realpath(resolve(base, input));
  const rel = relative(base, target);
  if (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) throw new Error('The requested path is outside the repository.');
  return { base, target, relativePath: rel.split(sep).join('/') };
}

async function listFiles(directory: string, base: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.') && !entry.name.startsWith('.env')) continue;
    if (skip.has(entry.name)) continue;
    const absolute = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(absolute, base));
    else if (entry.isFile()) files.push(absolute);
  }
  return files.filter((file) => relative(base, file).split(sep).every((segment) => !skip.has(segment)));
}

function ignoredByEnvRule(file: string, patterns: string[]) {
  const normalized = file.split(sep).join('/');
  return patterns.some((pattern) => {
    const clean = pattern.trim().replace(/^\//, '').replace(/\/$/, '');
    if (!clean || clean.startsWith('#')) return false;
    if (clean === '.env' || clean === '.env.*') return normalized === '.env' || normalized.startsWith('.env.');
    return normalized === clean || normalized.endsWith(`/${clean}`);
  });
}

export async function checkEnvLeaks(dir: string) {
  const { base, target } = await projectPath(dir);
  const relDir = relative(base, target).split(sep).join('/');
  const gitignore = await readFile(resolve(base, '.gitignore'), 'utf8').catch(() => '');
  const files = await listFiles(target, base);
  const issues: AuditIssue[] = [];
  for (const file of files) {
    const relFile = relative(base, file).split(sep).join('/');
    if (/(^|\/)\.env(?:\.|$)/.test(relFile) && !ignoredByEnvRule(relFile, gitignore.split(/\r?\n/))) {
      issues.push({ file: relFile, code: 'env-not-ignored', message: 'Environment file is not covered by the repository ignore rules.' });
      continue;
    }
    if (!sourceExtensions.has(file.slice(file.lastIndexOf('.')))) continue;
    const content = await readFile(file, 'utf8');
    for (const code of detectCredentialPatterns(content)) {
      issues.push({ file: relFile, code, message: 'A credential-shaped value was found; the value is withheld.' });
    }
  }
  return { directory: relDir || '.', issues };
}

export async function auditWcagButtons(dir: string) {
  const { base, target } = await projectPath(dir);
  const files = (await listFiles(target, base)).filter((file) => file.endsWith('.tsx') || file.endsWith('.jsx'));
  const issues: AuditIssue[] = [];
  for (const file of files) {
    const source = await readFile(file, 'utf8');
    const relFile = relative(base, file).split(sep).join('/');
    issues.push(...detectWcagSourceIssues(source, relFile));
  }
  return { directory: relative(base, target).split(sep).join('/') || '.', issues };
}

export async function toolResult<T extends { issues: AuditIssue[] }>(result: T) {
  return {
    ...(result.issues.length ? { isError: true as const } : {}),
    content: [{ type: 'text' as const, text: JSON.stringify(result) }],
    structuredContent: result,
  };
}
