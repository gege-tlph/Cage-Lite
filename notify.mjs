// Tells the search engines that take IndexNow about every address in the sitemap: node notify.mjs (after the site is live).
import { readFileSync } from 'node:fs'
const site = 'https://gege-tlph.github.io/Cage-Lite/', key = 'd91cc45bf89907489e0eb02e2f26a881' // public by design: served as <key>.txt
const urlList = [...readFileSync(new URL('sitemap.xml', import.meta.url), 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])
const body = JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}${key}.txt`, urlList })
const engines = { IndexNow: 'https://api.indexnow.org/indexnow', Bing: 'https://www.bing.com/indexnow', Naver: 'https://searchadvisor.naver.com/indexnow', Seznam: 'https://search.seznam.cz/indexnow', Yep: 'https://indexnow.yep.com/indexnow', Amazon: 'https://indexnow.amazonbot.amazon/indexnow' }
await Promise.all(Object.entries(engines).map(async ([name, url]) => {
  const status = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body, signal: AbortSignal.timeout(30000) }).then(r => r.status, e => e.message)
  console.log(name, status, status === 200 || status === 202 ? 'accepted' : 'NOT accepted')
}))
