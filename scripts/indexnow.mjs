// Tells IndexNow search engines (Bing, Yandex, Seznam, Naver…) to recrawl every page in the live sitemap.
// Usage: npm run indexnow            (uses NEXT_PUBLIC_SITE_URL or https://www.beaujock.com)
// The key must match the file served at /<key>.txt (public/<key>.txt).

const KEY = "b6cb19f966cba45933fd0309a3e100b0";
const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.beaujock.com").replace(/\/$/, "");
const host = new URL(site).host;

const sitemap = await fetch(`${site}/sitemap.xml`);
if (!sitemap.ok) throw new Error(`Could not read ${site}/sitemap.xml (HTTP ${sitemap.status})`);
const urlList = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
if (urlList.length === 0) throw new Error("The sitemap lists no URLs.");

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host, key: KEY, keyLocation: `${site}/${KEY}.txt`, urlList }),
});

// 200 = accepted, 202 = accepted and the key is still being checked.
if (res.status !== 200 && res.status !== 202) {
  throw new Error(`IndexNow answered HTTP ${res.status}: ${await res.text()}`);
}
console.log(`IndexNow accepted ${urlList.length} URLs for ${host} (HTTP ${res.status}).`);
