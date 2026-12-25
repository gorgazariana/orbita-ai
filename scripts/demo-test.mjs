import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=path=>readFileSync(path,'utf8')
for(const [name,lang] of [['index','en'],['ru','ru']]){
 const html=read('docs/'+name+'.html')
 assert.ok(html.includes('<html data-demo lang="'+lang+'"'))
 assert.match(html,/src="\.\/app.js"/)
 assert.ok(html.includes('href="./index.html?lang=en"'))
 assert.ok(html.includes('href="./ru.html?lang=ru"'))
 assert.match(html,/href="https:\/\/github.com\/gorgazariana\/orbita-ai"/)
 assert.ok(!html.includes('id="refresh"'))
}
const app=read('docs/app.js')
new Function(app)
assert.ok(app.includes("demo?'./catalog.json':'/archive'"))
assert.ok(JSON.parse(read('docs/catalog.json')).length>3800)
assert.ok(read('assets/preview.svg').includes('3.31×'))
console.log('Static demo, language links, research catalog and chart preview passed.')
