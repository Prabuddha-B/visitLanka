import {useEffect,useRef} from 'react'
import {mountStrip} from './IslandStrip.js'
import './IslandJournal.css'

export default function IslandJournal(){
 const root=useRef(null)
 useEffect(()=>mountStrip(root.current,import.meta.env.BASE_URL),[])
 return <section className="vl-journal" aria-label="Island journal" ref={root}/>
}

export function PrabuddhaLinkedIn(){
 return <a className="vl-linkedin" href="https://www.linkedin.com/in/prabuddhabandara/" target="_blank" rel="noopener noreferrer" aria-label="Prabuddha Bandara on LinkedIn (opens in a new tab)"><b aria-hidden="true">in</b> LinkedIn ↗</a>
}
