const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),nunjucks=require('nunjucks');
test('tags inherit the reading theme and categories are discovered from published notes',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'tag-colors-')),previous=process.env.BLOG_CONTENT_DIR;t.after(()=>{fs.rmSync(root,{recursive:true,force:true});if(previous===undefined)delete process.env.BLOG_CONTENT_DIR;else process.env.BLOG_CONTENT_DIR=previous;});process.env.BLOG_CONTENT_DIR=root;
 fs.writeFileSync(path.join(root,'one.md'),'---\ntitle: One\ncreated: 2026-01-01\ncategory: Test\npublish: true\n---\nBody.');
 const env=new nunjucks.Environment(new nunjucks.FileSystemLoader(path.resolve('src/_includes'))),data={};require('../.eleventy.js')({addFilter:(name,fn)=>{env.addFilter(name,fn);},addGlobalData:(name,value)=>{data[name]=value;},addPassthroughCopy:()=>{}});
 fs.writeFileSync(path.join(root,'new.md'),'---\ntitle: New\ncreated: 2026-01-02\ncategory: 새 분류\npublish: true\ntags: [post]\n---\nBody.');fs.writeFileSync(path.join(root,'draft.md'),'---\ntitle: Draft\ncategory: Draft only\npublish: false\n---\nBody.');const globals={};require('../.eleventy.js')({addFilter:()=>{},addGlobalData:(name,value)=>{globals[name]=value;},addPassthroughCopy:()=>{}});assert.ok(globals.categories.some(c=>c.name==='새 분류'&&c.posts.length===1));assert.ok(!globals.categories.some(c=>c.name==='Draft only'));assert.deepEqual(globals.posts.find(p=>p.url==='/new').tags,['post']);
 assert.deepEqual(data.categories.map(c=>c.name),['Test']);
 const html=env.renderString('{% from "tags.njk" import tag %}{{ tag("k8s",true) }}{{ tag("프로젝트s") }}');
 assert.match(html,/class="tag tag-filter" data-search-tag="k8s"/);
 assert.match(html,/class="tag">프로젝트s/);
 assert.doesNotMatch(html,/style=|--tag-/);
 fs.writeFileSync(path.join(root,'invalid.md'),'---\ntitle: Invalid\ncreated: 2026-01-01\ncategory: [wrong]\npublish: true\n---\nBody.');assert.throws(()=>require('../lib/content').loadContent(root),/category must be nonempty text/);
});
