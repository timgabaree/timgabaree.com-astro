import {checkDiscovery} from './check-agents.mjs';
const discoveryPaths=await checkDiscovery();
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { assertSitemapMedia } from './assert-sitemap-media.mjs';

// Local files only: this suite never contacts the live site or sends email.
const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist-production');
let checks = 0;
const check = (actual, expected, label) => { assert.equal(actual, expected, label); checks++; };
const config = JSON.parse(await readFile(join(root, 'wrangler.production.jsonc'), 'utf8'));
check(config.name, 'timgabaree-com-astro-production', 'separate Worker');
check(config.account_id, '7459bd2037d71d23fd030e3542b9df61', 'intended account');
check(config.vars.ENVIRONMENT, 'production', 'production runtime');
check(config.vars.PRODUCTION_ENABLED, 'true', 'approved production launch enabled');
check(config.vars.CONTACT_MODE, 'resend', 'no dry-run success in production');
check(config.workers_dev, false, 'no public workers.dev address');
check(config.preview_urls, false, 'no public preview URLs');
// --unbound is only for the approved first deployment before hostname attachment.
const expectedRoutes = process.argv.includes('--unbound') ? [] : [
  { pattern: 'timgabaree.com', custom_domain: true },
  { pattern: 'www.timgabaree.com', custom_domain: true },
];
assert.deepEqual(config.routes, expectedRoutes, 'only approved production hostnames'); checks++;
check(config.assets.directory, './dist-production', 'separate production assets');
check(config.assets.run_worker_first, true, 'all assets behind launch gate');
check(config.durable_objects.bindings[0].script_name, undefined, 'contact security state remains isolated');
check(config.durable_objects.bindings[1].name, 'DELIVERY_STATUS', 'failure status binding');
check(config.durable_objects.bindings[1].class_name, 'DeliveryStatus', 'failure status class');
check(config.durable_objects.bindings[1].script_name, 'timgabaree-com-astro-email-monitor', 'only sanitized failure state is shared');
for (const key of ['RESEND_API_KEY', 'CONTACT_FROM', 'CONTACT_TO', 'STAGING_PASSWORD', 'STAGING_USER']) {
  check(Object.hasOwn(config.vars, key), false, `${key} not embedded`);
}

const roles = JSON.parse(await readFile(join(root,'src/data/engagements.json'),'utf8'));
const publicPages = ['assistant-tools', 'executive-engagements', ...roles.map(r=>'executive-engagements/'+r.slug), 'index', 'about', 'contact', 'governance', 'privacy', 'sitemap', 'technology-leadership', 'value-creation'];
const allPages = [...publicPages, 'thank-you', '404'];
const internal = new Set();
for (const page of allPages) {
  const html = await readFile(join(output, `${page}.html`), 'utf8');
  const robots = html.match(/<meta name="robots" content="([^"]+)"/)?.[1];
  assert.ok(robots, `${page} has robots metadata`); checks++;
  check(robots.includes('noindex'), !publicPages.includes(page), `${page} correct indexing`);
  check(html.includes('src="/js/analytics.js"'), true, `${page} production analytics loader`);
  check(html.includes('googletagmanager.com/ns.html'), false, `${page} no consent-bypassing iframe`);
  check(html.includes('href="https://www.googletagmanager.com"'), false, `${page} no pre-consent Google connection`);
  check(html.includes('data-analytics-panel'), true, `${page} analytics choice panel`);
  check(html.includes('data-analytics-enabled="true"'), true, `${page} production analytics permission gate`);
  check(html.includes('data-analytics-open'), true, `${page} persistent privacy control`);
  assert.match(html, /<section[^>]*data-analytics-panel[^>]* hidden(?:[ >])/, `${page} JS controls saved cookie choice`); checks++;
  check(html.includes('Allow cookies'), true, `${page} compact cookie notice`);
  check(html.includes('aria-label="Dismiss cookie notice"'), true, `${page} dismiss without consent`);
  check(html.includes('href="/sitemap"'), true, `${page} human-readable sitemap footer`);
  check(html.includes('Staging site notice'), false, `${page} no staging notice`);
  if (page !== '404') {
    const expected = `https://timgabaree.com/${page === 'index' ? '' : page}`;
    check(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1], expected, `${page} canonical`);
  }
  for (const match of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    JSON.parse(match[1]); checks++;
  }
  for (const match of html.matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g)) {
    internal.add(new URL(match[1], 'https://timgabaree.com').pathname);
  }
}
for (const path of internal) {
  if(discoveryPaths.has(path)){checks++;continue;}
  const relative = decodeURIComponent(path.slice(1));
  const candidates = path === '/' ? ['index.html'] : [relative, `${relative}.html`];
  const exists = await Promise.all(candidates.map(p => stat(join(output, p)).then(s => s.isFile()).catch(() => false)));
  assert.ok(exists.some(Boolean), `Missing linked page or asset: ${path}`); checks++;
}
for (const role of roles) {
  const path='/executive-engagements/'+role.slug;
  const page=await readFile(join(output,path+'.html'),'utf8');
  check(page.includes('<h2 id="leadership-title">'+role.leadershipTitle+'</h2>'),true,path+' leadership heading');
  for (const paragraph of [role.lead, role.leadership, role.people, role.intro]) {
    check(page.includes('<p>'+paragraph+'</p>'),true,path+' leadership and example copy');
  }
  for (const step of role.milestones) {
    check(page.includes('>'+step.when+'<'),true,path+' '+step.when);
  }
  const inquiry='/contact?topic=engagement-'+role.slug+'#contact-inquiry';
  check(page.split('href="'+inquiry+'"').length-1,2,path+' inquiry links');
  const image='https://timgabaree.com/media/engagements/'+role.slug+'-1200x720.webp';
  check(page.includes('property="og:image" content="'+image+'"'),true,path+' social image');
  const graph=JSON.parse(page.match(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)[1])['@graph'];
  const crumbs=graph.find(node=>node['@type']==='BreadcrumbList');
  check(crumbs.itemListElement.at(-1).item,'https://timgabaree.com'+path,path+' breadcrumb');
}
const robots = await readFile(join(output, 'robots.txt'), 'utf8');
const home = await readFile(join(output, 'index.html'), 'utf8');
for (const file of ['architecture-1920', 'portrait-360', 'portrait-600', 'portrait-900']) {
  check(home.includes(`/media/optimized/${file}.avif`), true, `${file} linked`);
  const bytes = (await stat(join(output, `media/optimized/${file}.avif`))).size;
  assert.ok(bytes > 1000 && bytes < (file.startsWith('architecture') ? 100_000 : 40_000), `${file} image budget`); checks++;
}
assert.match(home, /href="\/media\/optimized\/architecture-1920.avif" type="image\/avif"/); checks++;
assert.ok((await stat(join(output, 'css/style.css'))).size < (await stat(join(root, 'public/css/style.css'))).size,
  'published stylesheet minified without changing readable source'); checks++;
assert.match(robots, /User-agent: \*\s+Allow: \//); checks++;
assert.match(robots, /Sitemap: https:\/\/timgabaree\.com\/sitemap.xml/); checks++;
const sitemap = await readFile(join(output, 'sitemap.xml'), 'utf8');
for (const page of publicPages) {
  assert.ok(sitemap.includes(`<loc>https://timgabaree.com/${page === 'index' ? '' : page}</loc>`), `${page} in sitemap`); checks++;
}
assert.doesNotMatch(sitemap, /<loc>[^<]*(?:thank-you|404|workers\.dev)/); checks++;
assert.doesNotMatch(sitemap, /xml-stylesheet|\.xsl/i); checks++;
check(await stat(join(output, 'sitemap.xsl')).then(() => true).catch(() => false), false, 'obsolete XSL is not shipped');
const sitemapHtml = await readFile(join(output, 'sitemap.html'), 'utf8');
checks += assertSitemapMedia(sitemap, sitemapHtml);
for (const page of publicPages) {
  check(sitemapHtml.includes(`href="/${page === 'index' ? '' : page}"`), true, `${page} linked in HTML sitemap`);
}
check(sitemapHtml.includes('href="/sitemap.xml"'), true, 'XML sitemap still available');
const privacy = await readFile(join(output, 'privacy.html'), 'utf8');
assert.match(privacy.replace(/<[^>]*>/g, '').replace(/\s+/g, ' '), /You may also submit a message through the contact page\./); checks++;
assert.doesNotMatch(privacy, /GoDaddy Hosting|Staging site notice/); checks++;
assert.match(privacy, /Resend/); checks++;
assert.match(privacy, /Cloudflare/); checks++;
assert.match(privacy, /2026-10-27/); checks++;
async function inspect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    assert.equal(entry.isSymbolicLink(), false, 'no symlinks in build');
    if (entry.isDirectory()) await inspect(join(directory, entry.name));
    else assert.ok(!/\.php$/i.test(entry.name) && (!entry.name.startsWith('.') || entry.name === '.assetsignore'), `Non-public file: ${entry.name}`);
  }
}
await inspect(output); checks++;
console.log(`${checks} production build/configuration checks passed (${expectedRoutes.length ? 'approved live configuration' : 'enabled but unbound'}). Tests changed no DNS and sent no email.`);
