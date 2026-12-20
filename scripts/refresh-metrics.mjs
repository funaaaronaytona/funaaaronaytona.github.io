import fs from 'node:fs/promises';
const ORCID='0000-0002-6648-8825';
const AUTHOR='p3hOH8gAAAAJ';
const DOMAIN='https://funaaaronaytona.github.io';
const DATE=new Date().toISOString().slice(0,10);
const asCount=(v)=>Number.isSafeInteger(v)&&v>=0;
const checkDate=(d)=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d);
const validScholar=s=>s&&['works','citations','hIndex','i10Index'].every(k=>asCount(s[k]))&&checkDate(s.checked);
const validOrcid=s=>s&&asCount(s.works)&&asCount(s.reviews)&&checkDate(s.checked);
const cleanScholar=s=>({works:s.works,citations:s.citations,hIndex:s.hIndex,i10Index:s.i10Index,checked:s.checked,source:'Google Scholar public profile',method:s.method==='api'?'api':'manual'});
const cleanOrcid=s=>({works:s.works,reviews:s.reviews,reviewedItems:asCount(s.reviewedItems)?s.reviewedItems:null,checked:s.checked,reviewedItemsChecked:checkDate(s.reviewedItemsChecked)?s.reviewedItemsChecked:null,source:'ORCID public record',method:s.method==='api'?'api':'manual'});
async function getJson(url,headers={}){
 const response=await fetch(url,{headers,signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw Error('HTTP '+response.status);
 return response.json();
}
function orcidCounts(response){
 const activities=response['activities-summary'];
 const works=activities?.works?.group;
 const orgs=activities?.['peer-reviews']?.group;
 if(!Array.isArray(works)||!Array.isArray(orgs))throw Error('Unexpected ORCID record structure');
 const putCodes=new Set();
 let subjectCount=0, allNested=true;
 function inspect(obj){
  if(!obj||typeof obj!=='object')return;
  for(const [key,value] of Object.entries(obj)){
   if(key==='peer-review-summary'||key==='peer-review-summaries'){
    if(!Array.isArray(value))throw Error('Unexpected peer-review summary');
    for(const item of value){const code=item?.['put-code'];if(!asCount(code)&&typeof code!=='string')throw Error('Missing review put-code');putCodes.add(String(code))}
   }else if(typeof value==='object')inspect(value);
  }
 }
 for(const org of orgs){
  const sub=org['peer-review-group'];
  if(Array.isArray(sub)){subjectCount+=sub.length;}
  else allNested=false;
  inspect(org);
 }
 if(orgs.length>0&&putCodes.size===0)throw Error('Could not count review summaries');
 return {works:works.length,reviews:putCodes.size,reviewedItems:allNested?subjectCount:null};
}
function scholarCounts(response, articles){
 const table=response.cited_by?.table;
 if(!Array.isArray(table)||!Array.isArray(articles))throw Error('Unexpected Scholar response');
 const val=key=>table.find(row=>row[key])?.[key]?.all;
 const counts={works:articles.length,citations:val('citations'),hIndex:val('h_index'),i10Index:val('i10_index')};
 if(!Object.values(counts).every(asCount))throw Error('Invalid Scholar metrics');
 return counts;
}
async function refreshScholar(key){
 const list=[];const seen=new Set();let initial;
 for(let page=0;page<10;page++){
  const url=new URL('https://serpapi.com/search.json');
  url.search=new URLSearchParams({engine:'google_scholar_author',author_id:AUTHOR,hl:'en',num:'100',start:String(page*100),api_key:key}).toString();
  let result;
  try{result=await getJson(url)}catch{throw Error('Scholar provider request failed')}
  if(result.error||!Array.isArray(result.articles))throw Error('Scholar provider did not return an article list');
  if(!initial)initial=result;
  for(const article of result.articles){
   const id=article.citation_id||article.link;
   if(!id)throw Error('Missing Scholar article identifier');
   if(!seen.has(id)){seen.add(id);list.push(article)}
  }
  if(result.articles.length<100)return scholarCounts(initial,list);
 }
 throw Error('Scholar listing exceeded safe pagination limit');
}
function render(html,metrics){
 const values={'scholar.works':metrics.scholar.works,'scholar.citations':metrics.scholar.citations,'scholar.hIndex':metrics.scholar.hIndex,'scholar.i10Index':metrics.scholar.i10Index,'orcid.works':metrics.orcid.works,'orcid.reviews':metrics.orcid.reviews,'orcid.reviewedItems':metrics.orcid.reviewedItems??'—'};
 for(const [key,value] of Object.entries(values)){
  const re=new RegExp('(<strong[^>]*data-metric="'+key.replace('.','\\.')+'"[^>]*>)[^<]*(</strong>)','g');
  html=html.replace(re,(_,a,b)=>a+(typeof value==='number'?value.toLocaleString('en-US'):value)+b);
 }
 const dates={scholar:metrics.scholar.checked,orcid:metrics.orcid.checked,reviewedItems:metrics.orcid.reviewedItemsChecked||metrics.orcid.checked};
 for(const [key,date] of Object.entries(dates)){
  const re=new RegExp('(<time[^>]*data-checked="'+key+'"[^>]*>)[^<]*(</time>)','g');
  html=html.replace(re,(_,a,b)=>a+date+b);
 }
 return html;
}
async function main(){
 let metrics=JSON.parse(await fs.readFile('metrics.json','utf8'));
 if(!validScholar(metrics.scholar)||!validOrcid(metrics.orcid))throw Error('Invalid baseline');
 metrics={schema:1,scholar:cleanScholar(metrics.scholar),orcid:cleanOrcid(metrics.orcid)};
 if(!process.argv.includes('--offline')){
  // Reuse last successfully deployed values on temporary provider failures.
  try{
   const previous=await getJson(DOMAIN+'/metrics.json');
   if(previous.schema===1&&validScholar(previous.scholar)&&previous.scholar.checked>=metrics.scholar.checked)metrics.scholar=cleanScholar(previous.scholar);
   if(previous.schema===1&&validOrcid(previous.orcid)&&previous.orcid.checked>=metrics.orcid.checked)metrics.orcid=cleanOrcid(previous.orcid);
  }catch{console.log('Published cache not available; using baseline')}
  try{
   const data=await getJson('https://pub.orcid.org/v3.0/'+ORCID+'/record',{Accept:'application/vnd.orcid+json'});
   const count=orcidCounts(data);
   metrics.orcid=cleanOrcid({...metrics.orcid,works:count.works,reviews:count.reviews,checked:DATE,method:'api',...(count.reviewedItems===null?{}:{reviewedItems:count.reviewedItems,reviewedItemsChecked:DATE})});
   console.log('ORCID public work and review totals refreshed');
  }catch{console.log('ORCID unavailable; retaining last verified totals')}
  if(process.env.SERPAPI_KEY){
   try{
    const count=await refreshScholar(process.env.SERPAPI_KEY);
    metrics.scholar=cleanScholar({...count,checked:DATE,method:'api'});
    console.log('Google Scholar metrics refreshed');
   }catch{console.log('Scholar provider unavailable; retaining last verified totals')}
  }else console.log('Scholar provider key is not configured; retaining verified snapshot');
 }
 await fs.mkdir('dist',{recursive:true});
 const html=await fs.readFile('index.html','utf8');
 await fs.writeFile('dist/index.html',render(html,metrics));
 await fs.writeFile('dist/metrics.json',JSON.stringify(metrics,null,2)+'\n');
 for(const file of ['robots.txt','sitemap.xml'])await fs.copyFile(file,'dist/'+file);
 console.log('Website build completed.');
}
if(process.argv.includes('--test')){
 const mock={'activities-summary':{works:{group:[{},{}]},'peer-reviews':{group:[{'peer-review-group':[{'peer-review-summary':[{'put-code':1},{'put-code':2}]},{'peer-review-summary':[{'put-code':3}]}]}]}}};
 const count=orcidCounts(mock);if(count.works!==2||count.reviews!==3||count.reviewedItems!==2)throw Error('ORCID count test failed');
 const scholar=scholarCounts({cited_by:{table:[{citations:{all:1035}},{h_index:{all:17}},{i10_index:{all:21}}]}},[{},{}]);if(scholar.works!==2||scholar.citations!==1035)throw Error('Scholar test failed');
 if(!render('<strong data-metric="scholar.citations">1,000</strong>',{scholar:{...scholar,checked:DATE},orcid:{...count,checked:DATE}}).includes('1,035'))throw Error('Render test failed');
 console.log('Metric parser and rendering tests passed');
}else await main();

