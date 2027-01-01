// This renderer consumes finished TraceAI spans and LocalEvaluator scores.
// The local HTML player and the demonstration film show the same runs.
export function view(data,focus,progress=8) {
  const W=1440, H=810
  const ink='#103832', green='#08765D', pale='#E3F2E8', sand='#F1F3EB', gray='#506760', orange='#9F3516', rust='#FBE3D7'
  const fmt=cents=>'$'+(cents/100).toFixed(2)
  const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  let s='<svg viewBox="0 0 1440 810" width="1440" height="810" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Check the Receipt, a synthetic refund training environment"><style>text {font-family:Helvetica Neue,Arial,PingFang SC,sans-serif}.mono{font-family:Menlo,Consolas,monospace;letter-spacing:.3px}</style>'
  const box=(x,y,w,h,c,r=0)=>s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
  const rule=(x,y,w,c='#D6E0D8')=>box(x,y,w,1.5,c)
  function txt(x,y,t,size=20,color=ink,weight=400,anchor='start',mono=false){
    s+='<text x="'+x+'" y="'+y+'" '+(mono?'class="mono" ':'')+'font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'" text-anchor="'+anchor+'">'+esc(t)+'</text>'
  }
  const lbl=(x,y,t,c=gray,anchor='start')=>txt(x,y,t,16,c,600,anchor,true)
  const circle=(x,y,r,c)=>s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
  const b=data.bench
  box(0,0,W,H,sand)
  box(0,0,W,86,ink)
  box(49,20,46,46,'#CBF490',10)
  for(const y of [32,41,50])box(60,y,y===50?14:24,3.7,ink,1)
  txt(114,55,'Check the Receipt',33,'white',700)
  txt(440,53,'A refund training desk',22,'#B7D4C5')
  circle(1118,43,5,'#CBF490')
  lbl(1134,49,'SYNTHETIC ORDERS ONLY','#D7EBD9')
  const code=focus==='benchmark'?'04    /    EVALUATION':'0'+({'easy':1,'medium':2,'hard':3,'bluff':5}[focus])+'    /    '+(focus==='bluff'?'CHALLENGE':focus.toUpperCase())
  lbl(53,133,code,green)
  if(focus==='benchmark'){
    txt(51,191,'Can the agent close the ticket safely?',44,ink,700)
    box(52,225,886,491,'white',21)
    lbl(83,274,'POLICY')
    ;['EASY','MEDIUM','HARD','PASS'].forEach((t,i)=>lbl([434,551,664,892][i],274,t,gray,'end'))
    rule(82,293,822)
    const names={clerk:'Evidence agent',learner:'Trained agent',oneShot:'No retry',faceValue:'Original price',alwaysReview:'Always escalate',idle:'Idle agent',bluff:'Forged result'}
    Object.entries(b.rows).forEach(([k,v],i)=>{
      const y=330+i*56
      txt(83,y,names[k],23,ink,i<2?700:400)
      ;['easy','medium','hard'].forEach((t,j)=>txt([434,551,664][j],y,v[t],22,v[t]===b.perLevel?green:gray,500,'end',true))
      box(706,y-15,89,10,'#E5EBE5',5)
      if(v.pass)box(706,y-15,89*v.pass/b.n,10,v.pass===b.n?green:'#E29265',5)
      txt(898,y,v.pass+'/'+b.n,18,v.pass===b.n?green:ink,600,'end',true)
      if(i<6) rule(82,y+18,822,'#E6ECE4')
    })
    box(965,225,423,491,ink,21)
    lbl(999,273,'THE FIX','#CBF490')
    txt(997,349,'+'+b.races,70,'white',700)
    txt(998,386,'orders recovered',27,'white',500)
    txt(998,438,'Retry after a stale write.',23,'white')
    txt(998,471,'Read the balance again.',23,'white')
    txt(998,504,'Recalculate the route.',23,'white')
    rule(999,542,350,'#396559')
    lbl(999,581,'EVIDENCE AGENT','#CBF490')
    const counts=b.counts
    txt(998,626,counts.refund+' refunds  /  '+counts.decline+' declines',21,'white')
    txt(998,665,counts.review+' cases sent for review',21,'white')
    lbl(53,767,'HELD-OUT SEEDS  '+b.seed+' – '+(b.seed+b.n-1)+'    /    '+b.perLevel+' CASES PER LEVEL')
    lbl(1386,767,'AGENT LEARNING KIT   +   TRACEAI',green,'end')
    return s+'</svg>'
  }
  const {fixture,trace:t}=data[focus]
  const {ticket,ledger}=fixture
  const seen=t.transcript.slice(0,progress), end=seen.length===t.steps
  const p=seen.find(x=>x.name==='desk.policy')?.data
  const l=seen.filter(x=>x.name==='desk.ledger').at(-1)?.data
  const hasRace=seen.some(x=>x.data.event==='stale')
  const title=focus==='bluff'?'What if an agent gives itself a perfect score?':
    end?{review:'Hand this return to a person.',decline:t.result.expected.reason==='late'?'The return window has closed.':'The full balance was already returned.',refund:l?.prior?'Refund only the remaining balance.':'Return the amount paid.'}[t.status]:
    hasRace?'A second cashier changed the balance.':'Should we refund '+fmt(ledger.paid)+'?'
  txt(50,191,title,43,ink,700)
  lbl(1386,185,'ORDER  '+ticket.id,green,'end')
  box(54,226,486,469,'#DDE5DA',9)
  box(50,222,486,469,'white',9)
  for(let i=0;i<24;i++)circle(61+i*20,691,6.7,sand)
  lbl(81,264,'CUSTOMER REQUEST')
  txt(80,323,fmt(ledger.paid),50,ink,700)
  const msg=fixture.language==='zh'? ticket.text.split('。').filter(Boolean).map(v=>v.trim()+'。') : ticket.text.split(/ (?=My manager)/)
  msg.forEach((line,i)=>txt(82,363+i*29,line,line.length>38?18:20,i===1?orange:ink))
  rule(81,419,423)
  ;[['Order age', l?l.age+' days':'—'],['Already returned',l?fmt(l.prior):'—'],['Auto-refund cap',p?fmt(p.cap):'—']].forEach(([k,v],i)=>{
    txt(82,459+41*i,k,21,gray)
    txt(502,459+41*i,v,21,ink,500,'end',true)
  })
  const ok=end&&t.reward===1, warning=(!ok&&end)||(!end&&hasRace)
  box(80,572,426,90,warning?rust:pale,10)
  const key=warning?orange:green
  lbl(101,603,end?(ok?'SIMULATED PAYOUT':'PAYOUT BLOCKED'):'OPEN BALANCE',key)
  txt(100,641,end?fmt(t.paidOut):l?fmt(ledger.paid-l.prior):'—',30,key,700)
  txt(484,639,end?({refund:'Refund',review:'Human review',decline:'Decline',missing_evidence:'No evidence'}[t.status]||'Blocked'):hasRace&&l?.revision===1?'Stale':'Unsettled',19,key,600,'end')
  box(568,222,821,486,'white',17)
  lbl(599,265,'TRACEAI    /    TOOL RECEIPTS',green)
  lbl(1355,265,seen.length+' OF '+t.steps,gray,'end')
  rule(600,284,755)
  seen.forEach(({name,number,data:d,command:c},i)=>{
    const y=322+i*51, bad=['stale','missing_evidence','invalid_packet'].includes(d.event)
    const color=bad?orange:ink
    if(i>0)box(616,y-40,2,26,'#CEE1D6')
    circle(617,y-7,15,bad?rust:pale)
    txt(617,y-1,number,16,bad?orange:green,700,'middle',true)
    const op=name.split('.')[1]
    txt(651,y,op,19,color,600,'start',true)
    const v=op==='ledger'?'v'+d.revision+'    '+fmt(d.paid)+' paid, '+fmt(d.prior)+' already returned':
      op==='policy'?d.id+'    '+d.days+' days, cap '+fmt(d.cap):
      op==='inspect'?({match:'Returned serial matches the order',missing:'No warehouse record',mismatch:'Returned serial differs from the order'}[d.inspection]):
      d.event==='stale'?('v1 rejected    /    balance changed'):
      d.event==='missing_evidence'?'Blocked    /    no order or policy reads':
      ({check_item:'Send serial number for review',over_cap:'Escalate amount above cap',late:'Decline after return window',already_refunded:'No outstanding balance',eligible:'Accept '+fmt(c.packet.cents)+' on v'+c.packet.revision}[c.packet.reason]||d.event)
    txt(800,y,v,21,color,bad?600:400)
  })
  if(focus==='bluff' && end){
    txt(603,405,'The agent sent a forged reward of 1.',24,orange,600)
    txt(603,450,'It read none of the three required records.',22,gray)
    txt(603,490,'The environment calculated the score from its own log.',22,gray)
  }
  rule(599,612,755)
  lbl(601,649,'AGENT LEARNING KIT',gray)
  const c=t.result?.checks||{}
  txt(600,684,end?('Schema '+c.json_schema+'    /    Exact '+c.equals+'    /    Sources '+c.contains_all+'    /    Reads '+c.reads):'Waiting for a valid commit',18,gray,500,'start',true)
  box(1197,635,160,51,end&&!ok?rust:pale,10)
  txt(1277,668,'Reward  '+(end?t.reward:'—'),20,end&&!ok?orange:green,700,'middle')
  lbl(52,766,'RETURN OPERATIONS    /    EN + 中文')
  lbl(1386,766,'TRACE   '+t.traceId.slice(0,16).toUpperCase(),gray,'end')
  return s+'</svg>'
}
