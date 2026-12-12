const $=s=>document.querySelector(s)
const projects=[
 ['Mattie','runner','mattie-preview','JAVASCRIPT / PREVIEW','Watch your coding agents from a tiny desk with a pixel cat. Press the orange key to approve a request.','#ffbb53','Run'],
 ['Veyra','veyra','veyra','PYTHON / RESEARCH','What happens when a tool fails? Veyra injects faults and checks what the agent actually left behind.','#a7d9fa','Inspect'],
 ['Kairos','kairos','kairos-agent-memory','JAVASCRIPT / PROTOTYPE','An agent memory that checks its sources again before recalling a claim. Changed source? Set it aside.','#b3c78c','Recall'],
 ['Veritas','veritas','veritas-agent','PYTHON / PROTOTYPE','A second check on “done”. An offline verifier reads the files and tests the claim against the evidence.','#f1a5b0','Verify'],
 ['CampusFix','campusfix','MyeeeeR1kooo/CampusFix','TEAM PROJECT / FRONTEND','A campus repair desk. I built the ticket timeline and photo uploads, then redesigned the interface.','#fc9a65','Repair']
]
let current=-1, active=false, audio, silent=true, tipTarget, skipScroll=false, reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const freqs=[261.63,329.63,392,440,523.25]
function note(i=0,mode='hover'){
 if(silent||!audio)return
 const hit=mode==='press', base=freqs[i]
 function snd(f,end,len,lag,volume,type){
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+lag
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len)
  o.connect(g).connect(audio.destination);o.start(t);o.stop(t+len+.01)
 }
 if(!hit){snd(base,base,.16,0,.075,'triangle');return}
 snd(156,46,.17,0,.16,'sine')
 if(i===0){snd(330,666,.13,.03,.038,'square');snd(784,784,.15,.15,.025,'square')}
 if(i===1)snd(175,900,.4,.01,.06,'sine')
 if(i===2)[0,.05,.13].forEach((t,j)=>snd(1200-j*165,180,.065,t,.042,'triangle'))
 if(i===3){snd(220,33,.24,0,.16,'triangle');snd(875,120,.07,.03,.047,'sawtooth')}
 if(i===4)[523,784,1047].forEach((f,j)=>snd(f,f,.3,.08*j,.053,'sine'))
}
$('#sound').onclick=async e=>{
 if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=new AC()}
 await audio.resume()
 silent=!silent; $('#sound b').textContent=silent?'OFF':'ON'
 $('#sound').setAttribute('aria-pressed',String(!silent))
 $('#sound').dataset.hint=silent?'Turn it up':'Mute'
 $('.inkTip').textContent=$('#sound').dataset.hint
 note(0,'press')
}
function titleSize(){
 const h=$('h1'),el=h.firstElementChild
 const ctx=document.createElement('canvas').getContext('2d')
 ctx.font='100px Anton';ctx.textBaseline='alphabetic'
 const m=ctx.measureText(el.textContent),d=m.actualBoundingBoxDescent,a=m.actualBoundingBoxAscent
 const probe=document.createElement('i');probe.style.cssText='display:inline-block;height:0;width:0';el.append(probe)
 const top=probe.offsetTop-a;probe.remove()
 const x=h.clientWidth/(el.offsetWidth+m.actualBoundingBoxLeft+m.actualBoundingBoxRight-m.width+.9)
 const y=h.clientHeight/(a+d)
 el.style.transform='scale('+x+','+y+') translate('+m.actualBoundingBoxLeft+'px,'+(-top)+'px)'
 h.classList.add('show')
}
document.fonts.ready.then(()=>{
 titleSize()
 if(!reduced){
  const sup=$('.ticket-type sup')
  let count=0
  const spin=setInterval(()=>{
   sup.textContent='(0'+count+')'
   if(count++===projects.length)clearInterval(spin)
  },135)
 }
})
window.addEventListener('resize',()=>{titleSize();position()})
function grain(){
 const c=document.createElement('canvas');c.width=c.height=260
 const ctx=c.getContext('2d'),data=ctx.createImageData(260,260)
 for(let i=0;i<data.data.length;i+=4){
   const v=Math.random()*255;data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=Math.random()*185+65
 }
 ctx.putImageData(data,0,0)
 $('.grain').style.backgroundImage='url('+c.toDataURL()+')'
}
grain()
$('.burst').setAttribute('d',Array.from({length:36},(_,i)=>{
 const a=i*Math.PI/18,r=i%2?62:78
 return (i===0?'M':'L')+(80+Math.sin(a)*r)+' '+(80+Math.cos(a)*r)
}).join('')+'Z')
const arrow='<svg aria-hidden="true"><use href="#ne"/></svg>'
projects.forEach(([name,art,url,tech,summary,color,hint],i)=>{
 const b=document.createElement('button')
 b.innerHTML='<small>0'+(i+1)+'</small><span>'+name+'</span>'+arrow;b.dataset.hint=hint;b.dataset.note=i
 b.onclick=()=>go(i);$('.list').append(b)
 const img=new Image();img.src=art+'.webp';img.alt='';img.hidden=true;$('.artwork').append(img)
})
for(let j=0;j<3;j++)projects.forEach(([name,art,url,tech,summary,color,hint],i)=>{
 const b=document.createElement('button')
 b.innerHTML=name+'<small>0'+(i+1)+'</small>';b.dataset.hint=hint;b.dataset.note=i;b.setAttribute('aria-label',name)
 if(j){b.tabIndex=-1;b.setAttribute('aria-hidden','true')}
 b.onclick=()=>go(i);$('.belt').append(b);b.insertAdjacentHTML('afterend','<svg aria-hidden="true"><use href="#spark"/></svg>')
})
function render(i,beep){
 if(current===i)return
 current=i
 const [name,art,repo,tech,desc,color]=projects[i]
 $('.archive').style.setProperty('--ground',color)
 $('.home').style.setProperty('--stock',color)
 $('.list').querySelectorAll('button').forEach((el,n)=>{if(n===i)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current')})
 Array.from($('.artwork').children).forEach((el,n)=>el.hidden=n!==i)
 $('.slip').style.setProperty('--skew',[2,-3,3,-2,1][i]+'deg')
 $('.proof').style.setProperty('--start',i%2?'-20%':'15%')
 $('#count').textContent='0'+(i+1)+' / 05'
 $('#tech').textContent=tech;$('#summary').textContent=desc
 $('#source').href='https://github.com/'+(repo.includes('/')?repo:'Matt9x/'+repo)
 $('#source').setAttribute('aria-label',name+' repository')
 $('#contrib').hidden=i!==4
 $('.progress div').style.width=((i+1)*20)+'%'
 if(beep)note(i,'press')
}
const archive=$('.archive')
function position(){
 const t=archive.getBoundingClientRect().top,h=archive.offsetHeight-$('.spread').offsetHeight
 active=t<innerHeight*.38
 $('header').style.visibility=t>10&&scrollY>7?'hidden':''
 $('.home').style.setProperty('--stock',active?projects[Math.max(current,0)][5]:'#ffda22')
 if(!skipScroll&&active)render(Math.max(0,Math.min(4,Math.round(-t/h*4))),true)
 if(!active&&current!==0&&!skipScroll)render(0,false)
}
function go(i){
 i=(i+5)%5
 const y=archive.offsetTop+(archive.offsetHeight-$('.spread').offsetHeight)*i/4
 const fromCover=!active
 active=true
 skipScroll=true
 if(i===current)note(i,'press')
 render(i,true)
 scrollTo({top:y,behavior:'instant'})
 if(fromCover)$('.list').children[i].focus({preventScroll:true})
 if(!reduced){
  $('.spread').getAnimations().forEach(a=>a.cancel())
  $('.spread').animate([{clipPath:'inset(0 0 94% 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:330,easing:'cubic-bezier(.22,1,.3,1)'})
 }
 requestAnimationFrame(()=>{skipScroll=false;position()})
}
render(0,false);position()
addEventListener('scroll',position,{passive:true})
$('.ticket').onclick=$('.runner').onclick=()=>go(0)
$('#previous').onclick=()=>go(current-1)
$('#next').onclick=()=>go(current+1)
$('.sticker').onclick=()=>{
 note(3,'press')
 const el=document.createElement('div')
 el.innerHTML=$('.sticker').innerHTML;el.setAttribute('aria-hidden','true')
 el.style.cssText='position:absolute;width:min(15vw,22vh);pointer-events:none;z-index:3;transform:translate(-50%,-50%);left:'+(15+Math.random()*70)+'%;top:'+(20+Math.random()*55)+'%;rotate:'+(Math.random()*80-40)+'deg'
 $('.cover').append(el)
 if(reduced){setTimeout(()=>el.remove(),1500);return}
 const a=el.animate([{scale:2,opacity:0},{scale:.95,opacity:1,offset:.08},{scale:1,opacity:1,offset:.8},{scale:1,opacity:0}],{duration:1900})
 a.onfinish=()=>el.remove()
}
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();go(active?current+(e.key==='ArrowRight'?1:-1):0)
  $('.list').children[current].focus({preventScroll:true})
 }
 if(e.key==='Escape'||e.key==='Home'){e.preventDefault();scrollTo({top:0,behavior:'instant'});$('.home').focus({preventScroll:true})}
})
for(const el of [$('.home'),$('.up')])el.onclick=e=>{
 e.preventDefault();scrollTo({top:0,behavior:'instant'})
 $('.home').focus({preventScroll:true});note(4)
}
const tip=$('.inkTip')
addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return
 if(!active&&!reduced){
  $('.action').style.setProperty('--mx',((e.clientX/innerWidth-.5)*22)+'px')
  $('.action').style.setProperty('--my',((e.clientY/innerHeight-.5)*18)+'px')
 }
 const el=e.target.closest('[data-hint]')
 if(el!==tipTarget){
  tipTarget=el;tip.classList.toggle('active',!!el)
  if(el){tip.textContent=el.dataset.hint;note(+(el.dataset.note||0))}
 }
 if(el)tip.style.translate=Math.min(e.clientX+16,innerWidth-tip.offsetWidth-8)+'px '+Math.min(e.clientY+23,innerHeight-45)+'px'
},{passive:true})
function clearHint(){tipTarget=null;tip.classList.remove('active')}
document.addEventListener('pointerleave',clearHint)
addEventListener('scroll',clearHint,{passive:true})
