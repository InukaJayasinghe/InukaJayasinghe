import fs from 'node:fs'
const token=process.env.GITHUB_TOKEN
if(!token){console.log('No GITHUB_TOKEN. Keeping cached data or samples.');process.exit(0)}
const {username}=JSON.parse(fs.readFileSync('profile/config.json'))
const login=username||process.env.GITHUB_REPOSITORY_OWNER
if(!login) throw Error('Set username in config.json')
async function query(body,vars={}){
 const response=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query:body,variables:{login,...vars}})})
 if(!response.ok)throw Error('GitHub HTTP '+response.status)
 const {data,errors}=await response.json()
 if(errors) throw Error(JSON.stringify(errors))
 return data
}
const {user}=await query(`query($login:String!){user(login:$login){
 followers{totalCount}
 contributionsCollection{
 totalCommitContributions totalPullRequestContributions totalIssueContributions
 contributionCalendar{totalContributions weeks{contributionDays{date contributionCount weekday}}}
 }
}}`)
const c=user.contributionsCollection
const result={login,followers:user.followers.totalCount,commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,issues:c.totalIssueContributions,stars:0,repos:0,languages:{},total:c.contributionCalendar.totalContributions,days:c.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(d=>[d.date,d.contributionCount]))}
function addLanguages(page){
 for(const {node,size} of page.edges)result.languages[node.name]=(result.languages[node.name]||0)+size
}
let cursor=null
result.projects=[]
do{
 const {user:{repositories:p}}=await query(`query($login:String!,$cursor:String){user(login:$login){repositories(first:50,after:$cursor,ownerAffiliations:[OWNER],privacy:PUBLIC,isFork:false){
 pageInfo{hasNextPage endCursor} nodes{id name url description pushedAt primaryLanguage{name} repositoryTopics(first:3){nodes{topic{name}}} stargazerCount languages(first:100){edges{size node{name}} pageInfo{hasNextPage endCursor}}}
 }}}`,{cursor})
 for(const repo of p.nodes){
  result.repos++
  if(repo.name.toLowerCase()!==login.toLowerCase()) result.projects.push([repo.name,repo.url,repo.description||'View repository on GitHub',repo.primaryLanguage?.name||'',repo.repositoryTopics.nodes.map(t=>t.topic.name),repo.pushedAt||''])
  result.stars+=repo.stargazerCount
  let page=repo.languages
  addLanguages(page)
  while(page.pageInfo.hasNextPage){
   const {node}=await query(`query($id:ID!,$after:String!){node(id:$id){... on Repository{languages(first:100,after:$after){edges{size node{name}} pageInfo{hasNextPage endCursor}}}}}`,{id:repo.id,after:page.pageInfo.endCursor})
   page=node.languages
   addLanguages(page)
  }
 }
 cursor=p.pageInfo.hasNextPage?p.pageInfo.endCursor:null
}while(cursor)
result.projects.sort((a,b)=>b[5].localeCompare(a[5]))
result.projects=result.projects.slice(0,4)
fs.mkdirSync('profile/data',{recursive:true})
fs.writeFileSync('profile/data/github.json',JSON.stringify(result))
