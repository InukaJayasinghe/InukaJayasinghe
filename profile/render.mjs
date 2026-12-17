import fs from 'node:fs'
import {createHash} from 'node:crypto'
const read=p=>JSON.parse(fs.readFileSync(p))
const c=read('profile/config.json'), dir='profile/cards/'
fs.mkdirSync(dir,{recursive:true})
const cache='profile/data/github.json'
const live=fs.existsSync(cache)&&read(cache).login===c.username
const range=n=>Array.from({length:n},(_,i)=>i)
const noise=i=>Math.abs(Math.sin(i*135.7+31)*531.73)%1
const days=range(365).map(i=>[new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10),i>=170&&i<190?5:noise(i)>.4?1+Math.floor(noise(i+33)*10):0])
const d=live?read(cache):{days,total:days.reduce((s,a)=>s+a[1],0),commits:324,prs:29,issues:12,stars:57,repos:18,languages:{JavaScript:43,HTML:23,CSS:17,Python:11,TypeScript:6}}
const github='https://github.com/'+c.username
const projects=c.projects.length?c.projects:d.projects||[]
const offline=process.argv.includes('--offline')
const icons=offline?{}:await import('simple-icons')
const font=offline?null:fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-600-normal.woff2')
const subset=offline?null:(await import('subset-font')).default
if(!offline)fs.copyFileSync('node_modules/@fontsource/jetbrains-mono/LICENSE',dir+'FONT-LICENSE.txt')
let pixels
const portrait=read('profile/portrait.json')
if(fs.existsSync('profile/avatar.jpg')){
 const sharp=(await import('sharp')).default
 pixels=await sharp('profile/avatar.jpg').rotate().resize(40,40,{fit:'cover',position:sharp.strategy.attention}).flatten({background:'#fff'}).greyscale().raw().toBuffer()
}
const letters='0e11111f111111 1e11111e11111e 0f10101010100f 1e11111111111e 1f10101e10101f 1f10101e101010 0f10101711110f 1111111f111111 1f04040404041f 0702020212120c 11121418141211 1010101010101f 111b1515111111 11191513111111 0e11111111110e 1e11111e101010 0e11111115120d 1e11111e141211 0f10100e01011e 1f040404040404 1111111111110e 11111111110a04 1111111515150a 11110a040a1111 11110a04040404 1f01020408101f'.split(' ')
function lit(name,x,y){
 const letter=letters[name.charCodeAt(Math.floor(x/6))-65]
 return x>=0&&y>=0&&y<7&&x%6<5&&letter&&(parseInt(letter.slice(y*2,y*2+2),16)&(16>>(x%6)))
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const clip=(s,n)=>s.length>n?s.slice(0,n-3)+'...':s
const each=(n,f)=>range(n).map(f).join('')
const box=(x,y,w,h,color,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
const anim=(html,t=0,k='pop')=>`<g class="${k}" style="animation-delay:${Math.round(t)}ms">${html}</g>`
const rows=[], previews=[]
for(const mode of ['dark','light']){
 const dark=mode==='dark'
 const [bg,line,ink,sub,...q]=(dark?'#140A0B #2E1A1C #FBF3EC #A98F8B #24100F #5A0D12 #9A1218 #E1141A #FF5A5E':'#FBF3EC #EAD3CC #1E0B0C #7A5E5A #F1E2DD #F7C6BF #F08A80 #E1141A #9A0B10').split(' ')
 const red=q[4],txt=(x,y,s,size=23,color=ink,anchor='start')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}">${esc(s)}</text>`
 const title=s=>box(36,34,14,14,red,2)+txt(65,51,s,26)
 const sample=live?'':txt(593,50,'Sample data',18,sub,'end')
 const logo=(name,x,y,size)=>{
 const key=name==='CSS'?'css3':name.toLowerCase().replace(/[^a-z0-9]/g,'')
 const path=Object.values(icons).find(i=>i.slug===key)?.path
 const fallback={Email:'M2 5H22V19H2Z M2 5L12 13L22 5',LinkedIn:'M4 9V21 M4 4V5 M10 21V9 M10 14C10 8 20 7 20 14V21',Instagram:'M7 2H17Q22 2 22 7V17Q22 22 17 22H7Q2 22 2 17V7Q2 2 7 2M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M18 6V7',Git:'M12 1L23 12L12 23L1 12ZM7 6L17 16M12 11V18',Figma:'M12 2V18A4 4 0 1 1 8 14H12H8A4 4 0 0 1 8 6H12M8 6A2 2 0 0 1 8 2H16A2 2 0 0 1 16 6H12M20 10A4 4 0 1 1 12 10A4 4 0 1 1 20 10'}[name]
 return path||fallback?`<path transform="translate(${x} ${y}) scale(${size/24})" d="${path||fallback}" fill="${path?ink:'none'}" stroke="${ink}" stroke-width="${path?0:1.8}"/>`:txt(x+size/2,y+size*.8,({GitHub:'GH',JavaScript:'JS',React:'⚛',HTML5:'<>',CSS:'#', 'Node.js':'JS'})[name]||name.slice(0,2),size*.7,ink,'middle')
 }
 let preview=''
 async function card(id,w,h,body,alt,url='',end=true){
 const chars=[...body.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(m=>m[1]).join('')+'&<>"'
 const face=font?'@font-face{font-family:JB;src:url(data:font/woff2;base64,'+(await subset(font,chars,{targetFormat:'woff2'})).toString('base64')+') format("woff2")}':''
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${esc(alt)}</title>
<style>${face}text{font-family:JB,Consolas,monospace;font-weight:600}
@media(prefers-reduced-motion:no-preference){
g[class]{transform-box:fill-box;transform-origin:center;animation:pop 12s ease-in-out infinite backwards}
g.drop{animation-name:drop}g.flip{animation-name:flip}g.draw{animation-name:draw;transform-origin:top}g.glow{animation-name:glow}
@keyframes pop{0%,98%,100%{opacity:0;transform:scale(.45)}4%,84%{opacity:1;transform:scale(1)}89%{opacity:0;transform:scale(.45)}}
@keyframes drop{0%,95%,100%{opacity:0;transform:translateY(-26px)}4%,84%{opacity:1;transform:none}89%{opacity:0}}
@keyframes flip{0%,95%,100%{opacity:0;transform:scaleX(0)}5%,84%{opacity:1;transform:none}89%{opacity:0}}
@keyframes draw{0%,93%,100%{transform:scaleY(0)}6%,84%{transform:scaleY(1)}}
@keyframes glow{0%,94%,100%{opacity:0}4%,84%{opacity:1;filter:brightness(1)}8%{filter:brightness(1.85)}89%{opacity:0}}
}</style>${box(1,1,w-2,h-2,line,24)}${box(3,3,w-6,h-6,bg,22)}${body}</svg>`
 const src=dir+id+'-'+mode+'.svg'
 fs.writeFileSync(src,svg)
 const width=w===1280?100:w===630?49:23
 const wrap=s=>url?`<a href="${esc(url)}">${s}</a>`:s
 if(dark)rows.push(wrap(`<picture><source media="(prefers-color-scheme: dark)" srcset="${src}"><img src="${dir+id}-light.svg" width="${width}%" alt="${esc(alt)}"></picture>`)+(end?'\n\n':' '))
 preview+=wrap(`<img width="${width}%" src="${src}" alt="${esc(alt)}">`)+(end?'</div><div>':'')
 }
 const palette=dark?[q[0],q[1],q[2],q[3],red,'#ff9c94','#ffe1d2']:[q[0],q[1],q[2],q[3],red,'#660a11','#340b0c']
 let header=each(40,y=>each(40,x=>{
 const v=pixels?.[40*y+x]
 const level=pixels?(v>235?0:1+Math.min(5,Math.floor(v/40))):Number(portrait[y][x]||0)
 return box(30+x*9,30+y*9,7.6,7.6,q[0],1.6)+(level?anim(box(30+x*9,30+y*9,7.6,7.6,palette[dark?level:7-level],1.6),(x+y)*13):'')
 }))
 const name=c.name.toUpperCase().slice(0,8),cols=Math.max(31,name.length*6+1),step=790/cols
 header+=txt(437,61,'@'+c.username,23,red)+txt(1220,61,'01 / PROFILE',18,sub,'end')
 header+=each(7,y=>each(cols,x=>{
 const a=435+x*step,b=185+(y-3.5)*step,sz=step*.83
 return box(a,b,sz,sz,q[noise(x+y*cols)>.79?1:0],3)+(lit(name,x-1,y)?anim(box(a,b,sz,sz,red,3),x*1300/cols,'glow'):'')
 }))
 header+=anim(txt(437,329,c.role,Math.min(31,1230/c.role.length)),750)+anim(txt(437,370,c.location||'github.com/'+c.username,22,sub),990)
 await card('header',1280,420,header,c.name+' | '+c.role)
 let about=title('git log --graph')+txt(1236,51,'main',22,red,'end')
 c.about.forEach(([msg,date],i)=>{
 const y=113+i*56
 if(i)about+=anim(box(49,y-63,3,56,q[2]),(i-1)*330,'draw')
 about+=anim(box(42,y-16,17,17,red,3)+txt(85,y,createHash('sha1').update(msg).digest('hex').slice(0,7),22,red)+txt(215,y,(i?'':'(HEAD -> main) ')+clip(msg,i?54:39),23)+txt(1236,y,date,20,sub,'end'),i*330)
 })
 await card('about',1280,110+56*c.about.length,about,c.about.map(a=>a[0]).join(' | '))
 await card('stack',1280,105+Math.ceil(c.stack.length/8)*152,title('Toolbox')+each(c.stack.length,i=>{
 const x=35+i%8*152,y=83+Math.floor(i/8)*152,s=c.stack[i]
 return anim(box(x,y,139,139,q[0],15)+logo(s,x+45,y+23,49)+txt(x+69,y+111,s,Math.min(20,199/s.length),ink,'middle'),i*93,'flip')
 }),c.stack.join(', '))
 const metrics=['commits','prs','issues','stars','repos']
 const max=Math.log1p(Math.max(1,...metrics.map(k=>d[k])))
 let stats=title('GitHub stats')+sample
 metrics.forEach((k,i)=>{
 const x=89+i*112,n=Math.ceil(10*Math.log1p(d[k])/max)
 stats+=each(n,j=>anim(each(3,a=>box(x-33+a*23,311-j*22,19,18,q[2+Math.floor(3*j/n)],3)),i*145+j*75,'drop'))
 stats+=anim(txt(x,318-22*n,d[k],24,ink,'middle'),i*145+n*75)+txt(x,369,['Commits','PRs','Issues','Stars','Repos'][i],20,sub,'middle')
 })
 await card('stats',630,407,stats,(live?'':'Sample data · ')+metrics.map(k=>k+' '+d[k]).join(', '),'',false)
 let langs=Object.entries(d.languages).sort((a,b)=>b[1]-a[1])
 if(langs.length>5)langs=[...langs.slice(0,4),['Other',langs.slice(4).reduce((a,b)=>a+b[1],0)]]
 const sum=langs.reduce((a,b)=>a+b[1],0)
 let lang=title('Languages')+sample,idx=0,acc=0
 if(!sum)lang+=txt(36,208,'No language data available',24,sub)
 else langs.forEach(([key,count],i)=>{
 const color=[red,q[3],q[2],dark?'#f7b9a0':'#5a2123',sub][i]
 acc+=count
 const n=Math.round(acc*100/sum)-idx
 lang+=box(339,110+i*52,16,16,color,3)+txt(367,126,clip(key,12),20)+txt(598,126,n+'%',21,sub,'end')
 for(let j=0;j<n;j++,idx++)lang+=anim(box(36+idx%10*28,89+Math.floor(idx/10)*28,24,24,color),idx*14)
 })
 await card('languages',630,407,lang,(live?'':'Sample data · ')+'Languages by code size')
 let best=0,start=0,run=0
 d.days.forEach(([,v],i)=>{run=v?run+1:0;if(run>best){best=run;start=i-run+1}})
 const offset=new Date(d.days[0][0]).getUTCDay()
 const high=Math.max(1,...d.days.map(a=>a[1]))
 let graph=title('Contribution streak')+txt(1238,50,live?d.days[0][0]+' / '+d.days.at(-1)[0]:'Sample data',19,sub,'end')
 d.days.forEach(([date,v],i)=>{
 const x=40+Math.floor((i+offset)/7)*16,y=118+(i+offset)%7*16
 if(date.endsWith('-01')&&x<837)graph+=txt(x,99,new Date(date).toLocaleDateString('en-US',{month:'short',timeZone:'UTC'}),16,sub)
 graph+=anim(box(x,y,13,13,q[v?Math.ceil(3*Math.sqrt(v/high)):0],2),i*2)
 if(i>=start&&i<start+best)graph+=anim(box(x,y,13,13,red,2),920+(i-start)*1080/best,'glow')
 })
 const span=(a,n)=>n?d.days[a][0]+' / '+d.days[a+n-1][0]:'No active days'
 graph+=txt(40,273,'Longest run',18,sub)+each(5,i=>box(193+i*23,257,17,17,q[i],3))+txt(895,273,span(start,best),19,sub,'end')
 ;[['Contributions',d.total],['Current streak',run+'d'],['Longest streak',best+'d']].forEach(([s,v],i)=>graph+=anim(txt(937,108+i*59,s,20,sub)+txt(1237,108+i*59,v,24,ink,'end'),300*i))
 graph+=txt(937,273,run?'Since '+d.days[d.days.length-run][0]:'Through '+d.days.at(-1)[0],18,sub)
 await card('streak',1280,315,graph,(live?'':'Sample data · ')+d.total+' contributions, longest streak '+best+' days')
 await card('projects',1280,85,title('Selected projects')+anim(txt(1237,51,'git remote -v',21,sub,'end')),'Projects')
 for(let i=0;i<4;i++){
 const [repo,url,desc,language,tags]=projects[i]||['Project 0'+(i+1),github+'?tab=repositories','Browse public repositories on GitHub.','',[]]
 const words=desc.split(/\s+/),lines=['']
 for(const word of words){if((lines.at(-1)+' '+word).length>41&&lines.at(-1))lines.push('');lines[lines.length-1]=(lines.at(-1)+' '+word).trim()}
 let tile=anim(txt(33,55,clip(repo,30),27)+txt(591,55,'↗',27,red,'end'),110*i)
 lines.slice(0,2).forEach((s,j)=>tile+=anim(txt(33,104+j*32,clip(s+(j===1&&lines.length>2?' ...':''),41),21,sub),350+j*140))
 tile+=anim(box(34,178,15,15,red,7)+txt(62,192,clip(language||'GitHub',16),19)+txt(596,192,clip(tags.map(t=>'#'+t).join(' '),27),18,sub,'end'),680)
 await card('project-'+i,630,230,tile,repo+' · '+desc,url,i%2===1)
 }
 for(const [i,[name,url]] of Object.entries(c.links).entries()){
 await card('link-'+i,300,92,anim(logo(name,32,28,36)+txt(88,55,name,24,url?ink:sub),i*175,'flip'),name+(url?'':' (not configured)'),name==='Email'&&url&&!url.startsWith('mailto:')?'mailto:'+url:url,i===3)
 }
 await card('footer',1280,145,anim(txt(39,54,'$ git push origin main',24))+each(60,i=>anim(box(40+i*20,89,16,16,q[2+Math.floor(i/20)],3),i*22))+anim(txt(1238,54,'Everything up-to-date',22,red,'end'),1480),'git push origin main · Everything up-to-date')
 previews.push(`<section id="${mode}"><main><nav>INUKA / ${mode.toUpperCase()} <a href="#${dark?'light':'dark'}">Switch theme ↓</a></nav><div>${preview}</div></main></section>`)
}
fs.writeFileSync('README.md',rows.join(''))
fs.writeFileSync('preview.html',`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Inuka | Profile preview</title><style>body{margin:0;font:16px monospace}section{padding:24px 12px;background:#0d1117;color:white}#light{background:white;color:#24100f}main{max-width:896px;margin:auto}nav,div{display:flex;justify-content:space-between;margin-bottom:14px}a{color:inherit}div a{display:contents}img{height:auto;align-self:start}</style>${previews.join('')}`)
