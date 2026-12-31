// Shared elevation keeps the opening door, threshold and floor aligned.
const destinations = [
 {name:'Hitomi’s cottage',label:'Hitomi’s',short:'Hitomi’s',accent:'#ff9498',x:21,y:76,roof:'#ff9498',wall:'#fff8df',door:'#88d7b1'},
 {name:'Village shop',label:'Shop',short:'Shop',accent:'#73d6bc',x:75,y:84,roof:'#73d6bc',wall:'#fff4cc',door:'#f58968',shop:true},
 {name:'Flipside game',label:'Official Game',short:'Game',accent:'#ffda61',x:86.5,y:40,game:true}
]
function drawing({label,roof,wall,door,shop}){
 const windowAt=x=>`<g transform="translate(${x} 100)">
 <path fill="#fff" d="M0 1L50 0 51 44 0 45Z"/>
 <path class="pane" fill="#c8effe" d="M4 5L46 4 47 40 4 41Z"/>
 <path d="M25 5V40M5 22H46"/>
 <path fill="#df9766" d="M-3 42H54V48H-3Z"/></g>`
 const flowers=x=>`<g transform="translate(${x} 146)" stroke-width="1.7">
 <path fill="#83c957" d="M0 15Q-23 -6 -6 3L0 9V-14L2 9Q18 -9 16 1Z"/>
 <path fill="#ff85ad" d="M-5 -15C-15 -28 0 -28 0 -21C9 -32 16 -18 7 -16C21 -9 8 -1 3 -10C-2 3 -11 -6 -6 -11C-18 -8 -15 -21 -5 -15Z"/>
 <circle cy="-15" r="4" fill="#ffdb54"/><path fill="#e5895d" d="M-13 12H14L10 34H-8Z"/></g>`
 const awning=Array.from({length:10},(_,j)=>`<path transform="translate(${10+22*j} 74)" fill="${j%2?'#fffaf0':'#ff8065'}" d="M0 0H22V18Q11 31 0 18Z"/>`).join('')
 return `<svg aria-hidden="true" viewBox="0 0 240 190" class="front">
 <path fill="${wall}" d="M14 70L224 66 226 181 15 183Z"/>
 <path fill="${roof}" d="M4 78L39 17 198 13 236 75 147 77Z"/>
 <path stroke="#fff" opacity=".45" d="M28 54L45 24 111 22M186 21L196 20 217 55"/>
 <text x="120" y="55" text-anchor="middle" transform="rotate(-2 120 50)">${label}</text>
${windowAt(28)}${windowAt(161)}
 <path fill="#513439" d="M92 182L93 95 147 94 148 181Z"/>
 <g class="door"><path fill="${door}" d="M92 182L93 95 147 94 148 181Z"/><circle fill="#ffdb4c" cx="137" cy="142" r="4"/></g>
 ${shop?awning:flowers(52)+flowers(186)}
 </svg>`
}
document.body.insertAdjacentHTML('beforeend',`
<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true">
 <filter id="paper"><feTurbulence baseFrequency=".31" numOctaves="3" result="grain"/>
 <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="ink"/>
 <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1 0 0 0 0 0.98 0 0 0 0 0.88 3 0 0 0 -1.42" result="wax"/>
 <feComposite in="wax" in2="ink" operator="atop"/></filter>
</svg>
<nav id="places" aria-label="Visit places"></nav>
<dialog id="room"><div class="stage"></div><form method="dialog"><button>← Back to the village</button></form></dialog>`)
const room=$('#room'),stage=$('.stage')
let visit=null
const arrowItems=[]
for(const dest of destinations){
 const house=place('button',dest.game?'building cube':'building',dest.x,dest.y)
 house.ariaLabel='Visit '+dest.name
 house.innerHTML=dest.game?'<img src="flipside-cube.webp" alt=""><span class="cube-label">Official Game</span>':drawing(dest)
 const arrow=document.createElement('button')
 arrow.type='button'
 arrow.className='edge-arrow'
 arrow.style.setProperty('--accent',dest.accent)
 arrow.ariaLabel='Go to '+dest.name
 arrow.setAttribute('aria-hidden','true')
 arrow.tabIndex=-1
 arrow.innerHTML='<span class="arrow-badge"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M3 8H13M9 4L13 8L9 12"/></svg></span><span class="arrow-label">'+dest.short+'</span>'
 $('#places').append(arrow)
 arrowItems.push({dest,house,arrow,svgEl:arrow.querySelector('svg')})
 house.onclick=arrow.onclick=()=>{
  if(visit)return
  drag=null
  moved=false
  document.querySelectorAll('.talk').forEach(t=>t.remove())
  const routes=friends.map(({b},n)=>{
   const start=[parseFloat(b.style.left),parseFloat(b.style.top)]
   const path=[start,[dest.shop?64:30,89+n*3],[dest.x+(dest.shop?-4:4),dest.y+9],[dest.x,dest.y]]
   let distance=0
   return path.slice(1).map(([u,v],j)=>{
    const [a,b]=path[j],from=distance
    distance+=Math.hypot(u-a,(v-b)*9/16)
    return {a,b,u,v,from,end:distance}
   })
  })
  if(dest.game){
   visit={dest,house,routes:[],start:performance.now(),x,y,zoom,inside:true}
   document.body.classList.add('travelling')
   $('main').inert=true
   openGameRoom(dest,house)
   return
  }
  if(dest.shop&&!inventory){inventory=featured().catch(()=>null)}
  visit={dest,house,routes,start:performance.now(),x,y,zoom}
  document.body.classList.add('travelling')
  $('main').inert=true
  if(paused)travel(visit.start)
 }
}
function hideArrow(arrow){
 if(arrow.classList.contains('is-visible'))arrow.classList.remove('is-visible')
 if(arrow.getAttribute('aria-hidden')!=='true')arrow.setAttribute('aria-hidden','true')
 if(arrow.tabIndex!==-1)arrow.tabIndex=-1
}
function updateArrows(){
 if(visit||dialog.open||room.open){
  for(const item of arrowItems)hideArrow(item.arrow)
  return
 }
 const headerRect=$('header').getBoundingClientRect()
 const footerRect=$('footer').getBoundingClientRect()
 const safeTop=Math.max(72,headerRect.bottom+8)
 const safeBottom=Math.min(innerHeight-72,footerRect.top-8)
 const safeLeft=8
 const safeRight=innerWidth-8
 const cx=innerWidth/2,cy=innerHeight/2
 const inset=24
 const visible=[]
 for(const item of arrowItems){
  const r=item.house.getBoundingClientRect()
  const onscreen=r.right>inset&&r.left<innerWidth-inset&&r.bottom>inset&&r.top<innerHeight-inset
  if(onscreen){hideArrow(item.arrow);continue}
  const bx=r.left+r.width/2,by=r.top+r.height/2
  const dx=bx-cx,dy=by-cy
  const ang=Math.atan2(dy,dx)
  const aw=item.arrow.offsetWidth||84,ah=item.arrow.offsetHeight||32
  const minX=safeLeft+aw/2,maxX=Math.max(minX,safeRight-aw/2)
  const minY=safeTop+ah/2,maxY=Math.max(minY,safeBottom-ah/2)
  let t=Infinity
  if(dx>0.001)t=Math.min(t,(maxX-cx)/dx)
  else if(dx<-0.001)t=Math.min(t,(minX-cx)/dx)
  if(dy>0.001)t=Math.min(t,(maxY-cy)/dy)
  else if(dy<-0.001)t=Math.min(t,(minY-cy)/dy)
  if(!isFinite(t)||t<0)t=0
  const px=clamp(cx+dx*t,minX,maxX)
  const py=clamp(cy+dy*t,minY,maxY)
  visible.push({item,px,py,ang,dx,minY,maxY})
 }
 visible.sort((a,b)=>a.py-b.py)
 for(let i=1;i<visible.length;i++){
  const prev=visible[i-1],curr=visible[i]
  if(Math.abs(prev.px-curr.px)<64&&curr.py-prev.py<42){
   const shift=(42-(curr.py-prev.py))/2
   prev.py=clamp(prev.py-shift,prev.minY,prev.maxY)
   curr.py=clamp(curr.py+shift,curr.minY,curr.maxY)
  }
 }
 for(const v of visible){
  const {arrow,svgEl}=v.item
  arrow.style.left=v.px.toFixed(1)+'px'
  arrow.style.top=v.py.toFixed(1)+'px'
  arrow.classList.toggle('is-right',v.dx>=0)
  svgEl.style.transform='rotate('+(v.ang*180/Math.PI).toFixed(1)+'deg)'
  if(!arrow.classList.contains('is-visible'))arrow.classList.add('is-visible')
  if(arrow.getAttribute('aria-hidden')!=='false')arrow.setAttribute('aria-hidden','false')
  if(arrow.tabIndex!==0)arrow.tabIndex=0
 }
}
let lastArrowKey=''
function watchArrows(){
 const key=x+','+y+','+zoom+','+innerWidth+','+innerHeight+','+(visit?1:0)+','+(dialog.open?1:0)+','+(room.open?1:0)
 if(key!==lastArrowKey){lastArrowKey=key;updateArrows()}
 requestAnimationFrame(watchArrows)
}
addEventListener('resize',()=>{lastArrowKey='';updateArrows()})
updateArrows()
watchArrows()
function travel(now){
 const v=visit
 if(v.inside)return
 const elapsed=paused?10000:now-v.start
 const {dest,house,routes}=v
 const lead=dest.shop?1:0
 const duration=Math.max(...routes.map(r=>r.at(-1).end))*53
 const progress=clamp(elapsed/duration,0,1)
 const ease=progress*progress*(3-2*progress)
 const z=v.zoom+(Math.min(2.4,innerWidth/innerHeight*2.8)-v.zoom)*ease
 size(Math.max(1,z))
 let cx=0,cy=0
 friends.forEach(({b,i},n)=>{
  const route=routes[n],length=route.at(-1).end
  const d=length*clamp((elapsed-(lead===n?0:430))/duration,0,1)
  const seg=route.find(s=>s.end>=d)||route.at(-1)
  const f=(d-seg.from)/(seg.end-seg.from||1)
  const u=seg.a+(seg.u-seg.a)*f,p=seg.b+(seg.v-seg.b)*f
  cx+=u/2;cy+=p/2
  b.style.left=u+'%';b.style.top=p+'%'
  const entry=clamp((length-d)/1.5,0,1)
  b.style.top=p-3*(1-clamp((length-d)/4,0,1))+"%"
  b.style.transformOrigin='bottom'
  b.style.scale=String((.39+.61*clamp((length-d)/16,0,1))*entry)
  i.style.backgroundPosition=Math.floor(elapsed/105)%8*100/7+'% '+(seg.u>seg.a?0:100/7)+'%'
 })
 const follow=clamp(elapsed/500,0,1)
 const look=clamp((progress-.5)*2,0,1)
 const targetX=cx+(dest.x-cx)*look,targetY=cy+(dest.y-10-cy)*look
 pan(v.x*(1-follow)+(innerWidth/2-w*targetX/100)*follow,
     v.y*(1-follow)+(innerHeight/2-h*targetY/100)*follow)
 if(elapsed>duration-480)house.classList.add('enter')
 if(elapsed<duration+530)return
 v.inside=true
 stage.innerHTML=drawing(dest)
 furnish(dest)
 room.ariaLabel=dest.name
 friends.forEach(({b},n)=>{
  const copy=b.cloneNode(true)
  copy.style.cssText='left:'+(n?58:41)+'%;top:97%'
  copy.firstChild.style.backgroundPosition='0% '+200/7+'%'
  copy.onclick=()=>{
   stage.querySelectorAll('.talk').forEach(t=>t.remove())
   const bubble=document.createElement('span')
   bubble.className='talk'
   bubble.textContent=(dest.shop?['Look, presents!','Pour toi!']:['Welcome home!','Pancakes?'])[n]
   copy.append(bubble)
   setTimeout(()=>bubble.remove(),2300)
  }
  stage.append(copy)
 })
 room.showModal()
 if(!paused){
  const a=house.getBoundingClientRect(),b=stage.getBoundingClientRect()
  stage.animate([{transform:`translate(${a.x+a.width/2-b.x-b.width/2}px,${a.y+a.height/2-b.y-b.height/2}px) scale(${a.width/b.width})`},{transform:'none'}],{duration:440,easing:'ease-in-out'})
 }
}
function leave(){
 if(!visit)return
 const v=visit
 visit=null
 stage.classList.remove('instant')
 stage.replaceChildren()
 v.house.classList.remove('enter')
 document.body.classList.remove('travelling')
 $('main').inert=false
 friends.forEach(({b})=>b.style.scale='')
 size(v.zoom);pan(v.x,v.y)
}
function returnToMap(){
 if(!visit||visit.closing)return
 if(paused){room.close();return}
 visit.closing=true
 const a=visit.house.getBoundingClientRect(),b=stage.getBoundingClientRect()
 const front=stage.querySelector('.front')
 if(front)front.animate([{transform:'rotateY(-112deg)',opacity:0},{transform:'none',opacity:1}],{duration:300,fill:'forwards'})
 stage.animate([{transform:'none'},{transform:`translate(${a.x+a.width/2-b.x-b.width/2}px,${a.y+a.height/2-b.y-b.height/2}px) scale(${a.width/b.width})`}],{delay:front?300:0,duration:330,fill:'forwards'}).onfinish=()=>{
  room.close()
  stage.getAnimations().forEach(a=>a.cancel())
 }
}
room.oncancel=room.querySelector('form').onsubmit=e=>{e.preventDefault();returnToMap()}
room.onclose=leave
room.onclick=e=>{if(e.target===room)returnToMap()}
addEventListener('keydown',e=>{if(e.key==='Escape'&&visit&&!room.open)leave()})
animate(0)

function openGameRoom(dest,house){
 stage.classList.add('instant')
 stage.replaceChildren()
 furnish(dest)
 room.ariaLabel=dest.name
 friends.forEach(({b},n)=>{
  const copy=b.cloneNode(true)
  copy.style.cssText='left:'+(n?58:41)+'%;top:97%'
  copy.firstChild.style.backgroundPosition='0% '+200/7+'%'
  copy.onclick=()=>{
   stage.querySelectorAll('.talk').forEach(t=>t.remove())
   const bubble=document.createElement('span')
   bubble.className='talk'
   bubble.textContent=['Flip them into frens!','My turn to roll!'][n]
   copy.append(bubble)
   setTimeout(()=>bubble.remove(),2300)
  }
  stage.append(copy)
 })
 room.showModal()
 if(!paused){
  const a=house.getBoundingClientRect(),b=stage.getBoundingClientRect()
  stage.animate([{transform:`translate(${a.x+a.width/2-b.x-b.width/2}px,${a.y+a.height/2-b.y-b.height/2}px) scale(${a.width/b.width})`},{transform:'none'}],{duration:360,easing:'ease-in-out'})
 }
}
