# timgabaree.com — Website update buttons

Account identifiers in this guide are placeholders. The workflow reads actual values from its configuration; do not replace working configuration values to match these examples.

Open **Run → Run… → WEBSITE WORKFLOW** in WebStorm. Choose a numbered action and click Run. You can also expand `package.json` in the npm tool window and run a `site:` action, or open this folder's numbered `.command` files. Every action prints its description before doing anything. Prompts appear in the Run console; click there to type your answer and press Enter. If your console cannot accept input, use the matching `npm run site:...` command in WebStorm Terminal after `nvm use`.

| Step | Action | Effect |
| --- | --- | --- |
| 00 | `npm run site:help` — START HERE - Instructions | Print the workflow guide; no changes. |
| 01 | `npm run site:preview` — Preview on this Mac | Local preview only. Stop with Control+C or the red Stop button. |
| 02 | `npm run site:check` — Check and build - No upload | Code checks, tests, production build and dry run. No upload. |
| 03 | `npm run site:commit` — Save changes in Git - Local only | Review and commit ALL listed changes after confirmation. No push. |
| 04 | `npm run site:push` — Send commits to GitHub - Not live | Push the clean release branch after confirmation. No website deployment. |
| 05 | `npm run site:upload` — Upload to Cloudflare - NOT LIVE | Check and upload the GitHub-saved revision after confirmation. Live traffic stays unchanged. |
| 06 | `npm run site:publish` — PUBLISH LIVE WEBSITE | Publish the saved version at 100 percent after explicit confirmation. |
| 07 | `npm run site:verify` — Verify the live website | Check live pages and assets. No contact email. |
| 08 | `npm run site:login` — Sign in to Cloudflare if needed | Normal browser sign-in only. No deployment. |

## Normal update

1. Edit and save the Astro files in this project, not the PHP project.
2. Run **01** and inspect your changes in the printed local URL. Stop the preview when finished.
3. Run **02**. Fix any failed check before proceeding.
4. Run **03**. Review the file list and actual differences in WebStorm first. This action commits **all listed non-ignored changes**, including new files and previously staged files. Enter a short message, then type `COMMIT timgabaree.com`. To select only some files, cancel and use WebStorm's Commit window instead.
5. Run **04**, then type `PUSH timgabaree.com`. Confirm the commit appears on GitHub. This does not publish the website.
6. Run **05**, then type `UPLOAD timgabaree.com`. It requires a clean project matching GitHub, rechecks the build, and saves the uploaded version ID. It does not make that version live.
7. Run **06** only when ready to go live. It displays the Worker, commit and version. Type `PUBLISH timgabaree.com`. It publishes **only the version saved by step 05** at 100% traffic, not an arbitrary latest version.
8. Run **07**, then review the changed pages in your browser. Automated checks are not a full visual, accessibility or performance audit. They do not send contact inquiries.

Each step is separate. Clicking a step does not automatically execute later steps. Blank or incorrect approval cancels the action. If you change source files after step 05, commit and push them and repeat step 05 before publishing. If a step fails, stop and inspect the output; there is no force push or automatic rollback.

## Setup and boundaries

- Repository: `timgabaree/timgabaree.com-astro`; release branch: `master`.
- Production Worker: `timgabaree-com-astro-production`; account: `YOUR_CLOUDFLARE_ACCOUNT_ID`.
- These WebStorm configurations select Node **24.24.0** from your existing nvm installation. On another computer, install the version in `.nvmrc` and adjust the interpreter if needed.
- For a fresh checkout or changed dependencies, run `nvm use` then `npm ci` in this project's Terminal. Stop if installation fails. Existing dependencies are not automatically reinstalled on every preview.
- Run **08** only if Cloudflare says you need to sign in. Credentials remain in the existing Cloudflare login storage; never enter API keys in these scripts or Git.
- Upload and publish use version-only commands. They do **not** deploy routes, edit DNS or touch GoDaddy. They affect only this website. Changes to bindings, migrations, domains, routes or secrets need a separate reviewed procedure.
- Build files, upload receipts and local evidence are not committed. Receipts are in the ignored `.website-workflow-local/` folder. GitHub gets source files, original assets, scripts and notes—not `node_modules`, generated builds, passwords or API keys. Filename checks are an extra guard, not a complete secret scanner; review all changes yourself.
- Notes-only updates need steps **03–04**, not a website deployment. These buttons intentionally target production, not protected staging.

## Troubleshooting

- **No buttons yet?** Reopen this project or use `package.json` → the npm tool window. Shared configurations live in `.run/` and are safe to commit.
- **Wrong branch / repository?** Stop and select the correct Astro project. Do not rename a branch or change a remote just to silence the check.
- **Push rejected?** Another revision may be on GitHub. Review and reconcile it normally; never force push to make this workflow pass.
- **Missing saved upload?** Run step 05 again. It must complete before step 06 can publish.
- **Source changed after upload?** Commit, push and upload the updated revision. A newer GitHub commit does not change a saved Cloudflare version.
- **Live check failed?** Record the error and inspect the page. Do not blindly rerun the publishing action. Cloudflare keeps prior versions for a separately reviewed rollback.

## UptimeRobot release check

Steps 02 and 05 check the built homepage and contact page against the exact UptimeRobot keywords in site.json, plus any monitored PDF path. Step 07 also checks the live content, HTTPS redirect, production contact readiness and any monitored PDF. It does not send email or edit UptimeRobot.

For every release, open [UptimeRobot](https://dashboard.uptimerobot.com/monitors) and compare the site's actual keyword and URL settings with site.json. Investigate a mismatch before changing either. For an intentional title or URL change, update site.json with the approved HTML or path, then update the matching monitor when the new page is live. Preserve the existing alerts, TLS checks and intervals. After the next poll, confirm the site group is up, including the email monitors, and verify any incident has resolved. If the production page is wrong, repair the page instead of weakening the monitor.

## IndexNow

Run `npm run site:verify` after each successful production deployment from the release checkout. Verification checks the public key and sitemap before notifying IndexNow. Keep the ignored .website-workflow-local directory between releases. A new checkout submits the full sitemap once. Later runs send added, changed and removed pages. HTTP 202 means key validation is pending. On failure, retry verification without republishing.

## Public sources on every release

Add each public page to the XML sitemap and include new offerings or approved archive entries in the public catalog. Keep private material, drafts, submissions and confirmation pages out. Use a canonical URL and meaningful HTML inside main that works without scripts. Keep crawler and training preferences unchanged unless approved.

Use npm run build and then npm run preview for the generated formats. The editing server alone does not run the final processing step. Step 02 regenerates the plain text and JSON from the same HTML and checks coverage. Review the bottom links, metadata and direct URLs in Chrome before release. Compare new pages with JavaScript disabled. Verify any published transcript against its citation guide and check passage links and speaker changes. Leave unknown details unclaimed.

Step 07 checks both indexes and every generated file against the production build, including passage anchors. Keep the existing uptime checks. After publication compare public web answers in fresh chats with and without the homepage URL. Record crawler errors separately from missing citations. Review regularly for changes in provider controls.

## XML sitemap and search consoles

Step 02 reconciles the production sitemap with canonical HTML pages. Give new pages an explicit index directive and add curated images and accurate lastmod dates to the sitemap source when known. Review additions and removals before publishing. Alternate files point back to HTML and stay out of the XML.

After a recorded publication and live verification, step 07 checks the live XML, runs IndexNow and submits the sitemap separately to Google Search Console and Bing Webmaster Tools. It skips repeat acceptances for the same release. Optional process-only inputs are GSC_ACCESS_TOKEN with webmasters scope, GSC_PROPERTY for an HTTPS prefix instead of the default domain property, and BING_WEBMASTER_API_KEY. Never put credentials in files, commit them or send them in chat.

When either API is unavailable or pending, use the existing signed-in Chrome profile. Select the exact domain in Google Search Console and Bing Webmaster Tools. Open Sitemaps and submit or resubmit https://timgabaree.com/sitemap.xml for pending providers. Record site, version, date, status and any errors in the release notes. Check the last read date and coverage in the weekly review. Distinguish submission, processing and indexing. Do not claim completion while a console is pending.

## Maintaining the page guide

Review [design and operations](../docs/SITE.md) and [the 19-page inventory](../docs/PAGES.md) when changing the site. For each added URL record its visitor purpose, editing location and expected next action. Update the canonical and both sitemaps. Compare the live XML with the release build and inspect the changed HTML in a browser. Refresh dated counts after verification. A documentation-only commit can follow a published revision without changing the running site.

Check the complete production `robots.txt` after Cloudflare adds its rules. Verify Google-Extended separately from Googlebot and keep any endpoint restrictions. If the rules change, request a robots recrawl in Search Console. Record the last actual fetch separately from the request. Review training permission when Google supports independent controls.

## Canonical metadata checks

Search engines can find old page addresses in structured data even when the visible links are correct. The release check and upload now checks every generated HTML file against the XML sitemap. Each listed page needs one matching canonical link, one matching Open Graph URL and valid JSON-LD. Unlisted HTML pages must declare noindex. Nested references to old internal HTML addresses fail the check. External citations, media, fragments and contact parameters are allowed.

Fix the source and rebuild before uploading. After publication, site verification checks the live sitemap and every listed page without following redirects. It compares the metadata with the build before IndexNow runs. Investigate any mismatch before submitting the sitemap.

To repeat just this check against a fresh production build without submitting anything, run `node WEBSITE-WORKFLOW/metadata.mjs dist-production timgabaree.com --live`. Omit `--live` for a local check.

The same checks scan printed page text and link destinations for old internal .html and .htm addresses. A working redirect still leaves readers copying an outdated URL. Update the source citation or link to its canonical address, preserve redirects for earlier references and rebuild. Verify any copy buttons against the displayed text. External records and file downloads such as PDFs keep their original addresses.
