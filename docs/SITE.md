# Tim Gabaree · Design and operations

[Overview](../README.md) · [Page guide](PAGES.md) · [Release workflow](../WEBSITE-WORKFLOW/00-START-HERE.md)

## What a visitor needs

The site helps hiring teams assess Tim for permanent CIO, COO and CTO roles. Six additional mandates cover interim leadership, fractional work, transformation, recovery, portfolio operations and board advice. Permanent roles lead the directory so the consulting options do not obscure the executive search.

Each role pairs strategy with hands-on work. The first 30, 60 and 90 days describe examples of progress. Longer horizons explain how the team can sustain results through coaching, operating routines and succession planning. These are illustrative plans, never guarantees. Each topic leads to the contact form so a recruiter can preserve the context of the role.

### A decision a hiring team can evaluate

Compare the [CIO](https://timgabaree.com/executive-engagements/cio) and [CTO](https://timgabaree.com/executive-engagements/cto) examples. A CIO might trace a missed shipment through the systems that support an order. A CTO might investigate where customers struggle with a product and which improvement could support growth. Both need to explain their recommendation to the CEO, work alongside the team and develop someone who can make the next decision.

**Implementation.** [The engagement data](../src/data/engagements.json) supplies the [directory](../src/pages/executive-engagements/index.astro) and [role template](../src/pages/executive-engagements/%5Bslug%5D.astro). Follow a role ID from the directory to the catalog and the contact topic. A wording change should preserve that ID so an existing recruiter link still selects the intended role. Keep measured results on the evidence pages separate from proposed milestones.

## How it works

### Public information and assistant access

A person can use the [assistant guide](https://timgabaree.com/assistant-tools) without a connection. The example runs in the browser. The copy button copies the displayed question, including its starting URL. A web assistant still decides whether to retrieve a page. A connected client can instead request a structured result.

1. Astro builds public HTML and [catalog data](../src/pages/agent-catalog.json.js). [The source generator](../scripts/render-sources.mjs) follows the canonical sitemap and reads the main content. It omits forms, scripts and hidden elements. It writes a text copy, a JSON description and two indexes. This avoids a second editorial copy drifting from the page.
2. [WebMCP registration](../public/js/webmcp.js) detects browser support and registers tools from [the shared implementation](../public/js/agent-tools.js). Browsers without that interface still have regular links and the interactive example.
3. [The Worker](../worker/agents.ts) exposes `/.well-known/api-catalog`, `/agent-tools.json` and `/mcp`. The stateless MCP endpoint accepts JSON POST requests with a 16 KiB body limit. It rejects a supplied cross-origin Origin header. Responses use `no-store`. The public catalog contains no customer intake data.
4. The inquiry tool prepares a draft. The person reviews it and uses the normal contact form. Tool execution does not send mail, reserve time or authorize a purchase.

**Available tools** — `list_engagements`, `get_engagement_details`, `match_engagements`, `prepare_inquiry`, `compare_roles`.

### Reproducing the release checks

Run `npm run site:check` under the pinned Node version. Review the production output in `dist-production/`. Check that each sitemap URL has an HTML page, a text alternate and a JSON source. For example, the homepage maps to `/text/home.txt` and `/sources/home.json`. The XML feed contains canonical HTML pages only.

After publication, [source verification](../scripts/verify-sources.mjs) compares live alternate files with the build using SHA-256 and checks response types. A byte match once passed while Chrome displayed broken punctuation. The response lacked a character encoding, so the Worker now declares UTF-8 and the check asserts it. Open a text page with curly punctuation in a browser as a final check.

On December 23, 2026, two MCP clients exercised every listed tool and read the public catalog. The visible copy question matched the pasted text. Repeat public search tests independently of connected tests so access through one route cannot mask failure on another.

### Google discovery and permission

[The site policy](../public/robots.txt) allows Google-Extended on public pages. Cloudflare Bot Preference Sync must remain off for this zone because it added a second group denying the same paths. The site now maintains the other named crawler restrictions and general content signals. Check the list as providers change. Keep enforcement rules separate. A crawler permission cannot guarantee retrieval or indexing. Revisit the exception if Google separates training from grounding.

Astro 7.5.3 fixes the dynamic tag and Node image endpoint advisories. SVGO uses scoped overrides for css-select and css-what to avoid vulnerable transitive versions. Revisit these when SVGO updates its supported ranges. Run npm audit, the SVG test and the production checks after any dependency change.

This decision accepts the [current link between training and non-Search grounding](https://developers.google.com/crawling/docs/google-extended). Reassess when independent training controls are supported. Keep other providers’ rules intact. Google accepted a robots recrawl request. Immediate Gemini tests still missed the requested pages, including when given the homepage. The request does not establish that Google has refreshed its stored policy.

### What should a role comparison return?

A recruiter needs comparable plans for the same period. The browser and server call `compare_roles` with `{"first":"cio","second":"cto"}`. The handler resolves two distinct catalog IDs and takes the first three milestones from each role. A change in array order can silently turn a first-quarter comparison into a five-year plan. After changing milestones, inspect both the labels and the order.

The result contains two roles with their own source URLs and questions. An unknown ID should fail validation. The preparatory inquiry tool returns `requiresHumanReview: true`. It has no mail transport.

### Focused verification

Check the comparison and input validation. Run from the project root with the pinned Node version and dependencies installed.

```sh
node --test tests/agent-tools.test.mjs
```

## What the checks establish

On December 23, 2026, all 19 entries in [the live sitemap](https://timgabaree.com/sitemap.xml) returned 200 without following redirects. Canonical URLs matched and the HTML matched the local output after trimming surrounding whitespace. This check covers the page response. It cannot establish ranking, inbox delivery or whether an assistant will cite a page.

When a page changes, update [the page guide](PAGES.md), its inbound links, metadata and sitemap together. Verify publication before notifying search engines. Compare sitemap processing with individual URL inspection. Keep historical results dated and record any exceptions separately.
