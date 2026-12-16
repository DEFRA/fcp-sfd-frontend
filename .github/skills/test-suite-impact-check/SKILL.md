---
name: test-suite-impact-check
description: Quick check for whether changed code could break the deployed fcp-sfd-auto-test-suite end-to-end journeys (visible text, routes, headings, form labels, element IDs). Use when asked to check for test suite breakage, when reviewing or creating a PR that touches views, routes, client code or presenters, or before merging.
---

# Auto test suite impact check

A quick, cheap check: does this change alter anything the deployed
[`fcp-sfd-auto-test-suite`](https://github.com/DEFRA/fcp-sfd-auto-test-suite) journeys rely on?

This is **not** a substitute for running the suite. It is a fast "does anything here look risky"
pass intended to run on every PR, in seconds, with no Docker, no deployment and no test
environment access. The suite itself runs against the deployed **test** environment with real
Defra ID and real test users; do not try to run it as part of this check.

Run every command from the repository root. Shell state does not carry between commands, so every
command below sets the variables it needs. Finish Step 1 before starting Step 2.

## Step 1: Scope — is this check relevant?

Compare against the point the branch left `main`. This covers committed **and** uncommitted
changes to tracked files, so it works both on a finished branch and before `create-pr` commits
anything. New untracked files are pure additions and can't break existing suite references.

```bash
BASE=$(git merge-base main HEAD) && git diff --name-only "$BASE"
```

Only continue if changed files include any of:

- `src/views/**` (`.njk` templates — headings, link/button text, labels, error messages)
- `src/routes/**` (URL paths and redirects)
- `src/client/**` (client-side behaviour that changes rendered markup)
- `src/presenters/**` (back links, formatted text, conditional content)

If none of these changed, report **"No UI/route-affecting changes — auto test suite impact check
skipped."** with verdict `SKIPPED`, and stop. Do not fetch the suite repo.

## Step 2: Get a local reference copy of the suite

The suite isn't checked out alongside this repo. Keep a small cached sparse checkout of its
`features/` (Gherkin) and `tests/` (step definitions, helpers) folders — no install, no
`node_modules`. Run this block as one command:

```bash
CACHE=~/.cache/defra-skills/fcp-sfd-auto-test-suite
fresh() { [ -n "$(find "$CACHE/.git/last-update" -mmin -10 2>/dev/null)" ]; }
update_cache() {
  if [ -d "$CACHE/.git" ]; then
    git -C "$CACHE" fetch -q --depth 1 origin main && git -C "$CACHE" reset -q --hard origin/main
  else
    mkdir -p "$(dirname "$CACHE")" &&
      git clone -q --depth 1 --filter=blob:none --sparse https://github.com/DEFRA/fcp-sfd-auto-test-suite.git "$CACHE" &&
      git -C "$CACHE" sparse-checkout set features tests
  fi && touch "$CACHE/.git/last-update"
}
if fresh; then echo "Cache: reused"
elif update_cache 2>/dev/null || { sleep 5; fresh || update_cache; }; then echo "Cache: updated"
else echo "CACHE UPDATE FAILED"; fi
git -C "$CACHE" log -1 --format='Suite at %h (%cr)' 2>/dev/null || echo "NO CACHE"
```

First run takes a few seconds. The cache is reused without fetching for 10 minutes after an
update, so repeat runs are instant. If another session is updating the cache at the same moment,
the block waits and checks again rather than failing.

- **`Cache: reused` or `Cache: updated`:** carry on.
- **`CACHE UPDATE FAILED` with a "Suite at" line:** carry on with the existing copy, and say the
  result may be out of date and which suite commit was checked.
- **`NO CACHE`** (no network or no access): do Step 3, then report verdict `UNCHECKED` and list
  the changes found so they can be checked by hand. Don't report `CLEAR`.

## Step 3: Find the changes the suite might depend on

```bash
BASE=$(git merge-base main HEAD) && git diff -U0 "$BASE" -- src/views src/routes src/client src/presenters
```

`-U0` keeps the output small; read more of a file only when you need context. Hunk headers
(`@@ -old,n +new,m @@`) give the line numbers to report.

Pull out every **removed or changed** value of these kinds. Ignore pure additions — the suite
can't depend on something that doesn't exist yet.

- **Visible text**: headings (`<h1>`, `govuk-heading-*`), `pageTitle` values (the suite asserts
  full titles such as "Cookies - Farm and Land Service - GOV.UK"), link and button text, error
  summary and message text, success banner text, panel titles. The suite asserts on these
  with `getByRole('heading'|'link'|'button', { name: ... })` and text matches, so rewording and
  casing changes matter, not just removals.
- **Route paths**: `path:` in route definitions, `h.redirect(...)` targets, and form `action`
  values. The suite checks these with `waitForURL(...)` and "the page URL should end with".
- **Element IDs and field names**: any changed `id` or `name`, written either as HTML
  (`id="address-1"`) or, more commonly here, as GOV.UK macro options (`id: "address-1"`,
  `name: "address1"`, `idPrefix: "..."`). The suite still uses ID selectors such as
  `//input[@id="address1"]`, so renaming an ID can break it even when nothing visible changes.
- **Form labels**: macro `label: { text: "..." }`, `fieldset.legend.text` and `hint` text, plus
  HTML `<label>` text. The suite fills fields by accessible name.
- **Summary list keys and change links**: `key: { text: "..." }` and `visuallyHiddenText`. The
  suite asserts on row keys and on link names like "Change personal email".
- **Structural selectors the suite anchors on**: `#main-content`, `.govuk-footer`,
  `.govuk-back-link`, `.govuk-heading-*` and success banner classes.

Ignore purely cosmetic changes (spacing, class reordering, comments) that don't alter rendered
text, routes, IDs or structure.

## Step 4: Search the suite for them

Grep the **old** value of each change from Step 3:

```bash
CACHE=~/.cache/defra-skills/fcp-sfd-auto-test-suite
grep -rn --fixed-strings -i "<old value>" "$CACHE/features" "$CACHE/tests"
```

- **Long text** (more than about five words): also grep a distinctive 3–5 word fragment of it,
  because the suite often asserts on part of a sentence.
- **IDs, field names and other single-word or numeric values**: add `-w`, so `address1` doesn't
  match `addressline1` and `12345678` doesn't match `123456789`.
- **Route paths**: grep with and without a trailing slash.
- **For each hit**, read the lines around it to find the scenario name (in `.feature` files) or
  the step text (the `Given`/`When`/`Then` string in step files). Step files are shared across
  journeys, so note when a hit is in a step that other pages may also use rather than assuming it
  belongs to the changed page.
- **Scenarios tagged `@knownIssue` or `@accessibility`** are excluded from the suite's default
  `npm test` run, which is what runs against test. Still list those hits, but label them "not in
  the default run".

## Step 5: Report

Use paths relative to each repo. Structure the output as:

- **At risk** — one entry per frontend change that matched, with every suite hit listed under it:
  - `Frontend:` file:line — what changed (old → new)
  - `Suite:` each file:line with its scenario or step text. Collapse repeated hits from the same
    step into one line with a list of line numbers.
  - One line on the likely failure (e.g. "ID changed from X to Y; the suite locates the input by
    `@id="X"`, so the step will time out")
- **Not flagged** — a short note of the other changes checked with no suite matches. This is
  still not a guarantee: the check only matches text.
- **Verdict**: `CLEAR` (no matches), `AT RISK` (one or more matches), `SKIPPED` (Step 1) or
  `UNCHECKED` (`NO CACHE` in Step 2). Add the suite commit checked and say if the cache may be
  out of date.

If `AT RISK`, recommend raising a matching `fcp-sfd-auto-test-suite` PR that updates the suite
lines listed, to merge before this change is deployed to test.

## Notes

- This check only catches breakage visible as text, route, ID or selector drift. It cannot catch
  auth, timing, data or permission-level issues — those still need the real suite against test.
- Changes in `src/services/**` or `src/mappers/**` can still change what a page shows (for
  example by returning different data). This check doesn't cover them, to keep it cheap.
- Keep it fast: don't install suite dependencies, don't run Playwright, don't start Docker.
