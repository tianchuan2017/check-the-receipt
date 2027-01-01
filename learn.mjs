import {run} from './agents.mjs'
import {sample} from './desk.mjs'

// A contextual bandit learns which disposition to propose. The search plan and
// amount arithmetic are supplied. The five actions are the public tool grammar.
const choices=[
  ['refund','eligible'], ['review','over_cap'], ['review','check_item'],
  ['decline','late'], ['decline','already_refunded']
]

export function learn(rounds=480) {
  const table=new Map()
  let seen, picked
  function act({ticket,memory}) {
    for (const tool of ['policy','inspect','ledger']) if (!memory[tool]) return {tool}
    const {ledger:l,policy:p,inspect}=memory
    const due=l.paid-l.prior
    seen=[due>0,l.age<=p.days,due<=p.cap,inspect.inspection==='match'].map(Number).join('')
    const values=table.get(seen)??choices.map(()=>0.5)
    picked=values.indexOf(Math.max(...values))
    const [action,reason]=choices[picked]
    return {tool:'commit',packet:{action,reason,cents:action==='refund'?due:0,revision:l.revision,cite:ticket.id+'/'+p.id}}
  }
  const scores=[]
  for(let i=0;i<rounds;i++) {
    const fixture=sample(3000000000+i, 'medium', i%2?'zh':'en')
    const {reward}=run(fixture,act)
    if(!table.has(seen)) table.set(seen,choices.map(()=>0.5))
    table.get(seen)[picked]=reward
    scores.push(reward)
  }
  return {act,states:table.size,rounds,first:scores.slice(0,40).reduce((a,b)=>a+b,0),last:scores.slice(-40).reduce((a,b)=>a+b,0)}
}
