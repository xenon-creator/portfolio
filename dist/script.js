const toggle = document.querySelector('#toggle')
const nav = document.querySelector('nav')
function menu(open) {
  nav.classList.toggle('open',open)
  toggle.setAttribute('aria-expanded',open)
  toggle.textContent = open ? 'Close' : 'Menu'
}
toggle.onclick = () => menu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(e.target!==toggle) menu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')) {menu(false);toggle.focus()}
})
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata', timeStyle:'medium'})
function tick(){document.querySelector('time').textContent=clock.format(new Date())}
tick()
setInterval(tick,1000)
const sections=[...document.querySelectorAll('section')]
function current(){
  const active=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.35).pop()
  for(const link of nav.children)link.classList.toggle('active',link.hash==='#'+active?.id)
}
window.addEventListener('scroll',current,{passive:true})
current()
const grid=document.querySelector('#grid'), motion=document.querySelector('#motion')
const letters=[...document.querySelectorAll('h1 span')]
const logs=document.querySelector('#logs'), orb=document.querySelector('#orb')
let running=!matchMedia('(prefers-reduced-motion:reduce)').matches
let x=0,y=0,tx=0,ty=0,w,h,cols,tiles=[],last=0,elapsed=0,phase=-1
const clamp=v=>Math.min(1,Math.max(0,v))
function layout(){
  w=grid.clientWidth;h=grid.clientHeight
  cols=innerWidth<=760?5:7
  const scale=Math.max(w/1672,h/941)*1.025
  const width=scale*1672,height=scale*941
  grid.replaceChildren()
  tiles=Array.from({length:cols*5},(_,i)=>{
    const c=i%cols,r=Math.floor(i/cols)
    const t=document.createElement('div')
    t.className='tile'
    const startX=(w-width)/2-w*c/cols
    const startY=(h-height)*.08-h*r/5
    t.dataset.x=startX;t.dataset.y=startY
    t.style.backgroundSize=width+'px '+height+'px'
    t.style.backgroundPosition=startX+'px '+startY+'px'
    grid.append(t)
    if(running)t.animate([{transform:'scale(.04) rotateY(90deg)',opacity:0},{transform:'none',opacity:1}],{duration:540,delay:(c+r)*48,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'})
    return {t,c,r}
  })
  if(running) letters.forEach((l,i)=>l.animate([{transform:'translateY(60%)',opacity:0},{transform:'none',opacity:1}],{delay:360+i*55,duration:440,fill:'backwards'}))
}
new ResizeObserver(layout).observe(grid)
grid.parentElement.addEventListener('pointermove',e=>{
  const rect=grid.getBoundingClientRect()
  tx=(e.clientX-rect.left)/w-.5
  ty=(e.clientY-rect.top)/h-.5
})
grid.parentElement.onpointerleave=()=>tx=ty=0
function ripple(c,r){
  if(!running)return
  tiles.forEach(cell=>{
    const d=Math.hypot(c-cell.c,r-cell.r)
    cell.fx?.cancel()
    cell.fx=cell.t.animate([{transform:'none'},{transform:'perspective(420px) rotateX(24deg) scale(.89)',filter:'saturate(2) hue-rotate(36deg)'},{transform:'none'}],{duration:630,delay:62*d,easing:'ease-in-out'})
  })
}
grid.onpointerdown=e=>{
  const cell=tiles.find(cell=>cell.t===e.target)
  if(cell) ripple(cell.c,cell.r)
}
function spin(t){
  const screen=Array.from({length:13},()=>Array(23).fill(' '))
  for(let a=0;a<6.28;a+=.1)for(let b=0;b<6.28;b+=.19){
    const R=3.6+1.9*Math.cos(b),X=R*Math.cos(a),Y=R*Math.sin(a),Z=1.9*Math.sin(b)
    const v=Y*Math.cos(t)+Z*Math.sin(t),u=X*Math.cos(t*.55)+v*Math.sin(t*.55)
    const j=Math.round(6+v*Math.cos(t*.55)-X*Math.sin(t*.55))
    screen[j][Math.round(11+u*1.9)]='.:*+#@'[Math.round(2.5+2.5*Math.sin(b+t))]
  }
  orb.textContent=screen.map(row=>row.join('')).join('\n')
}
const lines=['> boot portfolio','[ok] profile loaded','> load projects',`[ok] ${document.querySelectorAll('#projects details').length} indexed`,'> sync credentials','[ok] 5 listed','> render grid','[ok] ready']
function frame(now){
  requestAnimationFrame(frame)
  const dt=Math.min(50,now-last)
  if(dt<25)return
  last=now
  if(!running||!w||scrollY>h+60)return
  elapsed+=dt
  x+=(tx-x)*.12;y+=(ty-y)*.12
  const p=clamp(scrollY/h)
  const wave=Math.sin(elapsed*.0014)
  tiles.forEach(({t,c,r},i)=>{
    const fade=clamp(p*2.3-(4-r)*.17-c*.035)
    const strength=Math.max(0,1-Math.hypot(c-(x+.5)*cols+.5,r-(y+.5)*5+.5)/1.5)
    const dx=x*13+wave*2+strength*x*16
    const dy=y*10+Math.sin(elapsed*.0016+c*.42)*1.9
    t.style.translate=dx*.19+'px '+(dy*.2+fade*58)+'px'
    t.style.rotate=fade*12+'deg'
    t.style.opacity=1-fade
    t.style.backgroundPosition='calc('+t.dataset.x+'px + '+dx+'px) calc('+t.dataset.y+'px + '+dy+'px)'
  })
  letters.forEach((l,i)=>l.style.transform='translateY('+(Math.sin(elapsed*.002+i)*3-p*(70+i*27))+'px)')
  const next=Math.floor(elapsed/100)
  if(next!==phase){
    phase=next
    spin(elapsed*.001)
    const tick=Math.floor(next/9)%lines.length
    logs.textContent=lines.slice(Math.max(0,tick-4),tick).concat(lines[tick].slice(0,2*(next%9+1))).join('\n')
    if(next%83===70&&p===0)ripple(0,4)
    if(next%52<4){
      const i=next%52+1
      letters[i].textContent='0#1+'[i-1]
    }else letters.forEach((l,i)=>l.textContent='[X3NON]'[i])
  }
}
function state(){
  motion.textContent=running?'Ⅱ  Motion on':'▶  Motion off'
  motion.setAttribute('aria-pressed',running)
  document.documentElement.classList.toggle('paused',!running)
  if(!running){
    document.getAnimations().forEach(a=>a.cancel())
    letters.forEach((l,i)=>{l.textContent='[X3NON]'[i];l.style.transform=''})
    spin(1);logs.textContent='> ready'
    layout()
  }
}
motion.onclick=()=>{running=!running;state()}
state()
requestAnimationFrame(frame)
const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
 if(isIntersecting&&running)target.animate([{opacity:.1,transform:'translateY(48px)'},{opacity:1,transform:'none'}],{duration:630,easing:'cubic-bezier(.16,1,.3,1)'})
}))
document.querySelectorAll('h2,details,.columns,li,.mail').forEach(el=>reveal.observe(el))
document.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{
 if(running&&d.open)d.querySelector('article').animate([{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none'}],{duration:380})
})
