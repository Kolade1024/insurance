// Builds the site and gathers everything the server needs in ./deploy. Usage: npm run package
import { execSync } from "node:child_process";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import nextEnv from "@next/env";

// Reads the same .env files as the build, so the last line reports what was really built.
nextEnv.loadEnvConfig(process.cwd());

execSync("npx next build", { stdio: "inherit" });
await rm("deploy", { recursive: true, force: true });
await mkdir("deploy");
// The app sits one folder down because cPanel manages node_modules in the top folder itself.
await cp(".next/standalone", "deploy/site", { recursive: true, verbatimSymlinks: true });
for (const file of [".env", ".env.production"]) await rm(`deploy/site/${file}`, { force: true });
await cp(".next/static", "deploy/site/.next/static", { recursive: true });
await cp("public", "deploy/site/public", { recursive: true });
await cp("db/schema.sql", "deploy/schema.sql");
await writeFile("deploy/app.js", 'process.env.NODE_ENV = "production";\nrequire("./site/server.js");\n');
await writeFile("deploy/package.json", JSON.stringify({ name: "everora-life", private: true, engines: { node: ">=22" } }, null, 2));
// One file to upload. cPanel's File Manager can extract it.
execSync("tar -czf deploy.tar.gz -C deploy .");
console.log(`\nReady: ./deploy and deploy.tar.gz (${process.env.SITE_MODE === "live" ? "LIVE" : "private preview"})`);
