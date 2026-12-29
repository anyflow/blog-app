const root=document.documentElement;
const theme=document.querySelector(".theme-toggle");
function updateTheme(){
 const dark=root.dataset.theme==="dark";
 theme.setAttribute("aria-checked",String(dark));
 theme.setAttribute("title",dark?"밝은 테마로 전환":"어두운 테마로 전환");
}
updateTheme();theme.addEventListener("click",()=>{root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem("theme",root.dataset.theme)}catch{}updateTheme();drawGraphs();});
const progress=document.querySelector(".reading-progress"),topButton=document.querySelector(".back-to-top");
function onScroll(){
 const max=document.documentElement.scrollHeight-innerHeight;
 progress.style.width=(max>0?scrollY/max*100:0)+"%";
 topButton.hidden=scrollY<innerHeight;
}
addEventListener("scroll",onScroll,{passive:true});
new ResizeObserver(onScroll).observe(document.body);
onScroll();
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries)if(entry.isIntersecting){
  const nav=entry.target.closest('.category-group')?'.category-index':'.toc';
  document.querySelectorAll(nav+' a').forEach(link=>{
   if(link.getAttribute('href')==='#'+entry.target.id)link.setAttribute('aria-current','location');
   else link.removeAttribute('aria-current');
  });
 }
},{rootMargin:"-30px 0px -60% 0px"});
document.querySelectorAll('.post-body :is(h1,h2,h3,h4)[id],.post-content #comments,.category-group').forEach(node=>observer.observe(node));
topButton.addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'}));
document.addEventListener('click',event=>{
 const button=event.target.closest('.chevron');
 if(!button)return;
 const note=document.getElementById(button.getAttribute('aria-controls'));
 note.hidden=!note.hidden;
 button.setAttribute('aria-expanded',String(!note.hidden));
});
document.querySelectorAll('[data-load-more]').forEach(button=>button.addEventListener('click',event=>{
 const group=document.getElementById(button.dataset.loadMore);
 const hidden=Array.from(group.children).filter(item=>item.hidden);
 const next=hidden.slice(0,50);
 next.forEach(item=>item.hidden=false);
 button.querySelector('[data-visible-count]').textContent=group.children.length-hidden.length+next.length;
 button.hidden=next.length===hidden.length;
 if(!event.detail&&next.length){
  const first=next[0];
  (first.matches('a')?first:first.querySelector('.card-link')).focus();
 }
 if(next.some(item=>item.querySelector('.mermaid')))drawGraphs();
}));
function notify(text){const toast=document.querySelector('.toast');toast.textContent=text;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1800);}
document.querySelectorAll('.copy-code').forEach(button=>button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(button.parentElement.querySelector('code').textContent);button.textContent='복사됨';setTimeout(()=>button.textContent='복사',1500);}catch{notify('코드를 선택해 복사해주세요.');}}));
if(window.hljs)hljs.highlightAll();
const graphSources=Array.from(document.querySelectorAll('.mermaid')).map(node=>({node,source:node.textContent}));
const graphScript=document.currentScript;
let graphDraw=Promise.resolve(),graphRenderer;
function drawGraphs(){if(!graphRenderer)return;graphDraw=graphDraw.then(async()=>{const graphs=graphSources.filter(({node})=>!node.closest('[hidden]'));graphRenderer.engine.initialize(blogMermaid.githubDefaults({theme:root.dataset.theme==='dark'?'dark':'default',securityLevel:'strict'}));for(const [index,{node,source}] of graphs.entries()){try{const {svg,bindFunctions}=await graphRenderer.engine.render('blog-graph-'+index,source);node.innerHTML=svg;
if(node.closest('.diagram-preview')){
 const drawing=node.querySelector('svg'),box=drawing.viewBox.baseVal;
 // Keep the original 344px card crop and 60% scale as the thumbnail resizes.
 const units=px=>100*px/344+'cqw';
 drawing.style.width=units(box.width*.6);
 drawing.style.height=units(box.height*.6);
 const frame=node.getBoundingClientRect(),cx=frame.left+frame.width/2,cy=frame.top+frame.height/2;
 const distance=rect=>(rect.left+rect.width/2-cx)**2+(rect.top+rect.height/2-cy)**2;
 const focus=Array.from(drawing.querySelectorAll('g.node'),element=>element.getBoundingClientRect()).filter(rect=>rect.width&&rect.height).reduce((best,rect)=>!best||distance(rect)<distance(best)?rect:best,null);
 if(focus&&frame.width){
  const offset=px=>100*px/frame.width+'cqw';
  drawing.style.transform='translate('+offset(cx-focus.left-focus.width/2)+', '+offset(cy-focus.top-focus.height/2)+')';
 }
}
delete node.dataset.renderError;node.dataset.processed='true';bindFunctions?.(node);}catch{node.removeAttribute('data-processed');node.dataset.renderError='true';node.textContent='다이어그램을 표시하지 못했습니다.';}}});}
if(graphSources.length)(async()=>{try{const response=await fetch(graphScript.dataset.mermaidSrc);if(!response.ok)throw new Error('Mermaid HTTP '+response.status);graphRenderer=blogMermaid.createRenderer(await response.text());drawGraphs();}catch{for(const {node} of graphSources){node.dataset.renderError='true';node.textContent='다이어그램을 불러오지 못했습니다.';}notify('다이어그램을 불러오지 못했습니다. 새로고침해 주세요.');}})();
