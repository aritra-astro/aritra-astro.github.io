(() => {
 'use strict'
 const select=s=>document.querySelector(s)
 const form=select('#draft')
 const original=JSON.parse(select('#original').textContent)
 const control=k=>form.elements.namedItem(k)
 const fields=Array.from(form.elements)
 const labels={name:'Welcome',about_heading:'About me',alpana:'Appearance',gallery_intro:'Gallery and CV',location:'Contact',seo_title:'Search and social previews'}
 let lastPart='about', lastScroll=0, timer
 function fill(data){
   for(const field of fields){
     const key=field.name
     const val=key==='about'?data.about.join('\n\n'):key in data.emails?data.emails[key]:data[key]
     if(field.type==='checkbox')field.checked=Boolean(val)
     else field.value=val
   }
 }
 function read(){
   const data={...original,emails:{...original.emails}}
   for(const field of fields) {
     const k=field.name
     let v=field.type==='checkbox'?field.checked:field.value.trim()
     if(k==='about')v=v.split(/\n\s*\n/).map(line=>line.replace(/\s*\n\s*/g,' ')).filter(Boolean)
     if(k==='linkedin')v=v.split(/[?#]/)[0]
     if(Object.hasOwnProperty.call(data.emails,k))data.emails[k]=v
     else data[k]=v
   }
   return data
 }
 function valid(){
   for(const field of fields) {
     if(field.required)field.setCustomValidity(field.value.trim()?'':'Please add some text here.')
     if(!field.checkValidity()){
       field.closest('details').open=true
       field.reportValidity()
       field.focus()
       return false
     }
   }
   return true
 }
 // The export format is also readable directly in the GitHub file editor.
 function encode(profile) {
   const lines=[]
   for(const [k,v] of Object.entries(profile)){
     if(labels[k])lines.push((lines.length?'\n':'')+'# '+labels[k])
     if(k==='about')lines.push('about:',...v.map(p=>'  - '+JSON.stringify(p)))
     else if(k==='emails')lines.push('emails:',...Object.entries(v).map(([kind,value])=>'  '+kind+': '+JSON.stringify(value)))
     else lines.push(k+': '+JSON.stringify(v))
   }
   return lines.join('\n')+'\n'
 }
 // Only the small, known profile format is accepted. Never evaluate file content.
 function decode(text){
   const data={about:[],emails:{}}
   const unquote=s=>/^(?:"|true$|false$)/.test(s)?JSON.parse(s):s
   let group=''
   for(const line of text.replace(/^\uFEFF/,'').split(/\r?\n/)){
     if(!line.trim() || line.trim().startsWith('#'))continue
     if(line==='about:'||line==='emails:'){group=line.slice(0,-1);continue}
     if(group==='about'&&line.startsWith('  - ')){data.about.push(unquote(line.slice(4)));continue}
     const email=line.match(/^  (academic|personal): (.+)$/)
     if(group==='emails'&&email){data.emails[email[1]]=unquote(email[2]);continue}
     group=''
     const pair=line.match(/^([a-z_]+): (.+)$/)
     if(!pair||!Object.hasOwnProperty.call(original,pair[1])||['emails','about'].includes(pair[1]))throw Error()
     data[pair[1]]=unquote(pair[2])
   }
   if(!data.about.length||data.about.some(x=>typeof x!=='string')||
      Object.keys(original.emails).some(k=>typeof data.emails[k]!=='string')||
      Object.keys(original).some(k=>typeof data[k]!==typeof original[k]))throw Error()
   return data
 }
 function say(message){
   const status=select('#feedback')
   clearTimeout(timer)
   status.textContent=message
   status.hidden=false
   timer=setTimeout(()=>{status.hidden=true},3200)
 }
 function stamp(data,doc){
   const select=s=>doc.querySelector(s)
   const set=(s,t)=>{select(s).textContent=t}
   doc.body.classList.toggle('bengal',data.alpana)
   doc.body.classList.toggle('still',!data.scroll_sky)
   set('.hello span',data.greeting)
   set('.intro h1',data.name)
   set('.role span:first-child',data.degree)
   set('.role span:last-child',data.institute)
   set('.intro p',data.intro)
   select('.portrait img').alt=data.name
   select('.about h2').firstChild.nodeValue=data.about_heading
   const bio=select('.bio')
   bio.textContent=''
   for(const line of data.about){
     const p=doc.createElement('p')
     p.textContent=line
     bio.appendChild(p)
   }
   set('.sectionTop p',data.gallery_intro)
   set('.cv p',data.cv_intro)
   set('.contact p',data.contact)
   select('.location').lastChild.nodeValue=' '+data.location
   doc.querySelectorAll('.email').forEach(el=>{
     const email=data.emails[el.querySelector('.category').textContent.trim()]
     const a=el.querySelector('a')
     a.href='mailto:'+email
     a.textContent=email
     el.querySelector('button').dataset.copy=email
   })
   const network=select('.network')
   network.href=data.linkedin
   network.setAttribute('aria-label',data.name+' on LinkedIn')
   doc.querySelectorAll('footer .links a').forEach(a=>{a.href=data.github})
   const author=select('footer .wrap > span')
   author.textContent=author.textContent.slice(0,7)+data.name
   doc.title=data.seo_title+' · Draft'
   select('meta[name="description"]').content=data.description
 }
 function jump(top) {
   const root=document.documentElement
   root.style.scrollBehavior='auto'
   window.scrollTo(0,Math.max(0,top))
   root.style.scrollBehavior=''
   window.dispatchEvent(new Event('resize'))
 }
 const frame=select('#look')
 function preview(){
   if(!valid())return
   lastScroll=window.scrollY
   frame.onload=()=>{
     frame.onload=null
     const doc=frame.contentDocument
     if(!doc || !doc.querySelector('.hero')){say('Unable to load the homepage. Check your connection and try again.');return}
     stamp(read(),doc)
     document.body.classList.remove('editing')
     frame.hidden=false
     const element=doc.getElementById(lastPart)
     doc.documentElement.style.scrollBehavior='auto'
     frame.contentWindow.scrollTo(0,element.getBoundingClientRect().top+frame.contentWindow.scrollY-doc.querySelector('.top').offsetHeight)
     doc.documentElement.style.scrollBehavior=''
     select('#edit').focus({preventScroll:true})
   }
   frame.src='../'
 }
 function save(){
   if(!valid())return
   download('profile.yml',encode(read()))
   say('Next, use Upload profile to publish profile.yml on GitHub.')
 }
 function download(file,text) {
   const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=UTF-8'}))
   const a=document.createElement('a')
   a.download=file
   a.href=url
   document.body.appendChild(a)
   a.click()
   a.remove()
   setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 select('#edit').onclick=()=>{
   document.body.classList.add('editing')
   frame.hidden=true
   jump(lastScroll)
   select('#apply').focus({preventScroll:true})
 }
 select('#apply').onclick=preview
 select('#save').onclick=save
 select('#saveAgain').onclick=save
 select('#copyProfile').onclick=async()=>{
   if(!valid())return
   try{
     await navigator.clipboard.writeText(encode(read()))
     say('Profile copied. Paste it into _data/profile.yml.')
   }catch{
     say('Clipboard unavailable. Use Save profile to get the file.')
   }
 }
 select('#uploadProfile').onchange=async event=>{
   const f=event.target.files[0]
   if(!f)return
   const message=select('#importStatus')
   try{
     if(f.size>1024*1024)throw Error()
     const profile=decode(await f.text())
     fill(profile)
     lastPart='about'
     message.textContent='Saved profile opened. Preview your changes when ready.'
   }catch{
     message.textContent='Please choose a profile.yml saved by this editor. Your draft is unchanged.'
   }
   event.target.value=''
 }
 form.oninput=event=>{
   event.target.setCustomValidity('')
   lastPart=event.target.name==='cv_intro'?'cv':event.target.closest('details').dataset.part
 }
 form.addEventListener('click',event=>{
   if(event.target.closest('summary')) lastPart=event.target.closest('details').dataset.part
 })
 form.onsubmit=event=>{event.preventDefault();preview()}
 fill(original)

 // Keep article addresses stable when updating an existing post.
 const articles=new Map()
 const chooser=select('#whichPost')
 const slug=select('#slug')
 const status=select('#postStatus')
 let nextOrder=1
 document.querySelectorAll('#articles > div').forEach(el=>{
   const info=el.dataset
   const key=info.file.replace(/\.md$/,'')
   nextOrder=Math.max(nextOrder,Number(info.order)+1)
   articles.set(key,{...info,body:JSON.parse(el.textContent).join('\n\n')})
   chooser.add(new Option(info.title,key))
 })
 function choose(){
   const note=articles.get(chooser.value)||{}
   select('#headline').value=note.title||''
   select('#subject').value=note.subject||''
   select('#summary').value=note.description||''
   select('#story').value=note.body||''
   select('#source').value=note.link||''
   select('#caption').value=note.caption||''
   slug.value=chooser.value
   slug.readOnly=Boolean(chooser.value)
   select('#postForm').querySelectorAll('input,textarea').forEach(el=>el.setCustomValidity(''))
   status.textContent='Upload the saved .md file and choose Commit changes. Keep its exact name to preserve the post’s address.'
 }
 chooser.onchange=choose
 select('#headline').onchange=()=>{
   if(!slug.value)slug.value=select('#headline').value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,74).replace(/-$/,'')
 }
 select('#postForm').oninput=ev=>ev.target.setCustomValidity('')
 select('#postForm').onsubmit=ev=>{
   ev.preventDefault()
   const existing=articles.get(chooser.value)
   if(!existing && articles.has(slug.value)){
     slug.setCustomValidity('Choose a different link name. A post already uses this one.')
     slug.reportValidity()
     return
   }
   const values={}
   for(const [k,id] of Object.entries({title:'headline',subject:'subject',description:'summary',body:'story'})){
     const field=select('#'+id)
     if(!field.value.trim()){
       field.setCustomValidity('Please add some text here.')
       field.reportValidity()
       return
     }
     values[k]=field.value.trim()
   }
   const paragraphs=values.body.split(/\n\s*\n/).map(p=>p.replace(/\s*\n\s*/g,' '))
   delete values.body
   values.order=existing?Number(existing.order):nextOrder
   if(select('#source').value){
     values.reference=select('#source').value.trim()
     values.reference_title=select('#caption').value.trim()||'Further reading'
   }
   if(existing && existing.calc)values.calculator_after=Math.min(Number(existing.calc),paragraphs.length)
   const lines=['---',...Object.entries(values).map(([key,v])=>key+': '+JSON.stringify(v)),
     'paragraphs:',...paragraphs.map(p=>'  - '+JSON.stringify(p)),'---','']
   const filename=(chooser.value||slug.value)+'.md'
   download(filename,lines.join('\n'))
   status.textContent='Select Upload post, choose '+filename+' and commit your changes on GitHub.'
   say('Post saved as '+filename+'. Use Upload post to publish it.')
 }
 choose()
})()
