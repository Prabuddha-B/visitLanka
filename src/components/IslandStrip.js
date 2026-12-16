const photos = [
 ['fisherman.webp','Stilt fishing','A fisherman balances above the waves'],
 ['mask.jpg','Carved in colour','A scarlet mask with flame-shaped details'],
 ['hikka.webp','Last wave','A surfer walks the shore at sunset'],
 ['lotustower.webp','Colombo','Railway tracks converge beneath Lotus Tower'],
 ['dancer.webp','In performance','A masked dancer in a red costume'],
 ['rocks.webp','Hill country','Low sunlight on a cliff above the valley'],
 ['polonnaruwa.jpg','Polonnaruwa','An adult and child approach ancient stone steps'],
 ['muslim.webp','Red Mosque','Red and white patterned domes rise against blue sky'],
 ['pasikuda.webp','At sundown','A cyclist silhouetted in shallow water'],
 ['elepahant.webp','Procession','An ornate elephant painted against a red background'],
 ['premadasa.jpg','Under the lights','Spectators watch an evening cricket match'],
 ['ambuluwawa.webp','Ambuluwawa','A spiral staircase climbs above forested hills'],
 ['colombo.webp','By the lake','Seated Buddha statues with a city skyline beyond'],
 ['buddha.jpg','Carved in stone','A standing Buddha carved into a rock face'],
 ['baticola.jpg','Fort walls','A moat framed by stone battlements'],
 ['ruwanwalisaya.webp','Ruwanwelisaya','A white stupa illuminated above rows of lamps']
]
export function mountStrip(root,base){
 const frames=photos.map(([file,title,alt],i)=>`<figure><img loading="lazy" src="${base}images/island/${file}" alt="${alt}"><figcaption><small>${String(i+1).padStart(2,'0')}</small>${title}</figcaption></figure>`).join('')
 root.innerHTML=`<div class="vl-head"><div><span>Island journal &nbsp; / &nbsp; 16 frames</span><h2>Sri Lanka <em>in motion.</em></h2></div><button type="button"></button></div>
 <div class="vl-window" tabindex="0" role="region" aria-label="Island photographs. Use left and right arrows to browse."><div class="vl-track"><div aria-hidden="true">${frames}</div><div>${frames}</div><div aria-hidden="true">${frames}</div></div></div>`
 const view=root.querySelector('.vl-window'),button=root.querySelector('button')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let paused=motion.matches,hover=false,active=false,last=0,id=0,x=0
 // Start on the accessible middle copy so touch users can swipe either way.
 const strip=view.querySelector('.vl-track')
 const group=strip.children[1]
 let width=group.getBoundingClientRect().width
 view.scrollLeft=width
 function resize(){
  const next=group.getBoundingClientRect().width
  if(!next || next===width)return
  x=width ? view.scrollLeft*next/width : next
  width=next
  view.scrollLeft=x
 }
 const sizes=new ResizeObserver(resize)
 sizes.observe(group)
 function wrap(position){
  if(position>=width*1.5)return position-width
  if(position<width*.5)return position+width
  return position
 }
 view.onscroll=()=>{
  if(!id && width){
   const position=view.scrollLeft
   if(wrap(position)!==position)view.scrollLeft=wrap(position)
  }
 }
 function tick(t){
  x+=(Math.min(50,t-last)*.031)
  last=t
  if(width)view.scrollLeft=x=wrap(x)
  id=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(id)
  id=0
  button.textContent=paused?'▶  Play':'Ⅱ  Pause'
  if(active&&!paused&&!hover&&document.activeElement!==view){
   x=view.scrollLeft
   last=performance.now()
   id=requestAnimationFrame(tick)
  }
 }
 button.onclick=()=>{paused=!paused;sync()}
 view.onpointerenter=e=>{hover=e.pointerType==='mouse';sync()}
 view.onpointerleave=()=>{hover=false;sync()}
 view.onfocus=sync; view.onblur=()=>queueMicrotask(sync)
 view.onpointerdown=()=>{paused=true;sync()}
 view.onkeydown=e=>{
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return
  e.preventDefault()
  view.scrollLeft=wrap(view.scrollLeft+(e.key==='ArrowRight'?1:-1)*view.clientWidth*.65)
 }
 const reset=()=>{paused=motion.matches;sync()}
 motion.addEventListener('change',reset)
 const observer=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;sync()})
 observer.observe(root)
 sync()
 return ()=>{observer.disconnect();sizes.disconnect();active=false;cancelAnimationFrame(id);motion.removeEventListener('change',reset);root.replaceChildren()}
}
