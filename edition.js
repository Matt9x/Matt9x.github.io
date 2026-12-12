const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const {handle,school,college,major,since,focus,skills,intro,works,timeline,url}=window.PORTFOLIO
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const archive=$('#collection'),bio=$('#cv'),article=$('dialog')
const freqs=[196,220,261.626,293.66,329.63,392]
const glyph='<svg aria-hidden="true"><use href="#ne"/></svg>'
const makeLink=(href,label)=>'<a target="_blank" rel="noopener" href="'+href+'">'+label+glyph+'</a>'
let ctx,volume,sounding=false,active=-1,current=0
function press(i,hit=false){
 if(!sounding||!ctx)return
 const f=freqs[i%6]
 const ch=(freq,end,duration,delay,amp,type='sine')=>{
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
  o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(g).connect(volume);o.start(t);o.stop(t+duration+.01)
 }
 ch(f*2,f*2,.21,0,.07,'triangle')
 if(!hit)return
 ch(f,43,.19,0,.13)
 ch(f*3,f*3,.31,.08,.043)
 const n=ctx.createBuffer(1,ctx.sampleRate*.16,ctx.sampleRate),data=n.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=(Math.random()*2-1)*(1-j/data.length)**6
 const paper=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 filter.type='bandpass';filter.frequency.value=680+i*330;filter.Q.value=1.8;paper.buffer=n;paper.connect(filter).connect(volume);paper.start()
}
$('#audio').onclick=async()=>{
 if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();volume=ctx.createGain();volume.connect(ctx.destination)}
 await ctx.resume();sounding=!sounding
 volume.gain.setTargetAtTime(sounding ? .45 : 0,ctx.currentTime,.01)
 $('#audio').setAttribute('aria-pressed',sounding);$('.status').textContent=sounding?'ON':'OFF'
 $('#audio').dataset.hint=sounding?'Mute sound':'Enable sound'
 press(0,true)
}
function transition(el,frames,time=440){
 if(!reduce.matches)el.animate(frames,{duration:time,easing:'cubic-bezier(.16,.85,.2,1)'})
}
function noise(){
 const c=document.createElement('canvas');c.width=c.height=198
 const ctx=c.getContext('2d'),a=ctx.createImageData(198,198)
 for(let i=0;i<a.data.length;i+=4){a.data[i]=a.data[i+1]=a.data[i+2]=Math.random()*255;a.data[i+3]=160}
 ctx.putImageData(a,0,0)
 all('.screen').forEach(e=>e.style.backgroundImage='url('+c.toDataURL()+')')
}
noise()
$('.intro').innerHTML='<h2>'+school+'</h2><p>'+intro+'</p><small>'+focus.join(' · ')+'</small><small>'+skills.join(' · ')+'</small>'
function dateAt(i,play=true){
 if(i===active)return
 active=i
 const t=timeline[i]
 $('.date span').textContent=t.date.slice(0,4);$('.date em').textContent=t.date.slice(4)
 all('.entry').forEach((row,j)=>{
  if(j===i)row.setAttribute('aria-current','true');else row.removeAttribute('aria-current')
  row.querySelector('button').setAttribute('aria-expanded',i===j)
 })
 if(play){
  transition($('.date em'),[{opacity:0,translate:'0 15px'},{opacity:1,translate:'0 0'}])
  transition(all('.entry p')[i],[{opacity:0,translate:'0 -8px'},{opacity:1,translate:'0 0'}])
  press(i,true)
 }
}
function stickyRange(){return bio.offsetHeight-$('.cv-inner').offsetHeight}
timeline.forEach((t,i)=>{
 const el=document.createElement('div')
 el.className='entry';el.innerHTML='<button data-note="'+i+'" data-hint="View milestone"><time>'+t.date+'</time><strong>'+t.title+'</strong><i aria-hidden="true">+</i></button><p>'+t.text+'</p>'
 el.querySelector('button').onclick=()=>{
  dateAt(i)
  if(stickyRange()>1)scrollTo({top:bio.offsetTop+stickyRange()*i/(timeline.length-1),behavior:'instant'})
 }
 $('.timeline').append(el)
})
dateAt(0,false)
function onScroll(){
 const bar=$('header').offsetHeight,top=bio.getBoundingClientRect().top,y=archive.getBoundingClientRect().top
 const journal=top<bar*.5&&y>bar*.5
 document.body.classList.toggle('journal',journal)
 const nav=all('nav a')
 nav.forEach(a=>a.removeAttribute('aria-current'))
 if(journal)nav[0].setAttribute('aria-current','location')
 if(y<=bar)nav[1].setAttribute('aria-current','location')
 if(journal&&stickyRange()>1)dateAt(Math.max(0,Math.min(timeline.length-1,Math.round(-top/stickyRange()*(timeline.length-1)))))
 if(!reduce.matches){
  const u=Math.min(1,scrollY/innerHeight)
  $('.sky').style.translate=(-u*6)+'vw '+(-u*11)+'vh'
  $('.sun').style.transform='scale('+(1-u*.43)+')'
 }
}
all('a[href^="#"]').forEach(anchor=>anchor.addEventListener('click',event=>{
 if(event.ctrlKey||event.shiftKey||event.metaKey||event.altKey)return
 const section=$(anchor.getAttribute('href'))
 if(!section)return
 event.preventDefault()
 scrollTo({top:section.offsetTop,behavior:reduce.matches?'instant':'smooth'})
}))
addEventListener('scroll',onScroll,{passive:true})
addEventListener('resize',onScroll)
onScroll()
const plates=[
 ['#ef4933',1,11,18,.77,-8],['#d4d4c9',16,29,16,.79,6],['#aabac4',31,1,18.8,.78,-5],
 ['#f5c651',47,20,17.3,.72,7],['#c4c8a9',64,6,16.4,.76,-9],['#f9f6ef',80,25,18,.8,5]
]
function variables(i){
 const [color,x,y,w,r,a]=plates[i]
 return '--color:'+color+';--left:'+x+'%;--top:'+y+'%;--w:'+w+'%;--ratio:'+r+';--angle:'+a+'deg;--pos:'+(i%3*50)+'% '+(i>2?100:0)+'%'
}
const poster=$('.prints')
works.forEach((w,i)=>{
 const b=document.createElement('button')
 b.className='print';b.dataset.note=i;b.dataset.hint='Open / 0'+(i+1);b.setAttribute('aria-label',w.name)
 b.style=variables(i)
 b.innerHTML='<span>0'+(i+1)+glyph+'</span><div class="object"></div><strong>'+w.name+'</strong><small>'+w.tag+' / '+w.role+'</small>'
 b.onclick=()=>read(i)
 poster.append(b)
})
function read(n){
 current=(n+works.length)%works.length
 const w=works[current],i=current
 press(i,true)
 $('.plate').style=variables(i)
 $('.fig').textContent='FIG. 0'+(i+1)
 $('.tag').textContent=w.tag
 $('.info').innerHTML='<time>'+w.date+' / '+w.role+'</time><h2>'+w.name+'</h2><b>'+w.line+'</b><p>'+w.body+'</p><div class="result"><strong>'+w.metric+'</strong>'+w.unit+'</div><small>'+w.stack.join(' · ')+'</small><div class="links">'+(w.url?makeLink(w.url,'GitHub'):'Local alpha · Unpublished')+(w.extra?makeLink(w.extra,w.extraLabel):'')+'</div>'
 if(!article.open)article.showModal()
 else {
  transition($('.plate .object'),[{rotate:i%2?'-24deg':'24deg',scale:.7},{rotate:'0deg',scale:1}])
  transition($('.info'),[{opacity:0,translate:'2em 0'},{opacity:1,translate:'0 0'}])
 }
 article.scrollTop=0
 if(!reduce.matches){
  const number=$('.result strong'),begin=performance.now()
  requestAnimationFrame(function roll(t){
   const u=Math.max(0,Math.min(1,(t-begin)/660))
   number.textContent=Math.round(w.metric*(1-(1-u)**3))
   if(u<1&&number.isConnected)requestAnimationFrame(roll)
  })
 }
}
$('.close').onclick=()=>article.close()
article.addEventListener('close',()=>press(0,true))
article.addEventListener('click',e=>{if(e.target===article)article.close()})
all('.turns button').forEach((el,i)=>el.onclick=()=>read(current+(i?1:-1)))
const mode=$('.mode')
mode.onclick=()=>{
 press(2,true)
 const listing=poster.classList.toggle('catalog')
 mode.setAttribute('aria-pressed',listing);mode.querySelector('span').textContent=listing?'Gallery':'List'
 mode.querySelector('path').setAttribute('d',listing?'M2 2h8v8H2Zm12 0h8v8h-8ZM2 14h8v8H2Zm12 0h8v8h-8Z':'M1 5h22M1 12h22M1 19h22')
 all('.print').forEach((el,i)=>transition(el,[{opacity:.3,translate:'0 30px',rotate:'0deg'},{opacity:1}],320+85*i))
}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
 const d=e.key==='ArrowLeft'?-1:1
 if(article.open)read(current+d)
 else if(document.body.classList.contains('journal'))all('.entry button')[(active+d+5)%5].click()
})
let startX=0,startY=0
article.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true})
article.addEventListener('touchend',e=>{
 const dx=startX-e.changedTouches[0].clientX,dy=startY-e.changedTouches[0].clientY
 if(Math.abs(dx)>58&&Math.abs(dx)>Math.abs(dy)*1.4)read(current+Math.sign(dx))
},{passive:true})
const label=$('.label'),glass=$('.magnify'),bird=$('.bird'),sky=$('.sky')
let target
function reset(){label.classList.remove('on');glass.classList.remove('on');target=null}
addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||article.open)return
 const x=e.clientX,y=e.clientY,el=e.target.closest('[data-hint]')
 if(!reduce.matches&&scrollY<innerHeight){
  bird.style.setProperty('--x',((x/innerWidth-.5)*26)+'px')
  bird.style.setProperty('--y',((y/innerHeight-.5)*21)+'px')
 }
 if(el!==target){
  target=el;label.classList.toggle('on',!!el);glass.classList.toggle('on',el===sky&&!reduce.matches)
  if(el){label.textContent=el.dataset.hint;press(Number(el.dataset.note||0))}
 }
 if(el===sky&&!reduce.matches){
  const box=bird.getBoundingClientRect(),k=1.8
  const width=Math.min(bird.clientWidth,bird.clientHeight*1.5)
  const u=(x-box.left-box.width/2)/width+.5,v=(y-box.top-box.height/2)/(width/1.5)+.5
  glass.style.translate=(x-73)+'px '+(y-73)+'px'
  glass.firstElementChild.style.backgroundSize=(k*width)+'px auto'
  glass.firstElementChild.style.backgroundPosition=(73-k*u*width)+'px '+(73-k*v*width/1.5)+'px'
 }
 label.style.translate=Math.max(6,Math.min(x+16,innerWidth-label.offsetWidth-9))+'px '+Math.min(innerHeight-43,y+(el===sky?46:20))+'px'
},{passive:true})
addEventListener('scroll',reset,{passive:true});addEventListener('click',reset);document.addEventListener('pointerleave',reset)
const resumeNotes=[
 'Built a 3D desk for monitoring coding agents. The demo lets users switch between four simulated agents, review logs and code changes, and approve requests with a dedicated key.',
 'Separated agent proposals, authorization and execution. Compared verification and recovery across 20 runs in five synthetic scenarios, scoring the final workspace independently.',
 'Built a memory system that checks source versions before recall. Preserved historical references when a source changed and tested the retrieval rules with 77 offline tests.',
 'Implemented a verifier that checks files against task requirements. Tested incomplete work and stale evidence in five offline scenarios. The public prototype includes 24 tests.',
 'Built a trip planner that preserves confirmed bookings and checks travel times. Added previews and undo for itinerary changes, then tested the local alpha on six offline scenarios.',
 'Set up the frontend for a campus repair app. Built ticket timelines and photo uploads, tested sign-off and rework, and redesigned the interface. The team merged nine of my pull requests.'
]
const formatMonth=date=>{
 const [year,month]=date.split('.')
 const names=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
 return month.split('–').map(n=>names[Number(n)-1]).join('–')+' '+year
}
$('.printable').innerHTML='<div class="printhead"><h1>Matt9x</h1><a href="'+url+'">github.com/Matt9x ↗</a></div><p>'+intro+'</p><h2>Education &amp; interests</h2><p><time>'+formatMonth(since)+' – Present</time><b>'+school+'</b><br>'+college+'<br>Undergraduate in '+major+'</p><p>'+focus.join(' · ')+'</p><p>'+skills.join(' / ')+'</p><h2>Selected projects</h2>'+[0,1,4,5,2,3].map(i=>{
 const w=works[i]
 return '<article><time>'+formatMonth(w.date)+'</time><b>'+(w.url?'<a href="'+w.url+'">'+w.name+'</a>':w.name+' · Local alpha')+'</b> &nbsp; '+w.role+' &nbsp; / &nbsp; '+w.stack.join(' · ')+(i===5?' &nbsp; <a href="'+w.extra+'">PR #129</a>':'')+'<p>'+resumeNotes[i]+'</p></article>'
}).join('')
all('.printer').forEach(el=>el.onclick=()=>window.print())
