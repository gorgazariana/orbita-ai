import assert from 'node:assert/strict'
import fs from 'node:fs'
import worker from '../worker/index.js'
const source=fs.readFileSync('worker/index.js','utf8')
const {m,db,analyze,rank,api}=Function(source.split('const html=')[0]+';return {m:chartModel(),db,...engine(),api:api()}')()
const zero={science:0,political:0},base=m.defaults
assert.equal(m.total(base.weights),100)
assert.equal(db.legacy.length,136)
assert.equal(db.cnt.length,12)
assert.ok(db.cnt.every(v=>v.length===17))
assert.equal(api.names.length,19)
for(let i=0;i<19;i++)assert.match(api.url(i),/^https:/)
const out=m.simulate(db,base,zero)
for(const p of out.paths){
 assert.equal(p.length,31)
 assert.equal(p[16].level,100)
 assert.equal(p[15].autonomy,null)
 assert.equal(p[15].cycle,null)
 assert.equal(p[0].pace,null)
 for(let [i,r] of p.entries()){
  assert.equal(r.year,2010+i)
  if(i)assert.ok(Math.abs(r.level-p[i-1].level-r.pace)<1e-8)
  if(i>=16)assert.ok(r.autonomy>=0&&r.autonomy<=100&&r.cycle>0)
 }
 assert.equal(m.shifted(p,'level',2040,6),null)
 assert.equal(m.shifted(p,'level',2026,12),p[17].level)
}
assert.equal(out.dates[1],null)
assert.ok(m.simulate(db,{...base,threshold:1.1,auto:70},zero).dates[1])
assert.ok(m.backtest(db,base).every(v=>Number.isFinite(v.model)&&v.n>0))
const day=new Date().toISOString().slice(0,10)
const a={title:'AI model for machine learning',link:'https://example.org/a',day,kind:'Журнал',doi:'10.1111/demo'}
const yes={...a,abstract:'We achieved 95% accuracy and outperformed the baseline in external validation.'}
const no={...a,abstract:'We did not outperform the baseline. No external validation was performed. Error rate was 95%.'}
const neg={...a,abstract:'We failed to replicate the findings.'}
assert.equal(analyze(yes).direction,1)
assert.equal(analyze(no).direction,0)
assert.ok(analyze(yes).score>analyze(no).score)
assert.equal(analyze(neg).direction,-1)
assert.equal(analyze({...neg,kind:'Препринт'}).direction,0)
assert.equal(rank([yes,{...yes,link:'https://example.org/b',title:'An improved AI model'}]).length,1)
assert.equal(rank([yes,{...yes,title:'Retracted: AI model for machine learning'}])[0].direction,0)
const signal=r=>m.signals(rank([r]),base,day)
assert.equal(signal({...yes,day:'2010-01-01'}).inputs.length,0)
assert.equal(signal({...yes,day:'2100-01-01'}).inputs.length,0)
assert.ok(signal(yes).science>0&&signal(neg).science<0)
const end=(s,c=base)=>m.simulate(db,c,s).paths[1].at(-1).level
assert.ok(end(signal(yes))>end(zero)&&end(signal(neg))<end(zero))
assert.ok(end({science:0,political:-.1})<end(zero))
assert.equal(end(signal(yes),{...base,live:false}),end(zero))
assert.ok(end(zero,{...base,shock:25})>end(zero))
const policy={...a,policy:true,title:'Government awards $10 billion for semiconductor research funding',kind:'Пресс-релиз',i:18}
assert.equal(analyze(policy).direction,1)
assert.equal(analyze({...policy,kind:'СМИ'}).direction,0)
assert.equal(analyze({...policy,title:'Government imposes new export restrictions on AI chips'}).direction,-1)
const archive=await(await worker.fetch(new Request('https://localhost/archive'))).json()
assert.equal(archive.filter(r=>r[4]===1).length,db.total)
console.log('Annual series, attribution, forecast, reviews, signed science and policy signals, archive and 19 routes passed')
const nativeFetch=globalThis.fetch
try{
 globalThis.fetch=async address=>{
  if(address.includes('api.openalex.org'))return new Response('Quota',{status:429})
  assert.equal(new URL(address).hostname,'api.crossref.org')
  return Response.json({message:{items:[{title:['AI models for materials and physics'],DOI:a.doi,type:'journal-article',published:{'date-parts':[day.split('-').map(Number)]}}]}})
 }
 for(let i of [3,15]){
  const [hit]=await api.load(i)
  assert.equal(hit.i,i);assert.equal(hit.backup,true)
  assert.ok(analyze(hit))
 }
}finally{globalThis.fetch=nativeFetch}
console.log('Both Crossref fallback channels passed')
const region='<rss><channel><item><title>Japan invests in chip production</title><pubDate>'+day+'</pubDate><link>https://example.org/data</link><source url="https://example.org">News</source></item></channel></rss>'
assert.equal(api.parse(9,region).length,1)
assert.equal(api.parse(8,region).length,0)
assert.equal(api.parse(13,region).length,0)
console.log('Regional attribution passed')

const pageFor=async suffix=>(await worker.fetch(new Request('https://localhost/'+suffix))).text()
const home=await pageFor(''), ru=await pageFor('?lang=ru')
assert.match(home,/<html lang="en">/)
assert.equal(home,await pageFor('?lang=en'))
assert.match(ru,/<html lang="ru">/)
assert.match(ru,/Графики/)
assert.ok(!/[а-яё]/i.test(home.split('<script>')[0]))
for(const page of [home,ru]){
 const js=page.split('<script>')[1].split('</script>')[0]
 assert.ok(!js.includes('</body>'))
 new Function(js)
 const tr=Function('const en=true;'+js.slice(js.indexOf('const phrases='),js.indexOf('const archiveByLink='))+';return tr')()
 for(const r of [...db.legacy.map(item=>item[2]),...m.names,...api.names,...rank([yes,no,policy]).flatMap(x=>[x.label,x.note,x.reason,x.kind,...x.parts.map(p=>p.label)])]){
  assert.ok(!/[а-яё]/i.test(tr(r)),r)
 }
}
const ext=m.simulate(db,base,zero,16,74)
assert.deepEqual(ext.dates,[2085,2042,2035])
assert.deepEqual(out.dates,[null,null,2035])
for(const [i,path] of out.paths.entries())assert.deepEqual(path,ext.paths[i].slice(0,path.length))
console.log('English default, Russian override, catalog translations and three scenario horizons passed')
