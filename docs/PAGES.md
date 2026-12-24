# Tim Gabaree page guide

Reviewed December 23, 2026. All 19 canonical pages in the [XML sitemap](https://timgabaree.com/sitemap.xml) returned HTTP 200. Their HTML matched the local build after trimming surrounding whitespace. This is a release snapshot. Search engines decide separately which pages to index.

[Site operations](SITE.md) · [Project overview](../README.md)

Each listed HTML page also has [plain text](https://timgabaree.com/text/index.txt) and [JSON](https://timgabaree.com/sources/index.json). The links at the bottom of the page point to its own alternatives. Use the HTML URL when citing or sharing.

## Core pages

| Page and route | Purpose | Editing entry point |
| --- | --- | --- |
| [Tim Gabaree](https://timgabaree.com/)<br>`/` | Tim Gabaree brings go-to-market (GTM) strategy and execution together, leading operations and IT teams to deliver products, services, and business transformations. | [`src/pages/index.astro`](../src/pages/index.astro) |
| [About Tim Gabaree](https://timgabaree.com/about)<br>`/about` | Meet Tim Gabaree, a CIO, technology and operations executive, independent board director, Army veteran, husband, father, and lifelong learner. | [`src/pages/about.astro`](../src/pages/about.astro) |
| [AI assistant tools](https://timgabaree.com/assistant-tools)<br>`/assistant-tools` | Try an example, copy the visible question for a web assistant or review optional connection instructions. | [`src/pages/assistant-tools.astro`](../src/pages/assistant-tools.astro) |
| [Connect with Tim Gabaree](https://timgabaree.com/contact)<br>`/contact` | Route an executive inquiry to Tim with the selected role or mandate. | [`src/pages/contact.astro`](../src/pages/contact.astro) |
| [Executive Engagements](https://timgabaree.com/executive-engagements)<br>`/executive-engagements` | Explore permanent CIO, COO and CTO roles with Tim Gabaree, along with interim leadership, fractional assignments and board opportunities. | [`src/pages/executive-engagements/index.astro`](../src/pages/executive-engagements/index.astro) |
| [Board Oversight of Growth, Investment & Risk](https://timgabaree.com/governance)<br>`/governance` | Tim Gabaree shares the questions he brings to the boardroom about customer commitments, capital at risk, delivery margins, and management accountability. | [`src/pages/governance.astro`](../src/pages/governance.astro) |
| [Privacy Policy](https://timgabaree.com/privacy)<br>`/privacy` | Review information handling, analytics choices and contact options for privacy questions. | [`src/pages/privacy.astro`](../src/pages/privacy.astro) |
| [Sitemap](https://timgabaree.com/sitemap)<br>`/sitemap` | Explore the public pages and indexed images on Tim Gabaree’s website. | [`src/pages/sitemap.astro`](../src/pages/sitemap.astro) |
| [Technology Behind the Customer Promise](https://timgabaree.com/technology-leadership)<br>`/technology-leadership` | Tim Gabaree connects contract scope, cost, and terms to delivery, from a $100M-plus cybersecurity project to an $80M secure facility with improved margins. | [`src/pages/technology-leadership.astro`](../src/pages/technology-leadership.astro) |
| [How Operating Decisions Drive Revenue and Margin](https://timgabaree.com/value-creation)<br>`/value-creation` | Tim Gabaree raised engineering billable utilization from 60% to 93%, generating $2 million in additional revenue. See how he evaluates costs and savings. | [`src/pages/value-creation.astro`](../src/pages/value-creation.astro) |

## Executive mandates

| Page and route | Purpose | Editing entry point |
| --- | --- | --- |
| [Board & Executive Advisory](https://timgabaree.com/executive-engagements/board-advisory)<br>`/executive-engagements/board-advisory` | Help boards and CEOs focus on the decisions, investments and future leaders that sustain growth. | [`src/data/engagements.json`](../src/data/engagements.json) |
| [Business Transformation](https://timgabaree.com/executive-engagements/business-transformation)<br>`/executive-engagements/business-transformation` | Simplify work across departments and give teams the skills and authority to keep improving it. | [`src/data/engagements.json`](../src/data/engagements.json) |
| [Chief Information Officer (CIO)](https://timgabaree.com/executive-engagements/cio)<br>`/executive-engagements/cio` | Simplify how teams use technology and build secure, reliable systems that support growth. | [`src/data/engagements.json`](../src/data/engagements.json) |
| [Chief Operating Officer (COO)](https://timgabaree.com/executive-engagements/coo)<br>`/executive-engagements/coo` | Streamline operations and develop the people and processes that sustain profitable growth. | [`src/data/engagements.json`](../src/data/engagements.json) |
| [Chief Technology Officer (CTO)](https://timgabaree.com/executive-engagements/cto)<br>`/executive-engagements/cto` | Improve the product to retain customers, win new business and reach new markets. | [`src/data/engagements.json`](../src/data/engagements.json) |
| [Fractional Executive Leadership](https://timgabaree.com/executive-engagements/fractional)<br>`/executive-engagements/fractional` | Simplify routine approvals and build the management experience a growing business needs. | [`src/data/engagements.json`](../src/data/engagements.json) |
| [Interim Executive Leadership](https://timgabaree.com/executive-engagements/interim)<br>`/executive-engagements/interim` | Keep commitments during a transition and give the next leader a team that can make decisions and deliver. | [`src/data/engagements.json`](../src/data/engagements.json) |
| [Private Equity & Portfolio Operations](https://timgabaree.com/executive-engagements/portfolio-operations)<br>`/executive-engagements/portfolio-operations` | Improve how portfolio companies operate and help their leaders sustain profitable growth. | [`src/data/engagements.json`](../src/data/engagements.json) |
| [Turnaround & Program Recovery](https://timgabaree.com/executive-engagements/program-recovery)<br>`/executive-engagements/program-recovery` | Restore delivery and customer trust, then help other teams spot and resolve problems sooner. | [`src/data/engagements.json`](../src/data/engagements.json) |

## Other responses

The [404 template](../src/pages/404.astro) helps visitors recover from broken links. It stays outside the sitemap. The confirmation page at `/thank-you` stays out of search. Check successful form handling separately from actual inbox delivery.
