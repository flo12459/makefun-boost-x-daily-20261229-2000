import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
const sourcePath = join(botDir, "POSTS.json");
const parsed: unknown = JSON.parse(readFileSync(sourcePath, "utf8"));

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  throw new Error("POSTS.json must be an object with a posts list");
}

const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("posts must list between 1 and 4 X post URLs");
}

const postPattern = /^https:\/\/(x\.com|twitter\.com)\/([^/]+)\/status\/\d+$/;
const handles = new Set<string>();
for (const post of posts) {
  const match = typeof post === "string" ? postPattern.exec(post) : null;
  if (!match) {
    throw new Error(`not an X post URL: ${String(post)}`);
  }
  handles.add(match[2].toLowerCase());
}
if (handles.size !== 1) {
  throw new Error("all posts must belong to the same X account");
}
if (new Set(posts).size !== posts.length) {
  throw new Error("posts must not repeat a URL");
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, join(outputDir, "POSTS.json"));
