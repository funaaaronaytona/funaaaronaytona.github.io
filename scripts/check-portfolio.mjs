import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const base='https://funaaaronaytona.github.io/'
const read=name=>fs.readFile('dist/'+name,'utf8')
const routes=xml=>Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g),m=>{
 assert(m[1].startsWith(base),'Unexpected domain: '+m[1])
 return m[1].slice(base.length)||'index.html'
})
const baseline=routes(await fs.readFile('sitemap.xml','utf8'))
const pages=routes(await read('sitemap.xml'))
assert(new Set(baseline).size>=29&&pages.length===new Set(pages).size,'Missing or duplicate baseline routes')
for(const page of baseline)assert(pages.includes(page),'Missing public page: '+page)
assert(!pages.includes('manage.html')&&!pages.includes('editor.html'),'Editor listed in sitemap')
const links=new Map()
for(const page of pages){
 const html=await read(page)
 assert(html.includes('<main id="main">')&&html.includes('</html>')&&html.includes('<h1'), 'Incomplete document: '+page)
 assert(!/<meta[^>]+noindex/i.test(html),'Public page hides from search: '+page)
 const targets=new Set()
 for(const [,attr,raw] of html.split('<body>')[1].split('</body>')[0].replace(/<script[\s\S]*?<\/script>/g,'').matchAll(/\b(href|src)="([^"]+)"/g)){
  if(raw.startsWith('#')||raw.startsWith('data:'))continue
  const u=new URL(raw,base+page)
  if(u.origin!==new URL(base).origin)continue
  const path=u.pathname.slice(1)||'index.html'
  if(path.endsWith('.html')){
    assert(pages.includes(path),'Broken link on '+page+': '+raw)
    targets.add(path)
  }else if(attr==='src'||/\.(webp|jpg|jpeg|png)$/i.test(path)){
    assert((await fs.stat('dist/'+path)).size>0,'Missing asset: '+path)
  }
 }
 links.set(page,targets)
}
const seen=new Set(['index.html'])
for(const page of seen)for(const target of links.get(page))seen.add(target)
for(const page of pages)assert(seen.has(page),'No path from homepage to '+page)
const home=await read('index.html')
for(const token of ['id="motion-art"','id="portrait-image"','PhD, MAN, MAEd, RN, LPT','class="container home-directory"','href="news.html"','href="about.html"','href="synapse.html"','href="talas.html"'])assert(home.includes(token),'Missing homepage element: '+token)
assert(!home.includes('id="impact"')&&!home.includes('id="publications"'),'One-page version detected')
assert((await read('manage.html')).includes('Prepare article'),'No article manager')
assert((await read('robots.txt')).includes('sitemap.xml'),'Missing sitemap in robots.txt')
console.log('Portfolio checks passed:',pages.length,'reachable public pages, assets, navigation, and manager.')
