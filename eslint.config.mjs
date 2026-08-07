import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Plain-JS files outside the Next.js app bundle: a hand-written
    // service worker served as a static asset, and standalone Node
    // scripts run via `node scripts/x.js` rather than compiled by
    // Next — app-oriented rules (TS import style, React hooks, etc.)
    // don't apply to either.
    "public/sw.js",
    "scripts/**",
  ]),
]);

export default eslintConfig;
