// Copies selected markdown files from the chain repo's docs/ into this site's
// content tree, so the specs stay authored next to the code and are not
// duplicated in this repo's history. The output directories are gitignored.
//
//   CHAIN_DOCS_DIR   source directory (default: ../sparkdream/docs)
//   CHAIN_REPO_URL   public base URL of the chain repo's files, e.g.
//                    https://example.org/sparkdream/blob/main. When set, links
//                    into the chain source tree point there; otherwise they
//                    are shown as plain paths.

import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceDir = path.resolve(root, process.env.CHAIN_DOCS_DIR || "../sparkdream/docs");
const repoUrl = (process.env.CHAIN_REPO_URL || "").replace(/\/+$/, "");
const contentDir = path.join(root, "src/content/docs");

// file in chain docs/ -> [section, slug, sidebar order, title override]
const PAGES = {
  "chain-upgrades.md": ["operators", "chain-upgrades", 1],
  "security-hardening.md": ["operators", "security-hardening", 2],
  "multisig-accounts.md": ["operators", "multisig-accounts", 3],
  "content-scanning.md": ["operators", "content-scanning", 4],
  "rebuild-from-arweave.md": ["operators", "rebuild-from-arweave", 5],
  "run-an-archiver.md": ["operators", "run-an-archiver", 6],

  "architecture.md": ["concepts", "architecture", 1],
  "tokenomics.md": ["concepts", "tokenomics", 2],
  "session-keys.md": ["concepts", "session-keys", 3],
  "anonymous-posting.md": ["concepts", "anonymous-posting", 4],
  "content-license.md": ["concepts", "content-license", 5],
};

// Every x-<module>-spec.md becomes modules/<module>, titled x/<module>.
const SPEC = /^x-([a-z]+)-spec\.md$/;

function target(file) {
  if (PAGES[file]) {
    const [section, slug, order, title] = PAGES[file];
    return { section, slug, order, title };
  }
  const m = SPEC.exec(file);
  if (m) return { section: "modules", slug: m[1], title: `x/${m[1]}` };
  return null;
}

// Rewrites relative links. Fenced code blocks are left untouched.
function rewriteLinks(body, file) {
  let inFence = false;
  return body
    .split("\n")
    .map((line) => {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
      if (inFence) return line;
      return line.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (whole, text, href) => {
        if (/^([a-z]+:|#|\/)/i.test(href)) return whole;
        const [rel, hash] = href.split("#");
        const resolved = path.posix.normalize(path.posix.join("docs", rel));
        if (resolved.startsWith("docs/") && rel.endsWith(".md")) {
          const t = target(resolved.slice("docs/".length));
          if (t) return `[${text}](/${t.section}/${t.slug}/${hash ? "#" + hash : ""})`;
          return text; // a chain doc this site does not publish
        }
        if (resolved.startsWith("..")) {
          console.warn(`  ${file}: link outside the chain repo left as text: ${href}`);
          return text;
        }
        if (repoUrl) return `[${text}](${repoUrl}/${resolved}${hash ? "#" + hash : ""})`;
        return text.includes("/") ? `\`${text.replace(/`/g, "")}\`` : `${text} (\`${resolved}\`)`;
      });
    })
    .join("\n");
}

if (!existsSync(sourceDir)) {
  console.error(
    `Chain docs not found at ${sourceDir}.\n` +
      "Check out the chain repo next to this one, or set CHAIN_DOCS_DIR.",
  );
  process.exit(1);
}

for (const section of ["operators", "concepts", "modules"]) {
  await rm(path.join(contentDir, section), { recursive: true, force: true });
  await mkdir(path.join(contentDir, section), { recursive: true });
}

const files = (await readdir(sourceDir)).filter((f) => f.endsWith(".md")).sort();
const skipped = [];
let written = 0;

for (const file of files) {
  const t = target(file);
  if (!t) {
    skipped.push(file);
    continue;
  }
  const raw = await readFile(path.join(sourceDir, file), "utf8");
  // The first level-one heading becomes the page title; Starlight renders it.
  const heading = /^# +(.+)$/m.exec(raw);
  const title = t.title || (heading ? heading[1].replace(/`/g, "").trim() : t.slug);
  const body = heading ? raw.replace(heading[0], "").replace(/^\s+/, "") : raw;

  const frontmatter = [
    "---",
    `title: ${JSON.stringify(title)}`,
    t.order ? `sidebar:\n  order: ${t.order}` : null,
    "---",
    "",
  ]
    .filter((l) => l !== null)
    .join("\n");

  await writeFile(
    path.join(contentDir, t.section, `${t.slug}.md`),
    `${frontmatter}\n${rewriteLinks(body, file)}`,
  );
  written++;
}

for (const file of Object.keys(PAGES)) {
  if (!files.includes(file)) console.warn(`  listed in PAGES but missing from chain docs: ${file}`);
}
console.log(`Synced ${written} chain docs from ${sourceDir}`);
if (skipped.length) console.log(`Not published (${skipped.length}): ${skipped.join(", ")}`);
