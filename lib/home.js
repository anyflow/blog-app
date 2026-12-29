module.exports=function renderHome(home,md,env,posts,resolveUrl){
 const tokens=md.parse(home.content,env),sections=[];let section;
 if(home.id==='/'&&home.cover&&tokens[0]?.type==='blockquote_open'&&tokens[0].meta?.type==='caption'){
  const end=tokens.findIndex(t=>t.type==='blockquote_close'&&t.level===tokens[0].level);
  if(end>=0)home.coverCaption=md.renderer.render(tokens.splice(0,end+1),md.options,env);
 }
 for(const token of tokens){
  if(!section||token.type==='heading_open'&&token.tag==='h2'&&token.level===0){section={tokens:[]};sections.push(section);}
  section.tokens.push(token);
 }
 function link(tokens,i){
  if(tokens[i]?.type!=='paragraph_open'||tokens[i].level!==0||tokens[i+2]?.type!=='paragraph_close')return;
  const c=tokens[i+1]?.children||[];
  if(c[0]?.type!=='link_open'||c.at(-1)?.type!=='link_close'||c.filter(t=>t.type==='link_open').length!==1||c.some(t=>t.type==='image'))return;
  return c[0].attrGet('href');
 }
 function renderContacts(list){
  list[0].attrJoin('class','profile-links');
  // In a simple list item each pipe-delimited link gets its own icon and label.
  const rows=list.flatMap((token,i)=>{
   if(token.type!=='inline')return [token];
   const [open,paragraph,,endParagraph,close]=list.slice(i-2,i+3);
   if(open?.type!=='list_item_open'||close?.type!=='list_item_close')return [token];
   const parts=[[]];
   for(const child of token.children){
    if(child.type==='text'&&child.level===0&&child.content.trim()==='|')parts.push([]);
    else parts.at(-1).push(child);
   }
   return parts.flatMap((children,index)=>{
    const inline={...token,children};
    return index?[endParagraph,close,open,paragraph,inline]:[inline];
   });
  });
  return md.renderer.render(rows,md.options,env);
 }
 function slot(tokens,i){const token=tokens[i];if(token?.type!=='html_block'||token.level!==0)return;return /^<!--\s*blog:(recent|categories|older)\s*-->$/.exec(token.content.trim())?.[1];}
 const slots=new Set();
 return sections.map(section=>{
  const tokens=section.tokens,parts=[];let buffer=[];
  const kind=tokens.map((_,i)=>slot(tokens,i)).find(Boolean);
  const header=tokens[0]?.type==='heading_open'&&tokens[0].tag==='h2'?tokens[0]:null;
  if(kind&&header){const id=kind==='recent'?'recent':kind==='older'?'older':'by-category';header.attrSet('id',id);env.ids[id]=1;}
  let heading='',description='';
  function flush(){
   if(header&&buffer[0]===header){
    heading=md.renderer.render(buffer.splice(0,3),md.options,env);
    if(kind)description=md.renderer.render(buffer.splice(0),md.options,env);
   }
   if(buffer.length){parts.push({kind:'html',html:md.renderer.render(buffer,md.options,env)});buffer=[];}
  }
  let profile;
  for(let i=0;i<tokens.length;i++){
   const dynamic=slot(tokens,i);
   if(dynamic){if(slots.has(dynamic))throw new Error('Duplicate home list: '+dynamic);slots.add(dynamic);flush();parts.push({kind:dynamic});continue;}
   if(tokens[i].type==='bullet_list_open'&&tokens[i].level===0){
    const end=tokens.findIndex((t,j)=>j>i&&t.type==='bullet_list_close'&&t.level===0),url=link(tokens,end+1);
    const path=url&&resolveUrl(url).split(/[?#]/)[0];
    const target=path&&posts.find(p=>p.url===path);
    if(target){
     profile=target;
     if(header&&!header.attrGet('id')){header.attrSet('id','who-and-why');env.ids['who-and-why']=1;}
     flush();
     parts.push({kind:'html',html:renderContacts(tokens.slice(i,end+1))});
     i=end+3;
     continue;
    }
   }
   buffer.push(tokens[i]);
  }
  flush();return {className:kind==='recent'?'recent':['categories','older'].includes(kind)?'category-section':profile?'profile':'home-markdown',id:header?.attrGet('id')||'',heading,description,profile,parts};
 });
};
