// Build English and Russian GitHub Pages views from the same app as the local server.
import {writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import worker, {chartModel, db} from '../worker/index.js'
const repo='https://github.com/gorgazariana/orbita-ai'
const save=(path,content)=>writeFile(new URL('../'+path,import.meta.url),content)
let script
for(const en of [true,false]){
 const lang=en?'en':'ru'
 const response=await worker.fetch(new Request('https://localhost/?lang='+lang))
 const html=await response.text()
 const js=html.split('<script>')[1].split('</script>')[0]
 if(script)assert.equal(script,js)
 script=js
 const desc=en?'Compare three scenarios for AI research through 2040. Adjust assumptions, explore four charts and export annual estimates.':'Сравните три сценария развития ИИ до 2040 года. Меняйте параметры, изучайте графики и выгружайте данные по годам.'
 const doc=html.replace('<html lang','<html data-demo lang')
 .replace('<head>','<head><meta name="description" content="'+desc+'"><meta name="theme-color" content="#123678"><meta property="og:title" content="Orbita AI · Research Radar"><meta property="og:description" content="'+desc+'">')
 .replace(/<script>[\s\S]+?<\/script>/,'<script src="./app.js"></script>')
 .replace('href="?lang=ru"','href="./ru.html?lang=ru"')
 .replace('href="?lang=en"','href="./index.html?lang=en"')
 .replace(/<button class="btn" id="refresh">[^<]*<\/button>/,'<a class="btn" target="_blank" rel="noopener noreferrer" href="'+repo+'"><span aria-hidden="true">☆</span> '+(en?'View on GitHub':'Код на GitHub')+'</a>')
 await save(en?'docs/index.html':'docs/ru.html',doc)
}
await save('docs/app.js',script+'\n')
const m=chartModel()
const sim=m.simulate(db,m.defaults,{science:0,political:0})
const colors=['#ffaf8b','#55ebcc','#98afff']
const scenarios=['Constrained','Baseline','Accelerated']
const X=i=>100+i*65
const Y=v=>Math.round(480-(v-1)*116)
const text=(x,y,t,size=21,color='#c3d2ef',weight=400,anchor='start')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" font-weight="'+weight+'" fill="'+color+'">'+t+'</text>'
let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 600" width="1280" height="600" role="img" aria-label="Modeled research cycle speed from 2026 to 2040 under three scenarios"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#102b5a"/><stop offset="1" stop-color="#08172d"/></linearGradient></defs><rect width="1280" height="600" rx="26" fill="url(#bg)"/><g font-family="Arial, Helvetica, sans-serif">'
svg+=text(62,64,'ORBITA   /   AI RESEARCH RADAR',21,'#69edd6',700)+text(62,128,'How fast could AI research get?',49,'#ffffff',700)+text(62,169,'Research cycles per unit of time, relative to 2026',23)
for(const v of [1,1.5,2,2.5,3]){
 const y=Y(v)
 svg+=text(84,y+7,v+'×',20,'#bacbe6',400,'end')+'<path d="M100 '+y+'H1010" stroke="#436080" stroke-dasharray="5 7"/>'
}
for(let i=0;i<=14;i+=2)svg+=text(X(i),521,2026+i,20,'#bacbe6',400,'middle')
sim.paths.forEach((p,j)=>{
 const q=p.slice(16),color=colors[j],end=q.at(-1).cycle
 svg+='<polyline points="'+q.map((v,i)=>X(i)+','+Y(v.cycle)).join(' ')+'" fill="none" stroke="'+color+'" stroke-width="5" stroke-linejoin="round"/>'
 svg+='<circle cx="1010" cy="'+Y(end)+'" r="7" fill="'+color+'"/>'
 svg+=text(1036,Y(end)-6,scenarios[j],21,color,600)+text(1036,Y(end)+26,end.toFixed(2)+'×',28,'white',700)
})
svg+=text(62,570,'Illustrative scenarios with default assumptions and no live feed. Change the inputs in the demo.',19,'#a4b9d6')+'</g></svg>'
await save('assets/preview.svg',svg+'\n')
