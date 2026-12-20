import {preview} from 'vite'
import {spawn} from 'node:child_process'
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {setTimeout as wait} from 'node:timers/promises'
const server=await preview({preview:{host:'127.0.0.1',open:false}})
const dest=tmpdir()+'/VisitLanka-navigation'
mkdirSync(dest,{recursive:true})
console.log(dest)
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--remote-debugging-pipe','--no-first-run','--user-data-dir='+mkdtempSync(tmpdir()+'/vl-'),'about:blank'],{windowsHide:true,stdio:['ignore','ignore','ignore','pipe','pipe']})
let buffer='',seq=0,cb={},sessionId
chrome.stdio[4].setEncoding('utf8').on('data',s=>{let parts=(buffer+s).split('\0');buffer=parts.pop();for(let p of parts){let m=JSON.parse(p);if(m.id)cb[m.id](m.result??m.error);if(m.method==='Runtime.exceptionThrown'||m.method==='Runtime.consoleAPICalled'&&m.params.type==='error'||m.method==='Log.entryAdded'&&m.params.entry.level==='error')console.log('ERROR',JSON.stringify(m.params).slice(0,200))}})
function call(method,params={}){return new Promise(r=>{cb[++seq]=r;chrome.stdio[3].write(JSON.stringify({id:seq,method,params,sessionId})+'\0')})}
const timeout=setTimeout(()=>process.exit(2),150000)
try{
const {targetId}=await call('Target.createTarget',{url:'about:blank'})
sessionId=(await call('Target.attachToTarget',{targetId,flatten:true})).sessionId
await call('Runtime.enable');await call('Log.enable')
async function run(code){let r=await call('Runtime.evaluate',{expression:"(()=>{let q=s=>document.querySelector(s),a=s=>[...document.querySelectorAll(s)],b=s=>q(s).getBoundingClientRect();"+code+"})()",returnByValue:true,userGesture:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);return r.result.value}
async function page(path){await call('Page.navigate',{url:server.resolvedUrls.local[0]+path});await wait(1550)}
const size=width=>call('Emulation.setDeviceMetricsOverride',{width,height:width===768?1024:width===320?640:width===1920?1080:width===1366?768:844,deviceScaleFactor:1,mobile:false})
const act=async(code,ms=250)=>{await run(code);await wait(ms)}
const mouse=async (x,y,ms=350)=>{for(let type of ['mouseMoved','mousePressed','mouseReleased'])await call('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});await wait(ms)}
const click=async(s,ms=350)=>{const [x,y,w]=await run("let {x,y,width,height}=b("+JSON.stringify(s)+");return [x+width/2,y+height/2,width]");if(!w)throw Error(s+' hidden');await mouse(x,y,ms)}
const check=async(s)=>{if(!await run('return !!('+s+')'))throw Error(s)}
const press=async (key,code,modifiers=0)=>{await call('Input.dispatchKeyEvent',{type:'keyDown',key,code:key,windowsVirtualKeyCode:code,modifiers,text:key==='Enter'?'\r':''});await call('Input.dispatchKeyEvent',{type:'keyUp',key,code:key,windowsVirtualKeyCode:code,modifiers});await wait(310)}
async function shot(name,scale=1){
let [width,height]=await run('return [innerWidth,innerHeight]')
const {data}=await call('Page.captureScreenshot',{format:'jpeg',quality:92,clip:{x:0,y:await run('return scrollY'),width,height,scale}})
writeFileSync(dest+'/'+name+'.jpg',Buffer.from(data,'base64'))
}
const mobile='.navMenu',active='.navCapsule [aria-current]',search='.navSearch'
await size(1366);await page('index.html')
await call('Runtime.evaluate',{expression:"document.fonts.ready.then(()=>true)",awaitPromise:true})
await wait(1700)
for(const w of [1366,1920,1024,768,390,320]){
await size(w);await wait(800)
for(const theme of ['light','dark']){
await act("if(document.documentElement.dataset.theme!=='"+theme+"')q('.theme-toggle').click();window.scrollTo(0,0)",350)
await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:4,y:400})
await act("document.activeElement.blur()",270)
await shot('home-'+w+theme)
await click(search,520)
console.log(w,theme,await run("return [document.documentElement.scrollWidth-document.documentElement.clientWidth,Math.round(b('.navCapsule').right-b('.navActions').left),Math.round(b('#navSearchPanel').right-innerWidth),document.activeElement.id,a('#destination-options li').length,Math.round(b('.greeting-inner').top-b('.navCapsule').bottom)]"))
if(w>1100)console.log('title gap',await run("return [b('#navSearchPanel').left-b('.atlas-title h1 span').right,b('.atlas-map').top-b('#navSearchPanel').bottom]"))
await shot('search-'+w+theme)
await check("document.activeElement.id==='query'&&q('#navSearchPanel').open")
await press('Escape',27)
await check("!q('#navSearchPanel').open&&document.activeElement===q('.navSearch')")
}
if(w<1140){
await click(mobile)
await check("q('#navDrawer').open&&q('#navDrawer').contains(document.activeElement)")
await shot('menu-'+w)
await press('Escape',27)
await check("document.activeElement===q('.navMenu')")
}
}
console.log('sizes passed')
await click(mobile)
await click('#navDrawer .theme-toggle')
const theme=await run("return document.documentElement.dataset.theme")
await click('#navDrawer nav a:nth-child(2)',900)
await check("a('.recommendation').length===17&&q('.navCapsule [aria-current]').textContent==='Explore'&&b('.results-label').top>b('.vlHeader').bottom")
await click('.filterToggle')
await click('.filterSheet [role=group] button')
await click('.filterSheet .apply')
await check("a('.recommendation').length===4")
await click('.cardTools .round')
await check("q('.vl-saved b').innerText==='1'")
await click('.vl-saved')
await check("q('.savedRow')")
await press('Escape',27)
await click(search)
await size(1366);await wait(750)
await check("!q('dialog[open]')&&document.documentElement.scrollWidth<=innerWidth")
await page('index.html')
await check("document.documentElement.dataset.theme==='"+theme+"'&&q('.vl-saved b')")
await press('k',75,2)
await check("document.activeElement.id==='query'")
await call('Input.insertText',{text:'ell'});await wait(400)
await press('ArrowDown',40)
await check("q('#query').getAttribute('aria-activedescendant')==='suggestion-0'")
await press('Enter',13);await wait(550)
await check("a('.recommendation').length===1&&location.search==='?q=Ella'&&!q('#navSearchPanel').open")
await shot('result')
await click(search);await click('.navQuery button[type=reset]',700)
await check("location.search===''&&!q('#navSearchPanel').open")
await click(search)
await mouse(100,440)
await check("!q('#navSearchPanel').open")
await act('window.scrollTo(0,innerHeight*1.5)',750)
await check("q('.pinned')&&q('#sigiriya').inert")
await click('.navCapsule a:nth-of-type(3)',1400)
await check("q('.navCapsule [aria-current]').textContent==='About'")
await shot('about')
await click('.navCapsule a:nth-of-type(4)',1300)
await check("q('.navCapsule [aria-current]').textContent==='Contact'")
await shot('contact')
await click(search)
await click('#suggestion-0',1450)
await check("location.search==='?q=Ella'&&q('.recommendation')")
await click('.navActions .navPlan',1250)
await check("location.pathname.endsWith('/visitLanka/planner.html')&&q('.plannerNav')")
await page('index.html')
await call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
await wait(350)
await press('k',75,4)
await check("q('#navSearchPanel').open&&!q('#navSearchPanel').getAnimations().length")
await call('Input.insertText',{text:'temples'});await wait(400)
await press('Enter',13)
await check("a('.recommendation').length===4")
await click(search)
await click('.navQuery button[type=reset]')
await click(search)
await click('.vl-saved')
await check("!q('#navSearchPanel').open&&q('.savedRow')")
await press('Escape',27)
console.log('flows passed')
}finally{clearTimeout(timeout);await call('Browser.close');await server.close()}
