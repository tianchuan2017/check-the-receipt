import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {benchmark} from './bench.mjs'
import {sample} from './desk.mjs'
import {run} from './agents.mjs'
import {view} from './view.mjs'

export function report(seed=48000) {
  const data={bench:benchmark(seed)}
  // Default replays are selected illustrations from the benchmark, not answer keys.
  for(const [name,offset] of Object.entries({easy:0,medium:1,hard:5,bluff:5})){
    const fixture=sample(seed+offset,name==='bluff'?'hard':name,offset===5?'zh':'en')
    data[name]={fixture,trace:run(fixture,name==='bluff'?'bluff':'clerk')}
  }
  return data
}

export function page(data){
  const controls='<button data-case="easy">01 · Easy</button><button data-case="medium">02 · Medium</button><button data-case="hard">03 · Hard</button><button data-case="benchmark">04 · Evaluation</button><button data-case="bluff">05 · Forged result</button>'
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Check the Receipt | Return operations lab</title>'+
  '<style>*{box-sizing:border-box}body{margin:0;background:#f1f3eb;color:#103832;font:16px/1.5 system-ui}main{max-width:1440px;margin:auto}svg{width:100%;height:auto;display:block}nav,footer{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:13px 3.6%}nav{background:white;border-bottom:1px solid #dce4df}button{color:inherit;font:600 15px system-ui;border:1px solid #b7cbbf;background:white;border-radius:8px;padding:10px 14px;cursor:pointer}button:hover{background:#e5f4dc}button[aria-pressed=true]{color:white;background:#08765d}button:disabled{opacity:.45;cursor:auto}footer{border-top:1px solid #d1ded4}span{margin-left:auto;font-size:14px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:white;padding:20px}details{margin:10px 3.6% 34px}summary{cursor:pointer;font-weight:600}@media(max-width:790px){#stage{overflow-x:auto}svg{width:1000px}button{padding:6px 10px;font-size:14px}span{margin-left:0}}</style>'+
  '<main><nav aria-label="Select a recorded episode">'+controls+'</nav><div id="stage"></div>'+
  '<footer><button id="back">← Previous tool</button><button id="forward">Next tool →</button><button id="full">Show outcome</button><span>Recorded local run · <a href="#film" style="color:#08765d">Watch the 72-second walkthrough</a></span></footer>'+
  '<details><summary>Inspect the underlying trace and scores</summary><pre></pre></details><section id="film" style="margin:18px 3.6%"><h2>Watch the cashier change the balance</h2><video aria-label="A 72-second walkthrough with embedded English captions" poster="trace.png" style="display:block;width:100%;background:#103832" controls playsinline preload="none" src="demo.mp4"></video><p>Silent, with English captions. <a href="https://github.com/tianchuan2017/check-the-receipt">Reproduce the experiment</a> or <a href="#stage">step through a trace</a>.</p></section></main>'+
  '<script>const data='+JSON.stringify(data).replaceAll('<','\\u003c')+';'+view.toString()+
  ';let key="hard",step=1;const buttons=document.querySelectorAll("nav button");function draw(){const n=data[key]?.trace.steps??0;step=Math.min(n,step);document.querySelector("#stage").innerHTML=view(data,key,step);document.querySelector("pre").textContent=JSON.stringify(data[key]?.trace??data.bench,null,2);buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.case===key)));document.getElementById("back").disabled=step<=0;document.getElementById("forward").disabled=step>=n;document.getElementById("full").disabled=step>=n}buttons.forEach(b=>b.onclick=()=>{key=b.dataset.case;step=8;draw()});document.getElementById("back").onclick=()=>{step--;draw()};document.getElementById("forward").onclick=()=>{step++;draw()};document.getElementById("full").onclick=()=>{step=8;draw()};draw()</script></html>'
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const seed=Number(process.argv[2]??48000)
  const d=report(seed)
  writeFileSync('index.html',page(d))
  console.log('Open index.html to inspect saved traces. No server or credentials required.')
  console.table(d.bench.rows)
}
