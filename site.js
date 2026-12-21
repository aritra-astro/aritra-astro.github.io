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
 const openDialog=(modal)=>{
   if(modal.open)return
   if(typeof modal.showModal==='function')modal.showModal()
   else {
     modal.setAttribute('open','')
     modal.classList.add('plainDialog')
     modal.querySelector('[data-dismiss]').focus()
   }
   modal.scrollTop=0
 }
 $$('dialog').forEach(d=>{
   const dismiss=()=>typeof d.close==='function'?d.close():d.removeAttribute('open')
   d.querySelector('[data-dismiss]').onclick=dismiss
   d.addEventListener('click',ev=>{
     if(ev.target===d){
       const r=d.getBoundingClientRect()
       if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dismiss()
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
 const sections=$$('main section[id]')
 const sky=$('.sky img')
 const calm=window.matchMedia('(prefers-reduced-motion: reduce)')
 let queued=false,active='',offset=0
 function followSky(y){
   // The page scrolls normally. The photograph moves a little more slowly.
   const shift=(calm.matches||document.body.classList.contains('still'))?0:Math.min(32,Math.round(Math.max(0,y)*0.065))
   if(shift===offset)return
   offset=shift
   sky.style.transform=shift?'translateY('+shift+'px)':''
 }
 function draw(){
   queued=false
   const y=window.scrollY,vh=window.innerHeight
   followSky(y)
   document.body.classList.toggle('scrolled',y>8)
   let here='home'
   for(const s of sections){if(s.getBoundingClientRect().top<=Math.min(175,vh*.27))here=s.id}
   if(window.innerHeight+y>=document.documentElement.scrollHeight-3)here='contact'
   if(active!==here){
     active=here
     for (const a of controls){
       if(a.hash==='#'+here) a.setAttribute('aria-current','location')
       else a.removeAttribute('aria-current')
     }
   }
 }
 function requestDraw(){if(!queued){queued=true;requestAnimationFrame(draw)}}
 if(calm.addEventListener)calm.addEventListener('change',requestDraw)
 window.addEventListener('scroll',requestDraw,{passive:true})
 window.addEventListener('resize',requestDraw)
 window.addEventListener('pageshow',requestDraw)
 draw()

 $('.guideBtn').onclick=()=>openDialog($('#skyGuide'))
 const all=$$('.photoGrid figure'), viewer=$('.viewer')
 const grid=$('.photoGrid'), shelf=$('#albumShelf'), albumList=$('#albumList'), albumBar=$('#albumBar')
 const albumTitle=$('#currentAlbum')
 const albums=new Map()
 for(const figure of all){
   const album=figure.dataset.album
   if(!albums.has(album)) albums.set(album,[])
   albums.get(album).push(figure)
 }
 let currentIndex=0,lastAlbum=null
 const visible=()=>all.filter(f=>!f.hidden)
 function showAlbum(name,btn) {
   lastAlbum=btn
   for(const fig of all) fig.hidden=fig.dataset.album!==name
   albumTitle.textContent=name
   albumList.hidden=true
   albumBar.hidden=false
   grid.hidden=false
   albumTitle.focus({preventScroll:true})
   if(shelf.getBoundingClientRect().top<78) shelf.scrollIntoView({block:'start'})
   requestDraw()
 }
 $('#backAlbums').onclick=()=>{
   albumBar.hidden=true
   grid.hidden=true
   albumList.hidden=false
   lastAlbum?.focus({preventScroll:true})
   if(shelf.getBoundingClientRect().top<78) shelf.scrollIntoView({block:'start'})
   requestDraw()
 }
 for(const [name, group] of albums) {
   const btn=document.createElement('button')
   btn.type='button'
   btn.className='cover'
   const img=group[0].querySelector('.frame img').cloneNode()
   img.alt=''
   const label=document.createElement('span'), count=document.createElement('span')
   label.textContent=name
   count.textContent=group.length+(group.length===1?' photo':' photos')
   count.className='count'
   btn.append(img,label,count)
   btn.setAttribute('aria-label','Open album '+name+', '+count.textContent)
   btn.onclick=()=>showAlbum(name,btn)
   albumList.append(btn)
 }
 if(albums.size){
   grid.hidden=true
   shelf.hidden=false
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
   if(typeof viewer.showModal!=='function'||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey)return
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
