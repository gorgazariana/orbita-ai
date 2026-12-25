import http from 'node:http'
import worker from '../worker/index.js'
const flag=process.argv.indexOf('--port')
const port=flag>=0?Number(process.argv[flag+1]):Number(process.env.PORT||3000)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid port')
http.createServer(async(req,res)=>{
try {
 if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405).end();return}
const result=await worker.fetch(new Request('http://localhost'+req.url))
res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()))
} catch {res.writeHead(500).end('Request failed')}
}).listen(port,'127.0.0.1',()=>console.log('Orbita is running at http://127.0.0.1:'+port))
