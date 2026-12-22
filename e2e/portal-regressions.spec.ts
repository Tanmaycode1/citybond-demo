import {test,expect,type Page} from '@playwright/test';
import {readFile,mkdir,writeFile,unlink} from 'node:fs/promises';
import path from 'node:path';
import type {SiteContent} from '../src/lib/cms/schema';

const base=process.env.CHECK_BASE || 'http://localhost:3002';
if (!['localhost','127.0.0.1'].includes(new URL(base).hostname)) throw new Error('Use an isolated local CMS store.');
type State={content:SiteContent;draftEtag:string|null;publishedEtag:string|null};
async function api<T>(page:Page,action:string,data?:unknown):Promise<T>{
  const r=await page.request.fetch('/api/studio/'+action,{method:data?'POST':'GET',headers:{origin:base},...(data?{data}:{})});
  expect(r.status(),await r.text()).toBe(200);return r.json();
}
async function save(page:Page){await page.getByRole('button',{name:'Save draft',exact:true}).click();await expect(page.getByRole('status')).toContainText('Draft saved');}
async function publish(page:Page){await page.getByRole('button',{name:'Publish changes',exact:true}).click();await expect(page.getByRole('status')).toContainText('Published.');}
async function group(page:Page,name:string){await page.locator('.portal-sidebar').getByRole('button',{name,exact:true}).click();}
let original:State;
test.beforeEach(async({page,context},info)=>{
  await context.setExtraHTTPHeaders({'x-forwarded-for':'portal-'+info.testId+'-'+Date.now()});
  const password=process.env.QA_PASSWORD || (await readFile('.owner-access.txt','utf8')).match(/Owner password:\s*(\S+)/)![1];
  await page.goto('/studio-7c9e');await page.getByLabel('Owner password').fill(password);await page.getByRole('button',{name:'Enter the studio'}).click();await expect(page.getByRole('button',{name:'Save draft',exact:true})).toBeEnabled();
  original=await api<State>(page,'content');
});
test.afterEach(async({page})=>{
  await page.unrouteAll({behavior:'ignoreErrors'});
  const s=await api<State>(page,'content');const draft=await api<{draftEtag:string}>(page,'save',{content:original.content,draftEtag:s.draftEtag});
  await api(page,'publish',{draftEtag:draft.draftEtag,publishedEtag:s.publishedEtag});
});

for(const action of ['Save draft','Publish changes'])test(`B01: edits made during ${action} remain unsaved and can be published`,async({page},info)=>{
  let release!:()=>void;const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/api/studio/save',async route=>{await gate;await route.continue();});
  const title=page.getByLabel('Title',{exact:true});await title.fill('QA first version');
  const requested=page.waitForRequest(r=>r.url().endsWith('/api/studio/save'));
  await page.getByRole('button',{name:action,exact:true}).click();await requested;
  await title.fill('QA newer version');release();
  await expect(page.getByRole('status')).toContainText(/newer edits.*unsaved/i);
  await expect(page.locator('.portal-header .unsaved')).toHaveText('Unsaved changes');
  await expect(title).toHaveValue('QA newer version');
  expect((await api<State>(page,'content')).publishedEtag).toBe(original.publishedEtag);
  await page.screenshot({path:info.outputPath('newer-edit-preserved.png')});
  await publish(page);await page.getByRole('button',{name:'Reload latest',exact:true}).click();await expect(title).toHaveValue('QA newer version');
  expect((await api<State>(page,'content')).content.originalPages[0].title).toBe('QA newer version');
});

test('B02/B03: a new story saves its first slide, categories and tags and publishes',async({page},info)=>{
  await group(page,'Journal');await page.getByRole('button',{name:'Add article',exact:true}).click();
  await page.getByLabel('Title',{exact:true}).fill('QA newly created web story');await page.getByLabel('Slug',{exact:true}).fill('qa-new-web-story');
  await page.getByRole('tab',{name:'Images & details'}).click();await page.getByLabel('Kind',{exact:true}).selectOption('story');
  for(const kind of ['Categories','Tags']){
    const list=page.locator('.editor-array').filter({has:page.getByRole('heading',{name:new RegExp('^'+kind+' ')})});
    await list.getByRole('button',{name:'+ Add item'}).click();await list.locator('summary').click();await list.getByLabel('Name',{exact:true}).fill('QA '+kind);await list.getByLabel('Slug',{exact:true}).fill('qa-'+kind.toLowerCase());
  }
  await page.getByRole('tab',{name:'Content',exact:true}).click();const slides=page.locator('.editor-array').filter({has:page.getByRole('heading',{name:/^Story Pages/})});
  await slides.getByRole('button',{name:'+ Add item'}).click();await slides.locator('summary').click();await slides.getByRole('textbox',{name:'Article content'}).fill('QA owner-created first slide');await page.getByLabel('Title',{exact:true}).click();
  const upload=page.waitForResponse(r=>r.url().endsWith('/api/studio/upload'));await slides.locator('input[type=file]').first().setInputFiles('public/citybond/wooden-swatch.webp');expect((await upload).status()).toBe(200);
  await save(page);const url='/blog/web-stories/qa-new-web-story/';expect((await page.request.get(url)).status()).toBe(404);expect(await (await page.request.get(url+'?preview=1')).text()).toContain('QA owner-created first slide');
  await page.getByLabel('Status',{exact:true}).selectOption('published');await publish(page);const live=await page.request.get(url);expect(live.status()).toBe(200);expect(await live.text()).toContain('/api/media/');
  const post=(await api<State>(page,'content')).content.blogs.find(p=>p.slug==='qa-new-web-story')!;expect(post.tags[0].slug).toBe('qa-tags');expect(post.categories[0].slug).toBe('qa-categories');
  await page.screenshot({path:info.outputPath('new-story-published.png')});
});

test('B07: new resource has an editable slug, uploads a PDF and can be removed',async({page},info)=>{
  await group(page,'Resources');await page.getByRole('button',{name:'Add item',exact:true}).click();const detail=page.locator('.collection-detail');
  await expect(detail.getByLabel('Source',{exact:true})).toHaveValue('');await detail.getByLabel('Slug',{exact:true}).fill('qa-resource');await detail.getByLabel('Title',{exact:true}).fill('QA Resource');
  const field=detail.locator('label.editor-field').filter({has:page.getByText('Href',{exact:true})});
  const upload=page.waitForResponse(r=>r.url().endsWith('/api/studio/upload'));await field.locator('input[type=file]').setInputFiles({name:'qa.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4\n% Local fixture\n%%EOF')});expect((await upload).status()).toBe(200);
  await detail.getByRole('button',{name:'Live',exact:true}).click();await publish(page);
  const resource=(await api<State>(page,'content')).content.resources.find(r=>r.slug==='qa-resource')!;expect((await page.request.get(resource.href)).status()).toBe(200);expect((await page.request.get('/resources/qa-resource')).status()).toBe(200);
  await page.screenshot({path:info.outputPath('resource-editable.png')});page.once('dialog',d=>d.accept());await detail.locator('.collection-detail-heading').getByRole('button',{name:'Remove',exact:true}).click();await publish(page);expect((await page.request.get('/resources/qa-resource')).status()).toBe(404);
});

test('B04/B05: Metacity and Visualizer pictures and wording follow portal edits',async({page},info)=>{
  await group(page,'Products');await page.getByLabel('Search Products').fill('metacity');await page.locator('.collection-rows button').first().click();
  await page.getByRole('tab',{name:'Images & details'}).click();const field=page.locator('.collection-detail .image-field').first();const upload=page.waitForResponse(r=>r.url().endsWith('/api/studio/upload'));await field.locator('input[type=file]').setInputFiles('public/citybond/wooden-swatch.webp');expect((await upload).status()).toBe(200);
  await page.getByRole('tab',{name:'Page sections',exact:true}).click();await page.getByLabel('Profiles Title',{exact:true}).fill('QA editable profile heading');await publish(page);
  const content=(await api<State>(page,'content')).content;const product=content.products.find(p=>p.slug==='metacity')!;
  const live=await page.context().newPage();await live.goto('/metacity/');await expect(live.locator('.product-hero img')).toHaveAttribute('src',product.image);await expect(live.getByRole('heading',{name:'QA editable profile heading'})).toBeVisible();await live.screenshot({path:info.outputPath('metacity-published.png')});await live.close();
  await group(page,'Settings');await page.getByLabel('Content section',{exact:true}).selectOption('ui');
  for(const name of ['Visualizer Third Eye Image','Visualizer Third Eye Actual Image']){
    const f=page.locator('label.image-field').filter({has:page.getByText(name,{exact:true})});
    const uploaded=page.waitForResponse(r=>r.url().endsWith('/api/studio/upload'));await f.locator('input[type=file]').setInputFiles('public/citybond/wooden-swatch.webp');expect((await uploaded).status()).toBe(200);
  }
  await page.getByLabel('Blog Eyebrow',{exact:true}).fill('QA journal introduction');await publish(page);
  await page.goto('/visualizer');for(const image of await page.locator('.viz-third-eye-media img').all())await expect(image).toHaveAttribute('src',/^\/api\/media\//);
  await page.locator('.viz-third-eye').scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath('visualizer-published.png')});await page.goto('/blog/');await expect(page.locator('.blog-intro .eyebrow')).toHaveText('QA journal introduction');
});

test('B08: an older matching lead appears on the first filtered page',async({page},info)=>{
  test.skip(!process.env.QA_STORE,'Run npm run test:portal for an isolated enquiry store.');
  const root=path.join(process.env.QA_STORE!,'enquiries');await mkdir(root,{recursive:true});const files:string[]=[];
  try{
    for(let i=0;i<51;i++){
      const file=path.join(root,`qa-pagination-${i}.json`);files.push(file);
      await writeFile(file,JSON.stringify({id:'pagination-'+i,name:i===0?'QA older career lead':'QA contact '+i,type:i===0?'career':'contact',createdAt:new Date(2030,0,1,0,i).toISOString(),email:'qa@example.test',city:'Delhi',phone:'9000000000',attachment:''}));
    }
    await group(page,'Enquiries');await page.getByRole('button',{name:'Next',exact:true}).click();
    await page.locator('.inbox-filters select').selectOption('career');await expect(page.locator('.inbox-filters')).toContainText('Page 1');await expect(page.locator('.enquiry-item').filter({hasText:'QA older career lead'})).toBeVisible();
    const result=await api<{enquiries:{type:string}[];total:number;totalPages:number}>(page,'enquiries?type=career');expect(result.enquiries.every(e=>e.type==='career')).toBe(true);expect(result.totalPages).toBe(1);await expect(page.getByRole('button',{name:'Next',exact:true})).toBeDisabled();await page.screenshot({path:info.outputPath('older-lead-found.png')});
    await page.locator('.inbox-filters select').selectOption('third-eye');await expect(page.getByRole('heading',{name:'No matching enquiries.'})).toBeVisible();
  }finally{await Promise.all(files.map(file=>unlink(file)));}
});

test('B09: eight posts per page survives reload and controls the public list',async({page},info)=>{
  await group(page,'Journal');await page.getByLabel('Content section',{exact:true}).selectOption('blog');await page.getByLabel('Posts Per Page',{exact:true}).fill('8');await save(page);await page.getByRole('button',{name:'Reload latest',exact:true}).click();await expect(page.getByLabel('Posts Per Page',{exact:true})).toHaveValue('8');await publish(page);
  await page.goto('/blog/');await expect(page.locator('.blog-grid > .blog-card')).toHaveCount(8);await page.screenshot({path:info.outputPath('eight-posts.png')});
});
