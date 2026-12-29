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
test('searchable tags appear once below the category and publication date, before the title',()=>{
 const html=render({updated:new Date('2026-10-18T00:00:00Z'),tags:['Kubernetes','Service-Mesh']});
 const byline=html.indexOf('class="post-byline"'),tags=html.indexOf('class="card-tags"'),title=html.indexOf('<h1 class="page-title">');
 assert.ok(byline>=0&&byline<tags&&tags<title);
 assert.match(html.slice(byline,tags),/>Test<\/span>[\s\S]*2025\.01\.01<\/time>/);
 for(const tag of ['Kubernetes','Service-Mesh']){
  const marker='data-search-tag="'+tag+'"';
  assert.ok(html.slice(tags,title).includes(marker));
  assert.equal(html.split(marker).length,2);
 }
 assert.match(html,/<footer class="post-footer">[\s\S]*수정 <time>2026\.10\.18<\/time>[\s\S]*<\/footer>/);
});
