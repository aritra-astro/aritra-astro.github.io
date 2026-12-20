(() => {
 'use strict'
 const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s))
 const menu=$('.menuBtn'), nav=$('#nav'), home=$('#home')
 const controls=$$('#nav a')
 function toggleMenu(open){
   document.body.classList.toggle('expanded',open)
   menu.setAttribute('aria-expanded',String(open))
   menu.setAttribute('aria-label',open?'Close menu':'Open menu')
 }
 menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true')
 nav.addEventListener('click',()=>toggleMenu(false))
 document.addEventListener('click',event=>{if(!event.target.closest('.menuBtn,nav'))toggleMenu(false)})
 document.addEventListener('keydown',event=>{
   if(event.key==='Escape' && document.body.classList.contains('expanded')){toggleMenu(false);menu.focus()}
 })
 document.addEventListener('focusin',event=>{if(!event.target.closest('header'))toggleMenu(false)})
 $('#year').textContent=new Date().getFullYear()
 const openDialog=(modal)=>{if(!modal.open){modal.showModal();modal.scrollTop=0}}
 $$('dialog').forEach(d=>{
   d.querySelector('[data-dismiss]').onclick=()=>d.close()
   d.addEventListener('click',ev=>{
     if(ev.target===d){
       const r=d.getBoundingClientRect()
       if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)d.close()
     }
   })
 })
 $('#showCredits').onclick=()=>openDialog($('#credits'))
 const z=$('#z')
 if(z){
   const tune=()=>{
     $('#zValue').textContent='z = '+z.value
     $('#freq').textContent=(1420.4/(1+Number(z.value))).toFixed(2)+' MHz'
   }
   z.addEventListener('input',tune);tune()
 }
 if(!home)return
 const sections=$$('main section[id]'), moon=$('.moonStage')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const stars=$('.glints')
 for(let i=0;i<38;i++){
   const s=document.createElement('i')
   const w=(i%3===0?2:1.4)+'px'
   s.style.cssText='width:'+w+';height:'+w+';top:'+((i*31.43)%63+1)+'%;left:'+((i*11.778)%98+1)+'%;--t:-'+(i*.869%9)+'s'
   stars.append(s)
 }
 let queued=false,active=''
 function draw(){
   queued=false
   const y=window.scrollY,vh=window.innerHeight
   document.body.classList.toggle('scrolled',y>27)
   let here='home'
   for(const s of sections){if(s.getBoundingClientRect().top<=vh*.36)here=s.id}
   if(window.innerHeight+y>=document.documentElement.scrollHeight-3)here='contact'
   if(active!==here){
     active=here
     for (const a of controls){
       if(a.hash==='#'+here) a.setAttribute('aria-current','location')
       else a.removeAttribute('aria-current')
     }
   }
   if(!motion.matches){
     if(y<=home.offsetHeight+10){
       home.style.setProperty('--shift',(y*(innerWidth>760?.17:.08)).toFixed(1)+'px')
       home.style.setProperty('--gleam',(y*.24).toFixed(1)+'px')
     }
     const box=moon.getBoundingClientRect()
     if(box.top<vh && box.bottom>0)moon.style.setProperty('--float',((vh-box.height-2*box.top)*.025).toFixed(1)+'px')
   }
 }
 function requestDraw(){if(!queued){queued=true;requestAnimationFrame(draw)}}
 window.addEventListener('scroll',requestDraw,{passive:true})
 window.addEventListener('resize',requestDraw)
 window.addEventListener('pageshow',requestDraw)
 draw()
 const clock=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 const setTime=()=>{$('.local').textContent=clock.format(new Date())+' IST'}
 setTime(); setInterval(setTime,15000)
 $('.guideBtn').onclick=()=>openDialog($('#skyGuide'))
 const all=$$('.photoGrid figure'), filters=$$('.filters button'), viewer=$('.viewer')
 let currentIndex=0
 const visible=()=>all.filter(fig=>!fig.hidden)
 for(const btn of filters)btn.onclick=()=>{
   for(const b of filters)b.setAttribute('aria-pressed',String(btn===b))
   for(const f of all)f.hidden=!!btn.dataset.filter&&btn.dataset.filter!==f.dataset.album
   requestDraw()
 }
 function showSlide(i){
   const group=visible()
   if(!group.length)return
   currentIndex=(i+group.length)%group.length
   const f=group[currentIndex], img=$('.viewerArt img')
   img.src=f.querySelector('a').href
   img.alt=f.querySelector('img').alt
   $('.viewerText').replaceChildren(f.querySelector('template').content.cloneNode(true))
   for(const b of $$('.viewerArt button'))b.hidden=group.length<2
   openDialog(viewer)
 }
 for(const f of all)f.querySelector('.frame').onclick=(event)=>{
   if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey)return
   event.preventDefault();showSlide(visible().indexOf(f))
 }
 $('.prevBtn').onclick=()=>showSlide(currentIndex-1)
 $('.nextBtn').onclick=()=>showSlide(currentIndex+1)
 viewer.addEventListener('keydown',event=>{
   if(event.key==='ArrowLeft')showSlide(currentIndex-1)
   if(event.key==='ArrowRight')showSlide(currentIndex+1)
 })
 let start=null
 viewer.addEventListener('touchstart',event=>{start=event.touches[0].clientX},{passive:true})
 viewer.addEventListener('touchend',event=>{
   if(start===null)return
   const delta=event.changedTouches[0].clientX-start
   if(Math.abs(delta)>60)showSlide(currentIndex+(delta<0?1:-1))
   start=null
 },{passive:true})
 for(const btn of $$('[data-copy]'))btn.onclick=async()=>{
   const info=$('.copyStatus')
   try{
     await navigator.clipboard.writeText(btn.dataset.copy)
     btn.classList.add('copied');info.textContent='Email address copied'
   }catch{
     const range=document.createRange()
     range.selectNodeContents(btn.parentNode.querySelector('a'))
     const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range)
     info.textContent='Address selected. Use Copy to save it.'
   }
   setTimeout(()=>{btn.classList.remove('copied');info.textContent=''},2800)
 }
})()
