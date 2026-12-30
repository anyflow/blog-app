(()=>{
 const images=Array.from(document.querySelectorAll('.page-cover>img,.post-body img,.post-body .mermaid')).filter(image=>!image.closest('a,.page-mention-icon,.callout-icon'));
 if(!images.length)return;
 const dialog=document.createElement('dialog'),preview=document.createElement('img');
 const caption=document.createElement('p');
 caption.className='image-viewer-caption';caption.id='image-viewer-caption';caption.hidden=true;
 dialog.className='image-viewer';dialog.setAttribute('aria-label','이미지 확대. 클릭하거나 Esc를 눌러 닫기');
 dialog.append(preview,caption);document.body.append(dialog);
 let trigger,diagram;
 function open(image){
  if(image.matches('.mermaid')){
   const node=image.querySelector('svg');if(!node)return;
   diagram={node,parent:image,minHeight:image.style.minHeight};
   image.style.minHeight=image.getBoundingClientRect().height+'px';
   preview.hidden=true;dialog.append(node);
  }else{preview.hidden=false;preview.src=image.currentSrc||image.src;preview.alt=image.alt;}
  caption.textContent=image.closest('.page-cover')?.querySelector('.cover-caption')?.textContent.trim()||'';
  caption.hidden=!caption.textContent;
  if(!caption.hidden)dialog.setAttribute('aria-describedby',caption.id);
  trigger=image;dialog.showModal();
 }
 for(const image of images){
  image.tabIndex=0;image.setAttribute('role','button');image.setAttribute('aria-haspopup','dialog');image.setAttribute('aria-label',image.matches('.mermaid')?'다이어그램 확대':(image.alt||'이미지')+' 확대');
  image.addEventListener('click',()=>open(image));
  image.addEventListener('blur',()=>image.removeAttribute('data-viewer-return'));
  image.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();open(image);}});
 }
 dialog.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('keydown',event=>{
  if(event.key==='Enter'||event.key===' '){event.preventDefault();dialog.close();}
 });
 dialog.addEventListener('close',()=>{
  if(diagram){diagram.parent.append(diagram.node);diagram.parent.style.minHeight=diagram.minHeight;diagram=null;}
  caption.hidden=true;caption.textContent='';dialog.removeAttribute('aria-describedby');
  preview.removeAttribute('src');preview.hidden=false;
  trigger.setAttribute('data-viewer-return','');
  trigger.focus({preventScroll:true});
 });
})();
