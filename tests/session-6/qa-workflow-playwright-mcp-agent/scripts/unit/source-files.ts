// Reads the framework's TypeScript sources and their import specifiers (for the layout rules).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(__dirname, '../..');

export type SourceFile = { rel: string; text: string; imports: string[] };

function walk(dir: string, out: string[]): void {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (name.endsWith('.ts')) out.push(full);
  }
}

export function sources(...topFolders: string[]): SourceFile[] {
  const files: string[] = [];
  for (const top of topFolders) walk(path.join(ROOT, top), files);
  return files.map((full) => {
    const text = readFileSync(full, 'utf8');
    const imports = [...text.matchAll(/(?:from\s+|import\s*\(\s*|require\(\s*)['"]([^'"]+)['"]/g)].map((m) => m[1]);
    return { rel: path.relative(ROOT, full).split(path.sep).join('/'), text, imports };
  });
}

/** The repo-relative path an import resolves to (folder level is enough for the rules). */
export function resolveImport(file: SourceFile, spec: string): string {
  return path.posix.normalize(path.posix.join(path.posix.dirname(file.rel), spec));
}
