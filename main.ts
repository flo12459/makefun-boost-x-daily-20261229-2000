import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type PostsFile = {
  posts: string[];
};

const root = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(root, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as PostsFile;

if (!Array.isArray(data.posts) || data.posts.length < 1 || data.posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 post URLs.");
}

const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();

for (const post of data.posts) {
  const match = pattern.exec(post);
  if (!match) {
    throw new Error(`Invalid X post URL: ${post}`);
  }
  handles.add(match[1].toLowerCase());
}

if (handles.size !== 1) {
  throw new Error("All posts must belong to the same X account.");
}

console.log(`Validated ${data.posts.length} post(s) for @${[...handles][0]}:`);
for (const post of data.posts) {
  console.log(`- ${post}`);
}
