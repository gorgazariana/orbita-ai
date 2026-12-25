import assert from 'node:assert/strict'
import fs from 'node:fs'
import worker from '../worker/index.js'
const html=await(await worker.fetch(new Request('https://localhost/'))).text()
new Function(html.split('<script>')[1].split('</script>')[0])
const src=fs.readFileSync('./worker/index.js','utf8')
const {engine,api,samples}=Function(src.split('const html=')[0]+';return {engine,api,samples}')()
const {rank,analyze}=engine(),{parse}=api()
const d=new Date().toISOString().slice(0,10),t='New AI processor for deep learning',link='https://example.org/paper',doi='10.1111/demo',type='journal-article'
const results=[
 '<feed><entry><title>'+t+'</title><id>'+link+'</id><published>'+d+'</published></entry></feed>',
 {message:{items:[{title:[t],DOI:doi,type,published:{'date-parts':[d.split('-').map(Number)]}}]}},
 {resultList:{result:[{title:t,doi,firstPublicationDate:d}]}},
 {results:[{title:t,id:link,doi:'https://doi.org/'+doi,publication_date:d}]},
 {results:[{title:'Semiconductor license policy',html_url:link,publication_date:d,type:'Rule'}]},
 {results:[{title:'Biotech funding',public_timestamp:d,link:'/news'}]},
 ...['AI chips export controls','New biotech funding'].map(v=>'<rss><channel><item><title>'+v+' - Science</title><link>'+link+'</link><pubDate>'+d+'</pubDate><source url="https://example.org">Science</source></item></channel></rss>')
].map((data,i)=>{const [r]=parse(i,typeof data==='string'?data:JSON.stringify(data));assert(r,'source '+i);assert(analyze(r));return r})
assert.equal(rank(results.slice(0,4)).length,1)
assert.equal(analyze(results[4]).area,5)
assert.equal(analyze(results[5]).area,1)
assert.equal(analyze(results[7]).source,'Science')
assert.equal(rank(samples).length,8)
for(let r of samples.concat(results)){const a=analyze(r);assert(a.score>=0&&a.score<=100);assert.equal(a.parts.reduce((n,p)=>n+p.limit,0),100)}
assert.equal((await worker.fetch(new Request('https://localhost/feed/44'))).status,404)
console.log('All 8 adapters, scoring, deduplication, subjects and routing passed.')
