import fs from 'node:fs/promises'
function generate(html,D,css,client,additions={stories:[],photos:[]}){
const pages={},base='https://funaaaronaytona.github.io/',esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),join=a=>a.join(''),tag=(id,label)=>`<a href="${id}.html">${label}</a>`,more=(id,label)=>`<a class="readmore" href="${id}.html">${label} →</a>`,section=(s,cls='')=>`<div class="container port ${cls}">${s}</div>`,get=(x,r)=>x.match(r)?.[1]||'',photo=(i,alt)=>`<img src="pic${i}.jpg" alt="${esc(alt)}" loading="lazy">`
let files=[],src=html.replace(/data:image\/(webp|jpeg);base64,([\w/+]+=*)/g,(_,format,b)=>{let name='portfolio-'+files.length+'.'+format;files.push([name,b]);return name})
const S=Object.fromEntries(src.match(/<section[^>]*>[\s\S]*?<\/section>/g).map(x=>[get(x,/id="(.*?)"/),x]))
const nav={index:'Home',about:'About',research:'Research',publications:'Publications',books:'Books',extension:'Extension',news:'News',gallery:'Gallery',contact:'Contact'},groups={about:{about:'Biography',career:'Career',awards:'Awards',service:'Professional service',events:'Presentations & training'},research:{research:'Research overview',frameworks:'Teaching frameworks',publications:'Publications'},extension:{extension:'Projects',synapse:'Program SYNAPSE',talas:'Project TALAS',danao:'Project DANAO'}}
const routes={photos:'gallery',impact:'research',visuals:'research',leadership:'career',...Object.fromEntries([...Object.keys(nav),...Object.values(groups).flatMap(Object.keys)].map(k=>[k,k]))}
const stories=S.news.match(/<article class="story[^>]*>[\s\S]*?<\/article>/g).map(x=>{let id=get(x,/id="(.*?)"/);routes[id]=id;return {id,title:get(x,/<h3[^>]*>(.*?)<\/h3>/),date:get(x,/<strong[^>]*>(.*?)<\/strong>/)+' · '+get(x,/<span[^>]*>(.*?)<\/span>/),body:x.slice(x.indexOf('</h3>')+5).replace(/<details[^>]*>.*?<\/summary>|<\/details>|<\/div>|<\/article>/g,'').replace('Funa presented related work','Funa presented related work').replace('a medium improvement in test scores (Cohen’s d = 0.539)','a change in the class mean from 4.84 to 6.11 out of 20 (Table 5)')}})
for(const item of additions.stories.slice().reverse()){
 const paragraphs=item.body.split(/\n\s*\n/).map(p=>'<p>'+esc(p).replace(/\n/g,'<br>')+'</p>').join('');
 const source=item.source?'<p><a class="readmore" href="'+esc(item.source)+'" target="_blank" rel="noopener noreferrer">Original source ↗</a></p>':'';
 stories.unshift({id:item.id,title:esc(item.title).replaceAll('$','&#36;'),date:esc(item.date),body:paragraphs+source,photo:item.photo,caption:item.caption});
 routes[item.id]=item.id;
}
const head=src.slice(0,src.indexOf('</head>')),header=get(src,/(<header class="site-header"[\s\S]*?<\/header>)/),syn=src.match(/<script>[\s\S]*?<\/script>/g)[2],viewer=get(S.visuals,/(<dialog[\s\S]*?<\/dialog>)/)
const linkmap=x=>x.replace(/href="#([\w-]+)"/g,(s,k)=>routes[k]?`href="${routes[k]}.html"`:s)
function page(id,title,body,group=id){
 const home=id==='index',url=base+(home?'':id+'.html'),titleTag=home?'Aaron A. Funa, PhD, MAN, MAEd, RN, LPT':title+' | Aaron A. Funa',links=obj=>join(Object.entries(obj).map(([key,label])=>tag(key,label).replace('<a ',(obj===nav?key===(id in nav?id:group):key===id)?'<a aria-current="page" ':'<a ')))
 let h=head.replace(/<title>.*?<\/title>/,`<title>${titleTag}</title>`).replace(/(<link rel="canonical" href="|<meta property="og:url" content=")[^"]+"/g,'$1'+url+'"').replace(/<meta property="og:title".*?>/,`<meta property="og:title" content="${titleTag}">`)
 if(!home)h=h.replace(/<meta name="description".*?>/,`<meta name="description" content="${title} · Aaron Aytona Funa, Sorsogon State University">`)
 let top=header.replace(/(<nav[^>]*>).*?<\/nav>/,'$1'+links(nav)+'</nav>').replace('href="#top"','href="index.html"')
 const sub=groups[group]?`<nav class="container subnav" aria-label="Section pages">${links(groups[group])}</nav>`:''
 let main=linkmap(body).replace(/<button class="editor-only[^>]*>.*?<\/button>/g,'').replace(/<a class="editor-only[^>]*>.*?<\/a>/g,'')
 pages[id]=`${h}<style>${css}</style></head><body><a class="skip" href="#main">Skip to content</a>${top}<main id="main">${home?'':`<div class="band"><div class="container"><p>Aaron Aytona Funa &nbsp; / &nbsp; ${nav[group]||'Portfolio'}</p><h1>${title}</h1></div></div>`}${sub}${main}</main><footer class="footer"><div class="container footer-inner"><span>© 2026 Aaron Aytona Funa</span><div class="footer-links">${tag('career','Career')}${tag('awards','Awards')}${tag('events','Events')}${tag('contact','Contact')}<a href="#">Back to top ↑</a></div></div></footer>${home?syn.replace("$('.portrait'),$('.hero-intro')","$('.identity img'),$('.affil')"):''}<script>(${client})(${home?JSON.stringify(routes):'{}'})</script></body></html>`
}
let pics=['Students collaborate on a science task in a classroom.','Nursing students practise assessment and documentation in a supervised bedside simulation.','A caregiver and infant take part in Program SYNAPSE.','Project DANAO presents research findings to local representatives in Manito, Albay.','Aaron Funa at the 2026 Annual International Forum on Public Governance in Hanoi, Viet Nam.']
const hero=get(src,/(<div id="top"[\s\S]*?)<section class="impact/).replace('Explore research ↓','Research →').replace('View photos ↓','Photos →').replace('#publications','#research')
const counts=join(S.impact.match(/<a class="metric"[\s\S]*?<\/a>/g).slice(0,4))
const images={'story-workload':'portfolio-3.jpeg','story-forum':'pic4.jpg','story-sorsu':'portfolio-1.webp','story-synapse':'pic2.jpg','story-talas':'portfolio-3.jpeg','story-biology':'pic0.jpg','story-dost':'portfolio-4.jpeg'}
const thumb=x=>x.photo?`<figure><img src="${x.photo}" alt="${esc(x.caption||x.title)}" loading="lazy">${x.caption?'<figcaption>'+esc(x.caption)+'</figcaption>':''}</figure>`:images[x.id]?`<img src="${images[x.id]}" loading="lazy" alt="">`:''
const boardStyle=`<style>
#top.deck{padding:clamp(16px,3vh,36px) 0 24px}
.deck .board{width:min(94%,1240px);margin:auto}
.deck .identity{display:flex;align-items:center;gap:22px;margin-bottom:20px}
.deck .identity img{width:clamp(82px,9vw,122px);aspect-ratio:1;border-radius:50%;object-fit:cover;object-position:50% 25%;border:2px solid #d7be8b;background:#eae3d5}
.deck #person-name{display:inline;font:400 clamp(36px,4.1vw,65px)/1.02 var(--serif);letter-spacing:-.04em;margin:0;color:#fff}
.deck #person-name i{color:#f0ce91;display:inline}
.deck #person-credentials{display:inline-block;margin:0 0 0 15px;font:500 clamp(17px,1.5vw,24px) var(--serif);letter-spacing:.01em;color:#f0ce91}
.deck .affil{font:400 clamp(14px,1.2vw,18px)/1.4 var(--sans);margin:9px 0 0;color:#dcebea}
.deck .motion{margin-left:auto;flex:none;color:white;font-size:14px;padding:10px}
.deck .gridlinks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:clamp(115px,16vh,175px);gap:12px}
.deck .cell{position:relative;isolation:isolate;overflow:hidden;border-radius:16px;display:flex;align-items:flex-end;justify-content:space-between;padding:clamp(14px,1.5vw,24px);background:#18474cda;color:white;font:400 clamp(22px,2.1vw,34px)/1.08 var(--serif);letter-spacing:-.025em;text-decoration:none;box-shadow:inset 0 0 0 1px #ffffff25}
.deck .cell:after{content:'↗';position:absolute;right:15px;top:10px;font:20px var(--sans);transition:transform .25s}
.deck .cell:hover:after{transform:translate(3px,-3px)}
.deck .cell:hover,.deck .cell:focus-visible{outline:3px solid #f6d290;outline-offset:2px}
.deck .cell img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 38%;z-index:-2;animation:drift 15s ease-in-out infinite alternate}
.deck .cell:nth-child(even) img{animation-delay:-9s}
.deck .cell:has(img):before{content:'';position:absolute;inset:0;background:linear-gradient(180deg,#02162950,transparent 27%,#021324e8 100%);z-index:-1}
.deck .cell:nth-child(1),.deck .cell:nth-child(9){background:#f1e8d6;color:#102d38}
.deck .cell:nth-child(4),.deck .cell:nth-child(7){background:#b5dcd0;color:#103541}
.deck .cell:nth-child(2),.deck .cell:nth-child(6){grid-column:span 2}
.deck .cell:nth-child(2){background:#183e59a6}
.deck .cell:nth-child(2):before{content:'';position:absolute;inset:0;z-index:-1;background:repeating-radial-gradient(ellipse at 85% 0%,transparent 0 10px,#94dfd962 11px 11.7px,transparent 12.5px 17px);mask-image:linear-gradient(90deg,transparent 15%,black);animation:drift 9s ease-in-out infinite alternate}
@keyframes drift{from{transform:scale(1.01)}to{transform:scale(1.14) translateX(-2%)}}
.still .deck .cell img,.still .deck .cell:before{animation:none}
.deck .shortcuts{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px 20px;margin-top:15px}
.deck .shortcuts a{color:#f4e2bf;font:500 16px/1.6 var(--sans);padding:5px 0}
.deck .shortcuts a:hover{text-decoration:underline}
@media(max-width:850px){.deck .gridlinks{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:clamp(80px,11svh,110px);gap:9px}.deck .cell:nth-child(2),.deck .cell:nth-child(6){grid-column:auto}.deck .identity{gap:12px;position:relative}.deck #person-credentials{display:block;margin:6px 0}.deck #person-name{font-size:clamp(26px,6vw,40px)}.deck .identity img{width:72px}.deck .motion{position:absolute;left:0;top:calc(50% + 32px);font-size:12px}.deck .identity>a{margin-bottom:24px}.deck .cell{font-size:clamp(18px,4vw,23px);border-radius:12px;padding:12px}.deck .shortcuts{display:grid;grid-template-columns:1fr 1fr;gap:4px 8px}.deck .shortcuts a{font-size:14px}.deck .cell:after{font-size:16px;right:10px;top:6px}.deck .affil{font-size:13px}.deck .board{width:92%}}
@media(prefers-reduced-motion:reduce){.deck .cell img,.deck .cell:before{animation:none!important}}
</style>`
const cards=[['about','About me'],['research','Research & impact'],['publications','Publications','pic0.jpg'],['books','Books'],['awards','Awards','portfolio-4.jpeg'],['news','News & activities',stories[0].photo||images[stories[0].id]||'pic4.jpg'],['career','Career'],['gallery','Photo gallery','pic1.jpg'],['service','Professional service'],['synapse','Program SYNAPSE','pic2.jpg'],['talas','Project TALAS','portfolio-3.jpeg'],['danao','Project DANAO','pic3.jpg'],['frameworks','Teaching frameworks'],['contact','Contact']]
const dashboard=boardStyle+`<div class="hero deck" id="top"><canvas id="motion-art" aria-hidden="true"></canvas><div class="board"><div class="identity"><a href="about.html"><img src="portfolio-0.webp" alt="Biography of Aaron Aytona Funa"></a><div><h1 id="person-name">Aaron Aytona <i>Funa</i></h1><span id="person-credentials">PhD, MAN, MAEd, RN, LPT</span><p class="affil">Associate Professor · Sorsogon State University</p></div><button class="motion" type="button" aria-label="Pause animation">Ⅱ Pause</button></div><nav class="gridlinks" aria-label="Explore the portfolio">${join(cards.map(([id,label,img])=>`<a class="cell" href="${id}.html">${img?'<img alt="" src="'+img+'">':''}${label}</a>`))}</nav><nav class="shortcuts" aria-label="More sections">${join([['events','Presentations & training'],['extension','All community projects'],['news','Latest stories']].map(([id,label])=>tag(id,label+' →')))}</nav></div></div>`
page('index','Home',dashboard+`<div class="container" id="homecounts">${counts}</div>`+section(`<p class="note">Google Scholar · ${get(S.impact,/<time data-checked="scholar">(.*?)<\/time>/)} · ${more("research","Metrics and sources")}</p><h2>Latest news</h2><div class="tiles">${join(stories.slice(0,3).map(x=>`<a class="newslink" href="${x.id}.html">${thumb(x)}<small>${x.date}</small><h3>${x.title}</h3></a>`))}</div>${more('news','All news')}`))
page('about','Biography & credentials',S.about.replace('Manila · 2023','Manila · 2020–2023').replace('University · 2019','University · 2014–2019').replace('Bicol University · 2014','Bicol University · 2011–2014').replace('Legazpi · 2014','Legazpi · 2013–2014').replace('Bicol University · 2011</','Bicol University · 2007–2011</').replace('Philippines</span></div><div class="edu-row','Philippines · Nursing licensure, 2011 · Teacher licensure, 2014</span></div><div class="edu-row')+section(`<h2>Professional record</h2>${more('career','Appointments and project roles')} &nbsp; ${more('service','Memberships and mentoring')} &nbsp; ${more('awards','Awards')}`))
const row=([a,b,c])=>`<div class="record"><small>${esc(a)}</small><div><strong>${esc(b)}</strong><small>${esc(c)}</small></div></div>`,list=arr=>join(arr.map(row)),fold=(title,arr,open=false)=>`<details ${open?'open':''}><summary>${title} <small>${arr.length}</small></summary>${list(arr)}</details>`,groupsOf=arr=>[...new Set(arr.map(x=>x[0]))].map(y=>[y,arr.filter(x=>x[0]===y)])
page('career','Career & appointments',section(`<h2>Clinical practice, teaching and research</h2>${list(D.jobs)}<h2>Research support</h2>${list(D.grants)}`),'about')
page('awards','Awards & distinctions',section(`<p>${get(S.awards,/(<a class="text-link".*?<\/a>)/)} · ${more('story-dost','DOST–SEI recognition')}</p>${join(groupsOf(D.awards).map(([y,a],i)=>fold(y,a,!i)))}`),'about')
page('events','Presentations & training',section(`<p>Browse by role. Dates identify the start of each engagement.</p><input id="find" type="search" aria-label="Search events" placeholder="Find an event or year"><p role="status" id="matches"></p>${fold('Research presentations',D.talks)}${fold('Speaking engagements',D.speaking)}${fold('Conferences and training',D.training)}`),'about')
page('service','Professional service',section(`${fold('Memberships and committees',D.members,true)}${fold('Advising and mentorship',D.mentor)}${fold('Evaluation, coaching and service',D.evaluation)}${fold('Peer review by journal and year',D.reviews)}`),'about')
page('books','Books & registered works',S.books+section(`<h2>8Letters editions</h2><p class="note">2026 · ISBNs in paperback, ebook and hardbound order</p>${list([['Research 1','978-621-10-3027-2 · 978-621-10-3025-8 · 978-621-10-3026-5','Copyright 2025-05988-A'],['Research 2','978-621-10-3030-2 · 978-621-10-3028-9 · 978-621-10-3029-6','Copyright 2025-06018-A'],['Nutrition & Diet Therapy','978-621-10-3024-1 · 978-621-10-3022-7 · 978-621-10-3023-4','Copyright 2025-06017-A']])}<h2>Other publications and creative works</h2>${list(D.works)}`))
page('contact','Contact',S.contact)

const category=i=>i<44?'Journal':i===44?'Chapter':i===45?'Proceedings':'Other refereed'
const topics=['Science education','AI','Health','Sustainability','Education']
const topic=i=>[[1,4,12,13,27,28,29,30,33,35,36,37,38,39,40,41,42,43,44,45,46,47],[0,10,13,16,18,20,27,32],[0,2,3,5,6,7,8,9,10,11,14,18,19,20,21,23,25,34],[17,22,28,30,37,39,40,44],[15,16,24,26,31,32,38,45]].flatMap((a,j)=>a.includes(i)?[topics[j]]:[]).join('|')
const pubs=D.papers.map(([y,b,a,u],i)=>({y,b,a,u,k:category(i),topic:topic(i)})).sort((a,b)=>b.y-a.y)
const journals=pubs.filter(p=>p.k==='Journal'),years=[...new Set(journals.map(p=>p.y))].sort(),series=years.map(y=>[y,journals.filter(p=>p.y===y).length]),max=Math.max(...series.map(x=>x[1]))
const chart=`<h2>Journal publications by year</h2><p>Each bar counts entries dated that year in my journal bibliography, including research articles, reviews and commentaries. Select a year to see the records behind the count.</p><div id="chart">${join(series.map(([y,n])=>`<a href="publications.html?type=Journal&amp;year=${y}" style="--v:${n/max*100}%" aria-label="${y}, ${n} journal entries"><b>${n}</b><span>${y}</span></a>`))}</div><p class="note">Source · November 2026 bibliography, ${journals.length} journal entries. Chapters, proceedings and other refereed works are listed separately. Google Scholar and ORCID cover different sets of works.</p>${more('publications','Search the bibliography')}`
page('research','Research & evidence',section(chart)+S.impact+S.research.replace(/(ESD<\/span>.*?)data-topic="Science education"/,"$1data-topic=\"Sustainability\"").replace(/href="#publications" class="topic-link" data-topic="([^"]+)"/g,(_,s)=>`href="publications.html?topic=${encodeURIComponent(s)}" class="topic-link"`)+section(more('frameworks','Explore teaching frameworks and study findings')))
const select=(k,label,opts)=>`<label>${label}<select id="${k}"><option value="">All</option>${join(opts.map(x=>`<option>${x}</option>`))}</select></label>`
page('publications','Publications',section(`<p>Browse 44 journal entries, a book chapter, a conference paper and two other refereed publications. Search by title, author, journal or year.</p><div class="controls"><label>Search<input type="search" id="query" placeholder="Title, author or keyword"></label>${select('year','Year',[...new Set(pubs.map(p=>p.y))])}${select('type','Type',[...new Set(pubs.map(p=>p.k))])}${select('topic','Topic',topics)}${select('sort','Sort',['Newest','Oldest','Title']).replace('<option value="">All</option>','')}<button id="clear">Reset</button></div><p id="total" role="status"></p><div id="refs">${join(pubs.map(p=>`<article class="record" data-year="${p.y}" data-type="${p.k}" data-topic="${p.topic}"><small>${p.y} · ${p.k}</small><div><strong>${esc(p.b)}</strong><small>${esc(p.a)}</small><a class="readmore" href="${esc(p.u)}">View publication ↗</a> <button class="copyref">Copy citation</button></div></article>`))}</div><h2>Doctoral dissertation</h2><a href="https://animorepository.dlsu.edu.ph/etdd_scied/21/" class="readmore">I-STEM-PBL · Framework on biology education for sustainable development, De La Salle University (2023) ↗</a>`),'research')
const score=(label,n)=>`<div class="score ${label==='Pretest'?'pre':''}"><span>${label}</span><div><i style="width:${n/20*100}%"></i></div><b>${n}</b></div>`
page('frameworks','Teaching frameworks',section(`<h2>Biology and sustainable development</h2><div class="duo"><div>${photo(0,pics[0])}<small>Classroom collaboration · An illustration of the learning setting</small></div><div><h3>I-STEM-PBL-ESD</h3><p>Funa, Lydia S. Roleda and Maricar S. Prudente bring three approaches together. Each answers a different question in lesson planning.</p>${list([['Integrated STEM','What knowledge is needed?','Connect science, technology, engineering and mathematics.'],['Problem-based learning','What problem drives inquiry?','Start with a real situation that needs an explanation or solution.'],['Education for sustainable development','What consequences matter?','Consider how choices affect communities and ecosystems, as in the study of Philippine pili.']])}<a class="readmore" href="${D.papers[44][3]}">Read the 2024 framework chapter ↗</a></div></div><div class="duo"><div><h3>Biomolecules test · Mean score out of 20</h3>${score('Pretest',4.84)}${score('Posttest',6.11)}<small>Both bars use the full 0–20 scale. Higher scores indicate more correct answers.</small></div><div><p>The same 38 Grade 11 STEM students took the conceptual understanding test before and after a six-week integrated STEM and problem-based learning module. Mean scores rose, though the study had no comparison group. Other influences on learning cannot be ruled out.</p><a class="readmore" href="${D.papers[12][3]}">Funa (2026) · Table 5, total MCU score ↗</a></div></div><h2>Reflect–Compare–Revise</h2><div class="duo"><div>${photo(1,pics[1])}<small>Bedside simulation · An illustration of nursing education</small></div><div><p>In a classroom inquiry with 40 nursing students, Funa, Jhonner D. Ricafort and Renz Alvin E. Gabay examined how students used ChatGPT while preparing care plans.</p><ol class="process"><li><b>Reflect</b>Write an independent plan and identify uncertainties before consulting AI.</li><li><b>Compare</b>Check suggestions against the initial plan, patient information and clinical evidence. Identify gaps or contradictions.</li><li><b>Revise</b>Decide which changes to accept or reject. Document the reasoning and acknowledge AI use.</li></ol><a href="${D.papers[10][3]}" class="readmore">Classroom process adapted from Table 4 · Medical Science Educator ↗</a></div></div>`),'research')
let shots=[...S.visuals.matchAll(/<a href="(https:[^"]+jpg)"><img .*?alt="([^"]+)"/g)].map(x=>x.slice(1))
const album=items=>`<div class="mosaic">${join(items.map(([url,alt])=>`<figure><a href="${url}"><img loading="lazy" src="${url}" alt="${alt}"></a><figcaption>${alt}</figcaption></figure>`))}</div>`
page('gallery','Photo gallery',section(`${additions.photos.length?'<h2>Recent additions</h2>'+album(additions.photos.map(p=>[p.url,esc(p.caption)])):''}<h2>Teaching, fieldwork & conferences</h2>${album(pics.map((a,i)=>['pic'+i+'.jpg',a]))}<h2>Barangay Sampaloc · October 2024</h2>${album(shots)}<p>Photographs by Dr. Aaron A. Funa · ${more('synapse','Read about SYNAPSE')}</p><h2>Portraits & recognition</h2>${album([['portfolio-0.webp','Aaron Aytona Funa'],['portfolio-1.webp','Formal portrait'],['portfolio-4.jpeg','DOST–SEI Plaque of Achievement · 2024']])}<h2>Programs & books</h2>${album([['portfolio-2.jpeg','SYNAPSE community sessions'],['portfolio-3.jpeg','Project TALAS'],['book-0.jpg','Nutrition & Diet Therapy'],['book-1.jpg','Research 1'],['book-2.jpg','Research 2']])}${get(S.awards,/(<a class="text-link".*?<\/a>)/)}`)+viewer)
let projects=S.extension.match(/<article[\s\S]*?<\/article>/g)
page('extension','Community projects',section(`<div class="tiles">${join([['synapse','Program SYNAPSE','Health education with barangay partners',2],['talas','Project TALAS','Teacher development and workload policy',null],['danao','Project DANAO','Use and conservation of Nag-Aso Lake',3]].map(([id,title,desc,i])=>`<a href="${id}.html">${i===null?'<img src="portfolio-3.jpeg" alt="Project TALAS banner">':photo(i,pics[i])}<h3>${title} ↗</h3><small>${desc}</small></a>`))}</div><h2>Earlier outreach</h2>${list(D.early)}`))
page('synapse','Program SYNAPSE',section(`${projects[0]}<h2>Working with residents</h2><p>On October 9, 2024, 48 residents and 32 facilitators joined the first mental health session in Barangay Sampaloc. The session explored self-care and compassion. These figures describe attendance at one event.</p><a class="readmore" href="${get(S.visuals,/href="(https:\/\/sorsu.edu.ph\/sorsu-program[^"]+)/)}">SorSU session report ↗</a><p>In Barangay Salog, the 2026 Nutrimove sessions took place on April 22, April 29 and May 6.</p>${more('story-synapse','Read the Salog story')}<p><a class="readmore" href="${D.papers[3][3]}">Community voices · Qualitative process evaluation ↗</a></p>${more('gallery','Browse photographs')}`,'narrow'),'extension')
page('talas','Project TALAS',section(`${projects[1]}<p>${more('story-workload','Teacher workload policy survey')}</p>${more('story-talas','How teachers shape professional development')}`,'narrow'),'extension')
page('danao','Project DANAO',section(`${photo(3,pics[3])}<h2>Nag-Aso Lake, Manito, Albay</h2><p>As Project Staff II on this DOST–NRCP project in 2024–2025, Funa worked with colleagues to document how communities use the lake and what residents consider priorities for conservation. The team presented the findings to local representatives for validation.</p><a class="readmore" href="${D.papers[17][3]}">Read the Philippine Journal of Science paper ↗</a>`,'narrow'),'extension')
page('news','News & activities',section(`${get(S.news,/(<!--posts-->[\s\S]*?<!--endposts-->)/)}${join(stories.map(x=>`<a class="record" href="${x.id}.html"><small>${x.date}</small><strong>${x.title} ↗</strong></a>`))}`))
for(let x of stories)page(x.id,x.title,section(`<small>${x.date}</small>${thumb(x)}${x.body}<p>${more('news','All news')}</p>`,'narrow'),'news')

return {pages,files}
}
function client(routes){
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],menu=q('.mobile-menu'),nav=q('#nav'),theme=q('#theme-switch'),old=location.hash.slice(1)
if(new URLSearchParams(location.search).get('edit')==='1') location.replace('editor.html?edit=1');else if(Object.hasOwn(routes,old))location.replace(routes[old]+'.html')
menu.onclick=()=>menu.setAttribute('aria-expanded',nav.classList.toggle('open'))
function mode(dark){document.documentElement.dataset.theme=dark?'dark':'light';theme.setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode');theme.setAttribute('aria-pressed',dark)}
try{mode(localStorage.getItem('funa-theme')==='dark')}catch{}
theme.onclick=()=>{mode(document.documentElement.dataset.theme!=='dark');try{localStorage.setItem('funa-theme',document.documentElement.dataset.theme)}catch{}}
if(q('#refs')){
const refs=all('#refs article'),query=q('#query'),fields=['year','type','topic'],params=new URLSearchParams(location.search)
for(let k of fields)q('#'+k).value=params.get(k)||''
function filter(){
let n=0,sort=q('#sort').value
refs.sort((a,b)=>sort==='Title'?a.querySelector('strong').textContent.localeCompare(b.querySelector('strong').textContent):(a.dataset.year-b.dataset.year)*(sort==='Oldest'?1:-1))
for(let r of refs){r.hidden=fields.some(k=>q('#'+k).value&&!r.dataset[k].split('|').includes(q('#'+k).value))||!r.textContent.toLowerCase().includes(query.value.toLowerCase().trim());if(!r.hidden)n++;q('#refs').append(r)}
q('#total').textContent=n+' of '+refs.length+' records'
}
q('.controls').oninput=filter;q('#clear').onclick=()=>{for(let k of fields)q('#'+k).value='';query.value='';q('#sort').value='Newest';history.replaceState(null,'',location.pathname);filter()};filter()
for(let r of refs)r.querySelector('button').onclick=async e=>{let b=e.currentTarget,ref=r.querySelector('div small').textContent+' ('+r.dataset.year+'). '+r.querySelector('strong').textContent+' '+r.querySelector('a').href;try{await navigator.clipboard.writeText(ref);b.textContent='Copied';setTimeout(()=>b.textContent='Copy citation',1700)}catch{prompt('Copy citation',ref)}}
}
if(q('#find'))q('#find').oninput=e=>{let n=0,v=e.target.value.trim().toLowerCase();for(let d of all('.port details')){let m=0;for(let r of d.querySelectorAll('.record')){r.hidden=!r.textContent.toLowerCase().includes(v);if(!r.hidden)m++}d.hidden=!m;d.open=!!v;d.querySelector('small').textContent=m;n+=m}q('#matches').textContent=n+' events'}
const viewer=q('#viewer')
if(viewer){const photos=all('.mosaic a'),btn=viewer.querySelectorAll('button');let i=0
function show(j){i=(j+photos.length)%photos.length;viewer.querySelector('img').src=photos[i].href;viewer.querySelector('span').textContent=(i+1)+' / '+photos.length+' · '+photos[i].querySelector('img').alt}
photos.forEach((a,j)=>a.onclick=e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();show(j);viewer.showModal()})
btn[0].onclick=()=>show(i-1);btn[1].onclick=()=>show(i+1);btn[2].onclick=()=>viewer.close();viewer.onkeydown=e=>{if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)}
}
}
export async function readAdditions(){
 const entries=await fs.readdir('updates',{withFileTypes:true}).catch(e=>{if(e.code==='ENOENT')return [];throw e});
 const photos=[], stories=[], names=new Set();
 await fs.mkdir('dist/updates',{recursive:true});
 for(const e of entries){
  if(!e.isFile()||!/^[a-z0-9][a-z0-9.-]*\.(jpeg|jpg|png|webp)$/i.test(e.name))continue;
  const url='updates/'+e.name;
  await fs.copyFile(url,'dist/'+url);
  photos.push({url,caption:e.name.replace(/\.[^.]+$/,'').replace(/[-.]/g,' ')});
  names.add(e.name);
 }
 for(const e of entries){
  if(!e.isFile()||!/^[a-z0-9][a-z0-9-]*\.txt$/.test(e.name))continue;
  const raw=(await fs.readFile('updates/'+e.name,'utf8')).replace(/\r\n/g,'\n').trim();
  const split=raw.indexOf('\n\n');
  if(split<0){console.warn('Skipping unfinished news file',e.name);continue}
  const meta=Object.fromEntries(raw.slice(0,split).split('\n').map(l=>{const i=l.indexOf(':');return [l.slice(0,i).trim().toLowerCase(),l.slice(i+1).trim()]}));
  const {title,date}=meta,body=raw.slice(split+2).trim();
  if(!title||!date||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!body){console.warn('Skipping incomplete news file',e.name);continue}
  let source='';
  try{const u=new URL(meta.source);if(u.protocol==='https:'&&!u.username&&!u.password)source=u.href}catch{}
  const photo=names.has(meta.photo)?'updates/'+meta.photo:'';
  if(photo&&meta.caption)photos.find(p=>p.url===photo).caption=meta.caption;
  stories.push({id:'update-'+e.name.slice(0,-4),title,date,body,source,photo,caption:meta.caption||''});
 }
 stories.sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
 return {stories,photos};
}

export async function buildPortfolio(html){
 await fs.writeFile('dist/manage.html',await fs.readFile('updates/manage-template.html','utf8'));
 const additions=await readAdditions();
 const {pages,files}=generate(html,JSON.parse(await fs.readFile('portfolio/record.json','utf8')),await fs.readFile('portfolio/site.css','utf8'),client.toString(),additions)
 for(const [name,b64] of files)await fs.writeFile('dist/'+name,Buffer.from(b64,'base64'))
 for(let i=0;i<5;i++)await fs.copyFile('photos/pic'+i+'.jpg','dist/pic'+i+'.jpg')
 await fs.writeFile('dist/editor.html',html.replace('content="index, follow"','content="noindex, nofollow"').replace('Editing mode ·','Source editor for the biography, homepage, books, projects and news. Publication and archive data are in portfolio/record.json. ·'))
 const domain='https://funaaaronaytona.github.io/'
 for(const [slug,page] of Object.entries(pages)){
   if(!page.includes('<h1') || !page.includes('</html>')) throw Error('Incomplete page '+slug)
   for(const [,key] of page.matchAll(/href="([a-z-]+)\.html/g)) if(!Object.hasOwn(pages,key))throw Error('Broken page link '+key)
   await fs.writeFile('dist/'+slug+'.html',page)
 }
 const links=[...pages.index.matchAll(/class="cell" href="([a-z-]+)\.html"/g)]
 if(links.length!==14||links.some(m=>!pages[m[1]]))throw Error("Incomplete dashboard")
 console.log("Dashboard verified",links.length,"links")
 await fs.writeFile("dist/dashboard.html",pages.index)
 const sitemap=Object.keys(pages).map(slug=>'<url><loc>'+domain+(slug==='index'?'':slug+'.html')+'</loc></url>').join('\n')
 await fs.writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemap+'\n</urlset>\n')
 // Check the previous public deployment independently of this build.
 // Do not block publishing a repair if the old site or CDN is unavailable.
 const checks=['','sitemap.xml','about.html','publications.html?type=Journal&year=2026','gallery.html','frameworks.html']
 for(const path of checks){
  try{
   const response=await fetch(domain+path,{redirect:'error',signal:AbortSignal.timeout(5000)})
   const body=await response.text()
   const count=path==='sitemap.xml'?(body.match(/<loc>/g)||[]).length:body.includes('href="about.html"')?'multipage':'other'
   console.log('Previous deployment audit',path||'homepage',response.status,count)
  }catch{console.log('Previous deployment unavailable',path)}
 }
 console.log('Built '+Object.keys(pages).length+' pages')
}