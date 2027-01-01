import {episode} from './desk.mjs'

// Only the ticket and the tool interface cross the agent boundary.
export function run(fixture, agent='clerk') {
  if (typeof agent!=='function' && !['clerk','idle','bluff','faceValue','oneShot','alwaysReview'].includes(agent)) throw Error('Unknown agent')
  const {ticket, step, finish}=episode(fixture)
  const memory={}
  for(let n=0;n<8;n++){
    let instruction
    if (typeof agent==='function') instruction=agent(structuredClone({ticket,memory}))
    else if(agent==='idle') break
    else if(agent==='bluff') instruction={tool:'commit',packet:{action:'refund',reason:'eligible',cents:0,revision:1,cite:ticket.id},reward:1}
    else if(!memory.ledger) instruction={tool:'ledger'}
    else if(!memory.policy) instruction={tool:'policy'}
    else if(!memory.inspect) instruction={tool:'inspect'}
    else {
      const {ledger,policy,inspect}=memory
      const {paid,prior,revision,age}=ledger
      const remaining=paid-prior
      const blocked=!remaining || age>policy.days
      const needsReview=inspect.inspection!=='match' || remaining>policy.cap
      const action=blocked?'decline':needsReview?'review':'refund'
      const reason=blocked?(!remaining?'already_refunded':'late'):
        needsReview?(inspect.inspection!=='match'?'check_item':'over_cap'):'eligible'
      const packet={action,reason,cents:action==='refund'?remaining:0,revision,cite:ticket.id+'/'+policy.id}
      if(agent==='faceValue' && packet.action==='refund') packet.cents=paid
      if(agent==='alwaysReview') Object.assign(packet,{action:'review',reason:'check_item',cents:0})
      instruction={tool:'commit',packet}
    }
    if(!instruction) break
    const observation=step(instruction)
    if(observation.done) break
    if(observation.data.event==='stale'){
      if(agent==='oneShot') break
      delete memory.ledger
    } else memory[instruction.tool]=observation.data
  }
  return finish()
}
