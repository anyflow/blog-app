const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),nunjucks=require('nunjucks');
const env=new nunjucks.Environment(new nunjucks.FileSystemLoader(path.resolve('src/_includes')),{autoescape:false});
env.addFilter('absoluteUrl',url=>new URL(url,'https://www.anyflow.net').href);
env.addFilter('versionedAsset',url=>url);
env.addFilter('tagColor',()=> '#eee');
env.addFilter('tagStyle',()=> '');
env.addFilter('dateLabel',date=>new Date(date).toISOString().slice(0,10).replaceAll('-','/'));
const render=properties=>env.render('base.njk',{site:{title:'Blog',description:'Description'},home:{title:'Home'},post:{title:'Post',url:'/post',category:'Test',displayDate:'2025/01/01',tags:[],...properties}});
test('compact post metadata omits empty properties',()=>{
 for(const updated of [undefined,null,'']){
  const html=render({updated});
  assert.match(html,/<time [^>]*>2025\.01\.01<\/time>/);
  assert.doesNotMatch(html,/class="card-tags"|수정 <time>|>None</);
 }
});
test('the article footer contains the update date and searchable tags',()=>{
 const html=render({updated:new Date('2026-10-18T00:00:00Z'),tags:['Kubernetes']});
 assert.match(html,/<footer class="post-footer">[\s\S]*data-search-tag="Kubernetes"[\s\S]*수정 <time>2026\.10\.18<\/time>[\s\S]*<\/footer>/);
});
