import { Box, ArrowUpRight } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import useJourneyAnimation from '../hooks/useJourneyAnimation'
import {sigiriya,destinations} from '../data/destinations'
import {coast} from './coast'
import './Atlas.css'

// Pin only on large screens with a fine pointer and motion enabled. Other layouts use ordinary anchors.
const desktop=matchMedia('(min-width:1024px) and (min-height:560px) and (orientation:landscape) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
const stops=[sigiriya,...destinations]
// Keep longitude and latitude pairs in stop order. Match coast.js by reversing latitude for the downward SVG y-axis.
const points=[[80.76,7.957],[81.046,6.867],[80.46,5.949],[81.51,6.38]]
  .map(([lon,lat])=>[(lon-79.4)*50,(9.95-lat)*50])
const title=i=>i===0?'Sigiriya':stops[i].name.replace(/\.$/,'')
const link=i=>'#'+(stops[i]?.id??'intro')
const number=i=>'0'+(i+1)

// Pinned scenes share a route drawn by GSAP. Stacked scenes each show their own completed segments.
function Route({index, animated = false}){
 return <div className="atlas-ui">
  <aside className="atlas-map" aria-hidden="true">
   <svg viewBox="0 0 128 206" fill="none" stroke="currentColor">
    <path d={coast} strokeWidth="1.1" strokeLinejoin="round"/>
    {points.slice(1).map((end,i)=>{
      const d='M'+points[i]+' L'+end
      return <g key={i}><path d={d} strokeDasharray="2 3"/>
        <path className="atlas-leg" d={d} pathLength="1" strokeDasharray="1" strokeDashoffset={animated || i >= index ? 1 : 0}/></g>
    })}
    {points.map(([x,y],i)=><g key={i}>
      {i===index&&<circle className="atlas-pulse" cx={x} cy={y} r="10"/>}
      <circle cx={x} cy={y} r={i===index?4:2.6} fill={i===index?'var(--signal)':'#0a2224'} stroke="white"/>
    </g>)}
   </svg>
   <small>{number(index)} / 04</small>{title(index)}
  </aside>
  {index===0&&<a className="sigiriya-tour" href={import.meta.env.BASE_URL+'sigiriya.html'}
    target="_blank" rel="noopener noreferrer" aria-label="Interactive 3D tour of Sigiriya (opens in a new tab)">
    <Box size={17} aria-hidden="true"/> Interactive 3D Tour <ArrowUpRight size={16} aria-hidden="true"/>
    <span>Live 3D</span>
  </a>}
  <nav className="atlas-bar indicators" aria-label="Island journey">
   <div className="atlas-stops">
    {stops.map((s,i)=><a className="explore" href={link(i)} aria-current={index===i?'step':undefined} key={s.id}>{title(i)}</a>)}
   </div>
   <div className="atlas-arrows">
    <a className="explore" href={link(index?index-1:3)} aria-label={index?'Previous destination':'Go to Yala'}>←</a>
    <a className="explore" href={link(index+1)} aria-label={index===3?'Explore the island':'Next destination'}>{index===3?'↓':'→'}</a>
   </div>
  </nav>
 </div>
}

export default function IslandJourney(){
 const ref=useRef(null)
 const [enhanced,setEnhanced]=useState(desktop.matches)
 const [active,setActive]=useState(0)
 useLayoutEffect(()=>{
  const change=()=>setEnhanced(desktop.matches)
  desktop.addEventListener('change',change)
  return ()=>desktop.removeEventListener('change',change)
 },[])
 useJourneyAnimation(ref,enhanced,setActive)
 return <div className="island atlas" ref={ref} data-chapter={active}>
  {stops.map((s,i)=>{
   const src=import.meta.env.BASE_URL+'images/'+s.image
   return <section key={s.id} id={s.id} className="hero relative isolate grid" aria-labelledby={s.id+'-title'}>
    <div className="scenery absolute inset-0 -z-10 overflow-hidden">
     {i===0?<div className="landscape atlas-plane">
      <img src={src} alt="Sigiriya’s summit ruins above the forest" fetchPriority="high"/>
      <div className="atlas-title">
       <p className="greeting-inner"><span lang="si">ආයුබෝවන්</span> / AYUBOWAN</p>
       <h1 id="sigiriya-title"><span>Sri Lanka</span></h1>
      </div>
      <img className="atlas-summit" src={src} alt=""/>
     </div>:<img className="landscape size-full object-cover" src={src} alt={s.alt} loading={enhanced?'eager':'lazy'}
      style={{'--desktop-position':s.desktop,'--mobile-position':s.mobile}}/>}
    </div>
    <div className="hero-copy">
     {i!==0&&<p className="greeting">{s.category}</p>}
     {i!==0&&<h2 id={s.id+'-title'}>{s.name}</h2>}
     <p className="tagline italic"><span className="block">{s.tagline}</span></p>
    </div>
    {!enhanced&&<Route index={i}/>}
   </section>
  })}
  {enhanced&&<Route index={active} animated/>}
 </div>
}
