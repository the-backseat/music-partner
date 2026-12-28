# Issue tracker: TanStack Source, in sync with GitHub

Issues and specs for this repo live on TanStack Source, and sync copies them to GitHub and back. Use the `src` CLI, except for two things that only GitHub has: **sub-issues** and **blocking**. Use `gh` for those. It finds the repo through the `github` remote. An issue opened with a person's login has the same number on both sides.

An issue that `src issue create` reports as "on TanStack Source only" is not on GitHub: `gh` cannot find it, and its number can mean another issue there. Fix the cause it gives before you add a sub-issue or a blocker.

## Conventions

- **Create an issue**: `src issue create --title "..." --body "..."`. Use a heredoc for multi-line bodies.
- **Read an issue**: `src issue view <number> --json number,title,body,labels,comments`.
- **List issues**: `src issue list --state open --limit 100 --json number,title,labels,assignees` with appropriate `--label` and `--state` filters. It gives no body and no comments: read each issue for those.
- **Make an issue a sub-issue of a parent**: `gh issue create --parent <parent> ...`, or `gh issue edit <parent> --add-sub-issue <child>` afterwards (`gh` 2.94+). Older `gh`: `gh api --method POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>` (database id, as in **Blocking** below). Without sub-issues, put `Part of #<parent>` at the top of the child body.
- **Blocking**: GitHub's **native issue dependencies**, the canonical, UI-visible representation. Add an edge with `gh issue create --blocked-by <n>,<n> ...` or `gh issue edit <child> --add-blocked-by <blocker>` (`gh` 2.94+). Older `gh`: `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, where `<blocker-db-id>` is the blocker's numeric **database id** (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`, _not_ the `#number` or `node_id`). Where dependencies aren't available, fall back to a `Blocked by: #<n>, #<n>` line at the top of the child body. A ticket is unblocked when every blocker is closed.
- **Count open blockers**: `gh api repos/<owner>/<repo>/issues/<n> --jq .issue_dependencies_summary.blocked_by` (open blockers only; 0 means startable). `gh issue view <n> --json blockedBy` also lists closed blockers, so filter it: `--jq '[.blockedBy.nodes[] | select(.state == "OPEN")] | length'`.
- **Comment on an issue**: `src issue comment <number> --body "..."`
- **Apply / remove labels**: `src issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Missing label**: the skills use `ready-for-agent`, `wayfinder:map` and `wayfinder:<type>`. Create one on both sides, with `src label create` and `gh label create`, the first time it is needed.
- **Close**: post the explanation with `src issue comment <number> --body "..."`, then `src issue close <number>`.

Infer the repo from `git remote -v`; `src` and `gh` do this automatically when run inside a clone.

File issues only into the user's own repo. Never file into `mattpocock/skills` (the repo these skills come from) unless the user owns it. Before the first `src issue create` of a session, check the target with `src repo view --json nameWithOwner` and confirm it with the user if it is not their repo.

## When a skill says "publish to the issue tracker"

Create an issue as in **Create an issue** above.

## When a skill says "fetch the relevant ticket"

Read it as in **Read an issue** above.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a single issue with **child** issues as tickets.

- **Map**: a single issue labelled `wayfinder:map`, holding the Notes / Decisions-so-far / Fog body. `src issue create --label wayfinder:map`.
- **Child ticket**: an issue linked to the map as a GitHub sub-issue (see **Make an issue a sub-issue of a parent**). Where sub-issues aren't enabled, add the child to a task list in the map body and put `Part of #<map>` at the top of the child body. Labels: `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Once claimed, the ticket is assigned to the driving dev.
- **Blocking**: see **Blocking** under Conventions.
- **Frontier query**: list the map's open sub-issues with no assignee and no open blocker, in map order; the first wins. `gh api --paginate repos/{owner}/{repo}/issues/<map>/sub_issues --jq '.[] | select(.state == "open" and (.assignees | length) == 0 and .issue_dependencies_summary.blocked_by == 0) | "#\(.number) \(.title)"'`. Without sub-issues, read the children from the map's task list instead, and drop any with an assignee or an open issue in its `Blocked by` line.
- **Claim**: `src issue edit <n> --add-assignee @me`, the session's first write.
- **Resolve**: `src issue comment <n> --body "<answer>"`, then `src issue close <n>`, then add a context pointer (gist + link) under the map's `## Decisions so far` heading.
