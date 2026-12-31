# Repository guidance

This is the canonical instruction file for this repository. Claude Code loads it through
`CLAUDE.md`.

## Start here

- Inspect branch, upstream divergence, status, and diff before editing.
- Preserve pre-existing changes and keep unrelated work out of the patch.
- Use the repository's existing runtime, package manager, framework, and deployment model.
- Do not refactor an existing project into the preferred new-project stack unless explicitly requested.
- Verify current documentation before changing version-dependent dependencies or hosting behavior.

## Project

This is a static, editorial local-history site for Hofstetten.

It uses Astro, Tailwind CSS, Bun, static output, Docker for testing, and GitHub Pages. It has no database, CMS, or client framework.

## Project rules

- Use Bun and preserve `bun.lock`.
- Keep historical claims specific, sourced, and distinguish verified facts from inference.
- Preserve static output, accessibility, responsive images, and reduced-motion behavior.
- Reuse the established editorial design rather than adding generic decorative sections.
- Verify image licensing, acquisition source, and attribution.
- Verify the www redirect to the apex on GitHub Pages, including path and query. The legacy origin header applies only to the container tests.

The homepage follows the January 2027 Berlin date window. Keep `/2027/` available
year-round with the same scene, reduced-motion support, no analytics and no sitemap entry.

## Commands

- `bun run check`: Astro validation
- `bun run test`: tests
- `bun run build`: production build
- CI builds the production image once, copies its `dist` for the host test suite,
  and runs the same image for the container smoke. Keep these checks on the
  image output instead of adding a second site build.
- `bun run test` builds first, then checks the real server and crawls internal
  pages and referenced assets, including responsive images and CSS fonts.
- `SMOKE_ORIGIN_SECRET=<test secret> bun run test:smoke -- <base URL>` runs
  the same checks against an already running test server. CI exercises the
  production Docker image with an isolated origin secret, including origin
  access protection, security/cache headers, MIME types and 404 responses.

## Verification

`main` requires an up-to-date pull request with `check` (GitHub Actions) and
`GitGuardian Security Checks` passing, including for administrators. No
second-person approval is required. Do not bypass or temporarily disable
protection to ship a change.

Run the relevant checks and exercise the affected workflow, endpoint, or generated artifact.
State clearly when authenticated, database, deployment, or live verification was not possible.

## Maintaining instructions

Update `AGENTS.md` when verified, durable repository behavior changes. Keep it concise and
move detailed explanations into `docs/`. Keep `CLAUDE.md` as the compatibility import
unless Claude-specific guidance is genuinely required.

## Analytics privacy

public/analytics-consent.js gates both Umami scripts behind an explicit choice.
Keep it consistent with the same asset in the other managed websites. Reject
and withdraw must stop requests, including beacon/keepalive sends. The loader
honors DNT/GPC, excludes query-bearing and authenticated routes, and strips
individual event data and titles. Server-side strict masking and replay limits
are owned by web-host-gitops analytics/websites.json. Never rely on recorder
data-mask-level attributes. Keep the site's privacy notice and providers aligned.

## Dependency audit gate

CI runs `bun audit` against the committed lockfile, including the build
dependencies used to generate the published site.
Do not replace the lockfile audit with an empty Dependabot PR queue or suppress
an advisory merely to make the gate pass.

## Main-only branch lifecycle and security reporting

`main` is the only retained local and remote branch for this active
repository. Temporary PR branches are allowed only while work is in progress.
Keep required checks and branch protections; never bypass them to avoid a branch.
Before finishing, merge validated work, delete the remote and local task branches,
remove clean worktrees created for the task, and verify that only `main` remains
with `git ls-remote --heads origin` and `git for-each-ref refs/heads`.

If a task cannot safely merge, preserve commits in a verified Git bundle outside
the checkout and save staged, unstaged and untracked changes. Detach any retained
worktree before deleting its task branch, and report the unfinished work and
recovery location. Never discard unrelated changes, retain an `archive/` branch,
or modify an archived repository to satisfy cleanup. A later explicit owner
instruction can retain a branch.

Follow `SECURITY.md` for vulnerability reports. Keep reports private and omit
credentials, production records and personal data from public issues and commits.

## Production security gates

GitHub Pages publishes only the tested dist from the main-branch image.
Keep the custom domain in repository Pages settings. Keep an always-running push
workflow and do not cancel its main-branch runs. PR branch cleanup never
justifies bypassing CI. Public repositories also enforce CodeQL results on main.
CI builds the production image once and runs its scan and functional checks in
the same job, alongside separate source checks. It publishes the static site only
after both jobs pass. The scheduled
container security workflow independently rebuilds and scans. Retain the full
scan report. Fixable HIGH/CRITICAL findings block delivery;
upstream-unfixed findings remain visible and require explicit review. Do not add
blanket scanner ignores or weaken these gates to make a release pass.

Runtime APK security upgrades are keyed to `RAILWAY_GIT_COMMIT_SHA` so a new
release cannot reuse an outdated package-upgrade layer from the build cache.
Keep the commit build argument in the container scan workflow as well.
