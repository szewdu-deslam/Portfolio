const $ = selector => document.querySelector(selector)
const email = 'szewdu@umd.edu'
const clock = new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'})
function tick(){ $('#clock').textContent = clock.format(new Date()) }
tick()
setInterval(tick,1000)

async function copyEmail(){
  try {
    await navigator.clipboard.writeText(email)
    $('#status').textContent = '  Copied!'
    setTimeout(()=>$('#status').textContent='',2200)
  } catch { window.prompt('Copy my email address', email) }
}
$('#copy').onclick = copyEmail
document.addEventListener('keydown',event=>{
  if(event.key.toLowerCase()==='c' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.closest('form')) copyEmail()
})

let level=50
document.querySelectorAll('.card').forEach(card=>{
  const board=card.parentElement
  let dragged=false
  card.ondragstart=()=>false
  card.onpointerdown=e=>{
    if(e.button!==0 || e.pointerType==='touch' || innerWidth<760)return
    dragged=false
    const x=e.clientX, y=e.clientY, left=card.offsetLeft, top=card.offsetTop
    card.setPointerCapture(e.pointerId)
    card.onpointermove=move=>{
      const dx=move.clientX-x,dy=move.clientY-y
      if(!dragged && Math.hypot(dx,dy)<6)return
      if(!dragged) card.style.zIndex=++level
      dragged=true
      card.style.left=Math.max(0,Math.min(left+dx,board.clientWidth-card.offsetWidth))/board.clientWidth*100+'%'
      card.style.top=Math.max(0,Math.min(top+dy,board.clientHeight-card.offsetHeight))/board.clientHeight*100+'%'
    }
  }
  card.onlostpointercapture=()=>card.onpointermove=null
  card.onpointercancel=()=>{dragged=false;card.onpointermove=null}
  card.onclick=e=>{if(dragged && e.detail) e.preventDefault()}
})
const notes=[
  ['Interviews',$('blockquote').textContent],
  ['Email newsletters','I build vivid email newsletters with HTML and CSS. I pair a strong lead photograph with short headlines and clear links, then check how the story reads on a phone.'],
  ['Photography','I look for details that explain what someone is doing. A close look at a circuit board can tell a different story from a portrait of the person who built it.'],
  ['Science writing','I start with the problem a researcher is trying to solve. Once readers understand why it matters, the technical details have a place in the story.']
]
let current=0
function slide(step){
  current=(current+step+notes.length)%notes.length
  $('#topic').textContent='0'+(current+1)+' / '+notes[current][0]
  $('blockquote').textContent=notes[current][1]
}
$('#prev').onclick=()=>slide(-1)
$('#next').onclick=()=>slide(1)
$('form').onsubmit=e=>{
  e.preventDefault()
  const [name,from,message]=e.target.elements
  location.href='mailto:'+email+'?subject='+encodeURIComponent('Portfolio inquiry from '+name.value)+'&body='+encodeURIComponent(message.value+'\n\n'+name.value+'\n'+from.value)
}

function theme(light){
  document.documentElement.classList.toggle('light',light)
  $('#mode').textContent=light?'☾':'☼'
  $('#mode').setAttribute('aria-label',light?'Use black theme':'Use light theme')
  try{localStorage.setItem('appearance',light?'light':'black')}catch{}
}
try{theme(localStorage.getItem('appearance')==='light')}catch{theme(false)}
$('#mode').onclick=()=>theme(!document.documentElement.classList.contains('light'))
function menu(open){
  $('.dock').classList.toggle('open',open)
  $('#expand').setAttribute('aria-expanded',String(open))
}
$('#expand').onclick=()=>menu(!$('.dock').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#expand'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
const links=[...document.querySelectorAll('.dock a')]
function highlight(){
  let active=links[0]
  for(const a of links){
    if($(a.hash).getBoundingClientRect().top<innerHeight*.33) active=a
    a.removeAttribute('aria-current')
  }
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-3) active=links.at(-1)
  active.setAttribute('aria-current','location')
}
addEventListener('scroll',highlight,{passive:true})
highlight()
const duplicate=$('.skills').cloneNode(true)
duplicate.setAttribute('aria-hidden','true')
$('.ticker').append(duplicate)

const projects=[
 ['Looking back at fall 2026','I designed this HTML email newsletter to bring a semester of UMD computer science news together, from the first day of classes to student projects and industry events.'],
 ['In pictures – The SMART Lab','My photo story follows researchers exploring how to make electronic devices easier to take apart and reuse.'],
 ['Welcome Back Social','I photographed students meeting classmates and reconnecting with friends at the start of the fall semester.'],
 ['Taking the Work Out of Job Hunting','I profiled Andrew Allen, a UMD computer science student building Pinloop through the Mokhtarzada Hatchery. His idea began with a familiar frustration — filling out the same information on job applications.']
]
const popup=$('#project')
popup.onclick=e=>{if(e.target===popup||e.target.closest('button')) popup.close()}
document.querySelectorAll('.canvas .card').forEach((card,i)=>{
  card.addEventListener('click',e=>{
    if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey)return
    e.preventDefault()
    const art=card.cloneNode(true)
    art.removeAttribute('href')
    art.removeAttribute('style')
    $('#preview').replaceChildren(art)
    $('#project h2').textContent=projects[i][0]
    $('#project p').textContent=projects[i][1]
    $('#project > a').href=card.href
    popup.showModal()
  })
})
$('#reset').onclick=()=>document.querySelectorAll('.canvas .card').forEach(card=>card.removeAttribute('style'))

fetch('https://api.open-meteo.com/v1/forecast?latitude=38.99&longitude=-76.94&current=temperature_2m&temperature_unit=fahrenheit')
.then(response=>response.json()).then(data=>{
  const value=data.current.temperature_2m
  if(Number.isFinite(value)) $('#temp').innerHTML=' · <a href="https://open-meteo.com/" title="Weather by Open-Meteo">'+Math.round(value)+'°F</a>'
}).catch(()=>{})

const dot=$('.cursor-dot')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let x=0,y=0,tx=0,ty=0,frame=0
function follow(){
  x+=(tx-x)*.24
  y+=(ty-y)*.24
  dot.style.transform='translate3d('+x+'px,'+y+'px,0)'
  frame=Math.hypot(tx-x,ty-y)>.2?requestAnimationFrame(follow):0
}
addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||motion.matches)return
  tx=e.clientX
  ty=e.clientY
  if(!dot.classList.contains('visible')){
    x=tx
    y=ty
    dot.classList.add('visible')
  }
  if(!frame) follow()
})
function hideDot(){dot.classList.remove('visible')}
document.documentElement.addEventListener('pointerleave',hideDot)
window.addEventListener('blur',hideDot)

const signature=$('.signature')
if(!motion.matches && 'IntersectionObserver' in window){
  let delay=0
  signature.querySelectorAll('path').forEach(path=>{
    const duration=Math.max(.07,path.getTotalLength()/560)
    path.style.setProperty('--duration',duration+'s')
    path.style.setProperty('--delay',delay+'s')
    delay+=duration+.035
  })
  signature.classList.add('waiting')
  const observer=new IntersectionObserver(entries=>{
    if(entries[0].intersectionRatio<.7)return
    observer.disconnect()
    signature.classList.add('signing')
  },{threshold:.7,rootMargin:'0px 0px -78px 0px'})
  observer.observe(signature)
}

const gallery=$('#gallery'), strip=$('#strip'), full=$('#full')
let photos=[], position=0, albumTitle=''
function showPhoto(index){
  position=(index+photos.length)%photos.length
  full.src=photos[position]+'.jpg'
  full.alt=albumTitle+' — photo '+(position+1)
  $('#count').textContent=(position+1)+' / '+photos.length
  strip.querySelector('[aria-current]')?.removeAttribute('aria-current')
  const active=strip.children[position]
  active.setAttribute('aria-current','true')
  strip.scrollLeft=active.offsetLeft-(strip.clientWidth-active.offsetWidth)/2
  const preload=new Image()
  preload.src=photos[(position+1)%photos.length]+'.jpg'
}
document.querySelectorAll('.album').forEach((button,i)=>{
  button.onclick=()=>{
    albumTitle=button.querySelector('strong').textContent
    $('#album-name').textContent=albumTitle
    photos=button.dataset.files.split(',').map(key=>'albums/'+i+'/'+key)
    strip.replaceChildren(...photos.map((path,n)=>{
      const thumb=document.createElement('button')
      const img=new Image()
      img.loading='lazy'
      img.src=path+'-sm.jpg'
      img.alt='View photo '+(n+1)
      thumb.append(img)
      thumb.onclick=()=>showPhoto(n)
      return thumb
    }))
    gallery.showModal()
    showPhoto(0)
  }
})
$('#dismiss').onclick=()=>gallery.close()
gallery.onclick=e=>{if(e.target!==gallery)return; const r=gallery.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)gallery.close()}
$('#back').onclick=()=>showPhoto(position-1)
$('#forward').onclick=()=>showPhoto(position+1)
gallery.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault()
    showPhoto(position+(e.key==='ArrowRight'?1:-1))
  }
}
let start
full.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
full.ontouchend=e=>{
  if(!start || e.touches.length)return
  const end=e.changedTouches[0],dx=end.clientX-start.clientX
  if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)) showPhoto(position-Math.sign(dx))
  start=null
}
