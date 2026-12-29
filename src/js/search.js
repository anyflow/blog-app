(()=>{
 const trigger=document.querySelector('.search-button');
 const panel=document.getElementById('search-panel');
 const input=panel.querySelector('.search-input'),filter=panel.querySelector('.search-filter');
 const output=panel.querySelector('.search-output'),status=panel.querySelector('#search-status');
 const list=panel.querySelector('.search-results'),more=panel.querySelector('.search-more');
 const message=panel.querySelector('.search-message');
 let enginePromise,tag=null,results=[],request=0,timer,origin;

 function engine(){
  return enginePromise||(enginePromise=import('/pagefind/pagefind.js').catch(error=>{enginePromise=null;throw error;}));
 }
 function row(item){
  const li=document.createElement('li'),link=document.createElement('a');
  const date=document.createElement('time'),title=document.createElement('span');
  link.className='category-row';
  link.href=item.url;
  date.dateTime=item.meta.date;
  date.textContent=item.meta.date.replaceAll('-','.');
  title.className='row-title';
  if(item.meta.iconImage){
   const img=document.createElement('img');
   img.className='visual-icon';
   img.src=item.meta.iconImage;
   img.alt='';
   title.append(img);
  }else if(item.meta.icon){
   const icon=document.createElement('span');
   icon.className='visual-icon-text';
   icon.setAttribute('aria-hidden','true');
   icon.textContent=item.meta.icon;
   title.append(icon);
  }
  title.append(item.meta.title);
  link.append(date,title);
  li.append(link);
  return li;
 }
 function failed(){
  status.textContent='검색을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.';
  more.hidden=true;
 }
 async function append(version){
  const start=list.children.length,focusMore=document.activeElement===more;
  more.disabled=true;
  try{
   const batch=results.slice(start,start+(start?50:10));
   const items=await Promise.all(batch.map(result=>result.data()));
   if(version!==request)return;
   list.append(...items.map(row));
   more.hidden=list.children.length>=results.length;
   more.querySelector('.quantity').textContent=list.children.length+' / '+results.length;
   if(focusMore)list.children[start]?.querySelector('a').focus({preventScroll:true});
  }catch{if(version===request)failed();}
  finally{if(version===request)more.disabled=false;}
 }
 function cancel(){
  clearTimeout(timer);
  ++request;
  list.setAttribute('aria-busy','false');
 }
 async function search(){
  cancel();
  const version=request;
  let query=input.value.trim(),selected=tag;
  if(!tag&&query.startsWith('#')){
   selected=query.slice(1).trim();
   query='';
  }
  list.replaceChildren();
  more.hidden=message.hidden=true;
  output.hidden=!query&&!selected;
  if(output.hidden)return;
  status.textContent='검색 중…';
  list.setAttribute('aria-busy','true');
  try{
   const pagefind=await engine();
   if(version!==request)return;
   const filters=selected?{tag:selected.toLowerCase().replace(/[-\s]+/g,' ').trim()}:{};
   const found=await pagefind.search(query||null,{filters,sort:{date:'desc'}});
   if(version!==request)return;
   results=found.results;
   status.textContent=results.length+'편';
   if(!results.length){
    message.textContent='일치하는 글이 없습니다.';
    message.hidden=false;
    return;
   }
   await append(version);
  }catch{if(version===request)failed();}
  finally{if(version===request)list.setAttribute('aria-busy','false');}
 }
 function setTag(value){
  tag=value;
  filter.hidden=!tag;
  const label=tag?'#'+tag.replace(/-/g,' '):'';
  filter.textContent=label?label+' ×':'';
  filter.setAttribute('aria-label',label+' 태그 필터 해제');
  input.placeholder=tag?'태그 안에서 찾기':'제목, 태그, 관심사로 찾기';
 }
 function open(button){
  origin={button,top:window.scrollY};
  trigger.setAttribute('aria-expanded','true');
  panel.hidden=false;
  input.value='';
  setTag(button.dataset.searchTag);
  input.focus({preventScroll:true});
  if(tag)panel.scrollIntoView({block:'start'});
  search();
 }
 function close(){
  cancel();
  panel.hidden=output.hidden=true;
  trigger.setAttribute('aria-expanded','false');
  origin.button.focus({preventScroll:true});
  if(origin.button!==trigger)window.scrollTo(0,origin.top);
  input.value='';
  setTag(null);
  list.replaceChildren();
 }
 trigger.addEventListener('click',()=>panel.hidden?open(trigger):close());
 document.addEventListener('click',event=>{
  const button=event.target.closest('[data-search-tag]');
  if(button)open(button);
 });
 panel.querySelector('.search-close').addEventListener('click',close);
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!event.isComposing&&!panel.hidden&&!document.querySelector('dialog[open],:popover-open')){
   event.preventDefault();
   close();
  }
 });
 input.addEventListener('input',event=>{
  cancel();
  if(!event.isComposing)timer=setTimeout(search,180);
 });
 input.addEventListener('compositionstart',cancel);
 input.addEventListener('compositionend',()=>{cancel();timer=setTimeout(search,180);});
 input.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.isComposing)search();});
 filter.addEventListener('click',()=>{setTag(null);input.focus();search();});
 more.addEventListener('click',()=>append(request));
})();
