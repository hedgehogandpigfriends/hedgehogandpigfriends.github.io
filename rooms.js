const storeURL='https://hedgehogandpigfriends.myshopify.com/'
const external=(url,text)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`
const episodes=(group,...indices)=>indices.map(i=>groups[group][5][i])
const areas=[
 ['Attic','Secret sketchbook',openAttic],
 ['Bedroom','Bedtime',()=>show('Bedtime',episodes(3,0,1))],
 ['Studio','Draw & animate',openStudio],
 ['Living room','Watch TV',()=>show('Living room',groups.flatMap(g=>g[5]))],
 ['Kitchen','Food stories',()=>show('Kitchen',groups[0][5])],
 ['Garden','Adventures',()=>show('Garden',[...episodes(4,1),...episodes(3,2),...groups[5][5]])]
]
const ink=[
 '<path fill="#c4804d" d="M9 34V14Q9 5 18 5H42Q51 5 51 14V34Z"/><path d="M9 17H51M18 6V34M42 6V34"/><path fill="#ffda54" d="M26 14H34V22H26Z"/>',
 '<path fill="#c99969" d="M5 34V9H10V23H49V15H54V34H49V29H10V34Z"/><path fill="white" d="M10 23V14Q24 11 26 23Z"/><path fill="#bdabef" d="M21 23V14Q47 11 49 18V23Z"/><path fill="#ffdf62" d="M35 2Q36 10 44 7Q35 16 32 6Z"/>',
 '<path d="M16 35L30 2 44 35"/><path fill="#fffdf3" d="M12 7H48V28H12Z"/><path fill="#80d5ac" d="M13 27L23 16 32 24 38 19 47 27Z"/><circle cx="37" cy="13" r="3" fill="#ffca53"/>',
 '<path d="M20 35L24 30M39 35L35 30M22 2L30 10 38 2"/><rect x="8" y="9" width="44" height="22" rx="5" fill="#f88e87"/><rect x="12" y="12" width="29" height="16" rx="4" fill="#d1f5fc"/><path fill="#fff" d="M24 15L31 20 24 25Z"/><circle cx="46" cy="19" r="2"/>',
 '<path d="M4 15L16 19M44 19L56 15M22 11Q16 7 22 3M38 11Q32 7 38 3"/><path fill="#8bd5bf" d="M12 17H48L44 32H16Z"/><path fill="#e6fff6" d="M10 17Q30 6 50 17Z"/><circle cx="30" cy="10" r="3" fill="#fe8562"/>',
 '<path fill="#8aca74" d="M30 33V13M30 32Q11 32 11 20Q24 19 30 32Q35 18 49 19Q47 31 30 32Z"/><path fill="#ff95ac" d="M25 7Q30 -4 35 7Q49 7 39 15Q41 25 30 19Q19 26 21 15Q10 7 25 7Z"/><circle cx="30" cy="12" r="4" fill="#ffda51"/>'
]
function furnish(dest){
 const interior=document.createElement('div')
 interior.className='interior '+(dest.shop?'boutique':dest.game?'arcade':'cottage')
 stage.prepend(interior)
 if(dest.shop)displayShop(interior)
 else if(dest.game)displayGame(interior)
 else areas.forEach(([name,tip,action],j)=>{
  const button=document.createElement('button')
  button.className='area area'+j
  button.innerHTML=`<svg viewBox="0 0 60 38" aria-hidden="true">${ink[j]}</svg><span>${name}<small>${tip}</small></span>`
  button.onclick=action
  interior.append(button)
 })
 const exit=document.createElement('button')
 exit.className='exit'
 exit.ariaLabel='Door to the village'
 exit.innerHTML='<span>Exit</span>'
 exit.onclick=returnToMap
 interior.append(exit)
}
function panel(name,html){
 $('#title').textContent=name
 $('#list').innerHTML=html
 dialog.showModal()
 dialog.scrollTop=0
}
function openAttic(){
 panel('The secret sketchbook',`<div class="book"><button aria-label="Previous drawing">‹</button><div></div><button aria-label="Next drawing">›</button></div><center></center>`+external('https://www.youtube.com/watch?v=HigfIauDu7Q','Behind the scenes'))
 let page=0
 function flip(delta){
  page=(page+delta+16)%16
  const actor=friends[Math.floor(page/8)]
  const frame=actor.i.cloneNode()
  frame.style.backgroundPosition=(page%8)*100/7+'% 0%'
  $('.book div').replaceChildren(frame)
  $('#list center').textContent=actor.b.ariaLabel+' • '+(page%8+1)+' / 8'
 }
 $('.book button').onclick=()=>flip(-1)
 $('.book button:last-child').onclick=()=>flip(1)
 flip(0)
}
function openStudio(){
 panel('Art studio','<canvas width="990" height="590" aria-label="Drawing paper"></canvas><div class="paints"></div>'+external('https://decentricity.github.io/hitomigron/','Animate Hitomi & Grön'))
 const pad=$('#list canvas'),ctx=pad.getContext('2d')
 ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=10
 for(const [name,color] of Object.entries({Ink:'#402c40',Pink:'#f36083',Gold:'#ffbd35',Green:'#19ae90',Blue:'#4098ec',Clear:'#fff'})){
  const b=document.createElement('button')
  b.ariaLabel=name;b.style.background=color
  if(name==='Clear')b.textContent=name
  b.onclick=()=>{
   if(name==='Clear')return ctx.clearRect(0,0,pad.width,pad.height)
   ctx.strokeStyle=color
   for(const other of $('.paints').children)other.ariaPressed=String(b===other)
  }
  $('.paints').append(b)
 }
 $('.paints button').onclick()
 function draw(e){
  const rect=pad.getBoundingClientRect()
  const X=(e.clientX-rect.left)*pad.width/rect.width,Y=(e.clientY-rect.top)*pad.height/rect.height
  if(e.type==='pointerdown'){
   pad.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(X+.01,Y)
  }
  if(pad.hasPointerCapture(e.pointerId)){ctx.lineTo(X,Y);ctx.stroke()}
 }
 pad.onpointerdown=pad.onpointermove=draw
}
const localPhotos=new Set([
 "13421984937568113643_2048.jpg",
 "13482912702892241008_2048.jpg",
 "1380421997655868693_1200.jpg",
 "15903358602105765615_2048.jpg",
 "15936530042424140149_2048.jpg",
 "16430279717101264048_2048.jpg",
 "16502684100881773386_2048.jpg",
 "16608925866336588093_2048.jpg",
 "16703396346688872384_2048.jpg",
 "16893001307351804961_2048.jpg",
 "17888182829707485762_2048.jpg",
 "18275236574923641319_1200.jpg",
 "18313438343720614081_2048.jpg",
 "18336400114033937006_2048.jpg",
 "1869896649979450939_2048_gpu.jpg",
 "2435334206458032493_2048.jpg",
 "2548927478163611519_2048.jpg",
 "2734972906275311619_2048.jpg",
 "3464849200037109982_2048.jpg",
 "3496612538253106053_1200.jpg",
 "4290352753375855061_2048_gpu.jpg",
 "6224532866687743718_2048.jpg",
 "6501464796752749452_1200.jpg",
 "6550271288799448128_2048.jpg",
 "6617618793700969286_2048_gpu.jpg",
 "6753701542682700382_2048_gpu.jpg",
 "7712388582463126641_2048.jpg",
 "8156681860728011773_2048.jpg",
 "9396281953138465671_2048_gpu.jpg"
])
let inventory
async function featured(){
 const saved=fetch('catalog.json').then(r=>r.json()).catch(()=>[])
 try{
  const res=await fetch(storeURL+'api/2026-10/graphql.json',{
   method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(4500),
   body:JSON.stringify({query:'{collection(handle:"frontpage"){products(first:100){nodes{title handle featuredImage{url}}}}}'})
  })
  const rows=(await res.json()).data.collection.products.nodes
  const products=rows.map(p=>[p.title.split(' —')[0],p.handle,p.featuredImage?.url])
  const cache=await saved
  for(const item of products){
   const url=item[2]
   if(!url)continue
   const match=cache.find(row=>row[2].split('&width=')[0]===url)
   item[2]=match?match[2]:url+(url.includes('?')?'&':'?')+'width=300'
  }
  return products
 }catch{
  return saved
 }
}
async function displayShop(el){
 el.innerHTML='<div class="shelves">Unpacking…</div><div class="till"><button aria-label="Previous shelf">‹</button>'+external(storeURL,'Shop counter')+'<button aria-label="Next shelf">›</button></div>'
 const shelf=el.querySelector('.shelves')
 let items
 try{items=await (inventory??=featured())}catch{inventory=null}
 if(!items?.length){
  shelf.textContent='Visit the counter for the full collection.'
  el.querySelectorAll('.till button').forEach(b=>b.hidden=true)
  return
 }
 let page=0
 const total=Math.ceil(items.length/6)
 function turn(delta){
  page=(page+delta+total)%total
  shelf.replaceChildren()
  for(const [title,handle,url] of items.slice(page*6,page*6+6)){
   const link=document.createElement('a')
   link.href=storeURL+'products/'+encodeURIComponent(handle)
   link.target='_blank';link.rel='noopener noreferrer';link.title=title;link.ariaLabel=title
   const img=new Image()
   img.alt='';img.onerror=()=>img.remove()
   if(url){
    const file=url.split('/').pop().split('?')[0]
    if(localPhotos.has(file)){
     img.onerror=()=>{img.onerror=()=>img.remove();img.src=url}
     img.src='merch/'+file
    }else img.src=url
   }
   const caption=document.createElement('span')
   caption.textContent=title.replace('Original Art ','').replace('Canvas ','').replace('Ceramic ','').replace('Acrylic ','').replace('Unisex ','').replace(' (11oz)','')
   link.append(img,caption)
   shelf.append(link)
  }
  el.querySelector('.till a').dataset.page=(page+1)+' / '+total
 }
 el.querySelector('.till button').onclick=()=>turn(-1)
 el.querySelector('.till button:last-child').onclick=()=>turn(1)
 turn(0)
}

function displayGame(el){
 el.innerHTML=`<div class="game-room">
  <img src="flipside-cube.webp" alt="Flipside Cubewalker cube" class="game-cube">
  <h3>Flipside</h3>
  <p>Flipside — a Hedgehog and Pig Friends™ game: flip your enemies into frens!</p>
  <div class="game-links">
   <a class="game-primary" href="https://play.google.com/store/apps/details?id=ai.agent1c.flipside" target="_blank" rel="noopener noreferrer">Free on Google Play ↗</a>
   <a class="game-secondary" href="https://game.hedgehogandpigfriends.com/" target="_blank" rel="noopener noreferrer">Play in your browser ↗</a>
  </div>
 </div>`
}
