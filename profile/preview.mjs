import http from 'node:http'
import fs from 'node:fs'
http.createServer((req,res)=>{
 let file=req.url==='/'?'preview.html':req.url.slice(1)
 if(!/^(preview\.html|profile\/cards\/[\w-]+\.svg)$/.test(file)||!fs.existsSync(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('svg')?'image/svg+xml':'text/html; charset=utf-8')
 res.setHeader('Cache-Control','no-store')
 fs.createReadStream(file).pipe(res)
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/'))
