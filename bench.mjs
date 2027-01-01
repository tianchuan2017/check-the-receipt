import {pathToFileURL} from 'node:url'
import {sample} from './desk.mjs'
import {run} from './agents.mjs'
import {learn} from './learn.mjs'

export function benchmark(seed=48000, perLevel=60) {
  if(!Number.isSafeInteger(seed)||seed<0||seed>1000000000||!Number.isInteger(perLevel)||perLevel<1||perLevel>300) throw Error('Use a seed between 0 and 1e9 and 1-300 trials per level')
  const {act,...training}=learn()
  const byLevel=['easy','medium','hard']
  const policies={clerk:'clerk',learner:act,oneShot:'oneShot',faceValue:'faceValue',alwaysReview:'alwaysReview',idle:'idle',bluff:'bluff'}
  const n=perLevel*3, rows={}, counts={refund:0,decline:0,review:0}, fail={}
  let races=0
  for(const [name,agent] of Object.entries(policies)){
    const matches=[]
    for(let i=0;i<n;i++){
      const fixture=sample(seed+i,byLevel[i%3],Math.floor(i/3)%2?'zh':'en')
      const result=run(fixture,agent)
      if(name==='clerk'){
        counts[result.status]++
        if (result.transcript.some(t=>t.data.event==='stale')) races++
      }
      if(result.reward===0 && !fail[name]) fail[name]={seed:seed+i,level:fixture.level,reason:result.status}
      matches.push(result.reward)
    }
    const pass=matches.reduce((a,b)=>a+b,0)
    rows[name]={...Object.fromEntries(byLevel.map((level,l)=>[level,matches.filter((x,i)=>x&&i%3===l).length])),pass,failed:n-pass}
  }
  return {seed,n,perLevel,training,rows,counts,races,fail}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const b=benchmark(Number(process.argv[2]??48000),Number(process.argv[3]??60))
  console.log('Synthetic orders',b.seed,'to',b.seed+b.n-1,'| pass counts per',b.perLevel,'trials / level')
  console.table(b.rows)
  console.log('Reference dispositions',b.counts,'| stale writes recovered',b.races)
  console.log('Contextual bandit training',b.training)
  console.log('First failure for each imperfect policy',b.fail)
}
