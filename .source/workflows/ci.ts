import {
  artifact,
  defineWorkflow,
  manual,
  pullRequest,
  push,
  setup,
} from "@tanstack-source/ci";

const egress = ["nodejs.org", "registry.npmjs.org"];

const install = [
  setup.node({ version: "24.22" }),
  setup.pnpm(),
  { name: "Install", run: "pnpm install --frozen-lockfile" },
];

// WARNING: GitHub Actions still gates `main` and deploys, so keep these checks the same as .github/workflows/ci.yml.
// WARNING: a pull request takes `egress` from its base branch. To try a new host before the merge, run `src ci start ci --ref <branch>`.
export default defineWorkflow("ci", {
  on: [pullRequest(), push({ branches: ["main"] }), manual()],
})
  .job("secrets", {
    checkout: { depth: 0 },
    // WARNING: update the tag and digest together with .github/workflows/secrets.yml.
    image:
      "ghcr.io/gitleaks/gitleaks:v8.30.1@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f",
    steps: [
      {
        name: "Scan commit history",
        run: `git config --global --add safe.directory "$PWD"
git rev-parse --verify HEAD
gitleaks git --redact --log-opts="--diff-merges=first-parent HEAD"`,
      },
    ],
    timeoutMinutes: 5,
  })
  .job("static", {
    egress,
    steps: [
      ...install,
      { name: "Migrate", run: "pnpm exec void db migrate" },
      { name: "Build, check and test", run: "pnpm exec vp run ready" },
    ],
    timeoutMinutes: 15,
  })
  .job("browser", {
    egress,
    // WARNING: update the tag and digest together with @playwright/test in package.json.
    image:
      "mcr.microsoft.com/playwright:v1.66.1-resolute@sha256:07fc423d482c7c7f6d901f2f0ed3b1c8d091210f10d413a4ea03d8d3a24ec8d7",
    matrix: { browser: ["chromium", "webkit"] },
    steps: [
      ...install,
      {
        do: async (ctx) => {
          ctx.afterJob(
            async (after) => {
              await artifact({
                name: `traces-${ctx.matrix.browser}`,
                paths: ["test-results/**/trace.zip"],
                retentionDays: 3,
              }).do(after);
            },
            { always: true, name: "Save failed Playwright traces" }
          );
          await ctx.sh`pnpm exec playwright test --project=${ctx.matrix.browser} --forbid-only`;
        },
        name: "Browser tests",
      },
    ],
    timeoutMinutes: 15,
  })
  .requireAll("ready", { needs: ["secrets", "static", "browser"] });
