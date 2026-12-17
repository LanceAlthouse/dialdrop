import { existsSync } from "node:fs";
import { join } from "node:path";

import type { NextConfig } from "next";

/**
 * DialDrop is a static export: no server, no API routes, no runtime config.
 *
 * The only conditional bit is `basePath`. GitHub Pages serves project sites
 * from https://<user>.github.io/<repo>/, so when the official deploy workflow
 * runs for a project site we prefix asset paths with the repo name
 * automatically. A `<user>.github.io` repo, a custom domain (marked by a
 * CNAME file in the repo root), or any local build serves from the root and
 * gets no basePath.
 */
const repo = process.env.GITHUB_REPOSITORY?.split("/")[1];
const owner = process.env.GITHUB_REPOSITORY_OWNER;
const hasCnameFile = existsSync(join(process.cwd(), "CNAME"));
const isPagesProjectSite =
  process.env.GITHUB_ACTIONS === "true" &&
  !!repo &&
  repo !== `${owner}.github.io` &&
  !hasCnameFile;

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  basePath: isPagesProjectSite ? `/${repo}` : undefined,
};

export default nextConfig;
