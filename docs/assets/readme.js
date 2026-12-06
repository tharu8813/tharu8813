// Render public repository README files in the portfolio without a GitHub API token.
const root='https://github.com/tharu8813/';
const rawRoot='https://raw.githubusercontent.com/tharu8813/';
const cache=new Map();
const MAX_BYTES=512*1024, TTL=5*60*1000;
let active=null;
const encodePath=path=>path.split('/').map(encodeURIComponent).join('/');
export function readmeSource(p){
  const repo=encodeURIComponent(p.id), branch=encodePath(p.readme.branch), file=encodePath(p.readme.path);
  return {raw:rawRoot+repo+'/'+branch+'/'+file,page:root+repo+'/blob/'+branch+'/'+file};
}
export function resolveReadmeUrl(value,source,image=false){
  if(!value||!value.trim())return null;
  if(!image&&value.startsWith('#'))return value;
  try{
    const url=new URL(value,image?source.raw:source.page);
    if(!image&&url.protocol==='mailto:')return url.href;
    if(url.protocol!=='https:')return null;
    if(image&&url.hostname==='github.com'){
      const m=url.pathname.match(/^\/([^/]+)\/([^/]+)\/blob\/(.+)$/);
      if(m)return 'https://raw.githubusercontent.com/'+m[1]+'/'+m[2]+'/'+m[3];
    }
    return url.href;
  }catch{return null}
}
function slug(text){return text.trim().toLowerCase().replace(/[^\p{L}\p{N}\p{M}_\-\s]/gu,'').replace(/\s+/g,'-')||'section'}
export function renderReadme(markdown,source){
  if(!window.marked?.parse||!window.DOMPurify?.sanitize)throw new Error('Markdown renderer unavailable');
  const rendered=window.marked.parse(markdown,{gfm:true,breaks:false,headerIds:false,mangle:false});
  const fragment=window.DOMPurify.sanitize(rendered,{RETURN_DOM_FRAGMENT:true,USE_PROFILES:{html:true},ALLOW_DATA_ATTR:false,FORBID_TAGS:['style','form','button','textarea','select','iframe','object','embed','video','audio','source','meta','link','base','template'],FORBID_ATTR:['style','srcset','sizes','target','name','autofocus','contenteditable']});
  const used=new Set(), anchors=new Map();
  const assign=(el,key)=>{let unique=key,n=1;while(used.has(unique))unique=key+'-'+n++;used.add(unique);const id='readme-'+unique;el.id=id;if(!anchors.has(key))anchors.set(key,id);anchors.set(unique,id)};
  for(const el of fragment.querySelectorAll('*')){
    if(el.tagName!=='CODE')el.removeAttribute('class');
    if(el.hasAttribute('id')||/^H[1-6]$/.test(el.tagName)){
      const key=el.getAttribute('id')||slug(el.textContent||'');
      el.removeAttribute('id');assign(el,key.replace(/^user-content-/,''));
    }
  }
  for(const a of fragment.querySelectorAll('a[href]')){
    const original=a.getAttribute('href');const href=resolveReadmeUrl(original,source);
    if(!href){a.removeAttribute('href');continue}
    if(href.startsWith('#')){
      let key=href.slice(1);try{key=decodeURIComponent(key)}catch{}
      const target=anchors.get(key)||anchors.get(key.replace(/^user-content-/,''));
      if(target){a.setAttribute('href','#'+target);a.dataset.readmeAnchor=target}
      else{a.setAttribute('href',source.page+href);a.rel='noopener noreferrer'}
    }else{a.setAttribute('href',href);a.rel='noopener noreferrer'}
  }
  for(const img of fragment.querySelectorAll('img')){
    const src=resolveReadmeUrl(img.getAttribute('src'),source,true);
    if(!src){img.remove();continue}
    img.setAttribute('src',src);img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
  }
  for(const input of fragment.querySelectorAll('input')){
    if(input.type!=='checkbox'){input.remove();continue}
    input.disabled=true;input.tabIndex=-1;
  }
  for(const table of fragment.querySelectorAll('table')){
    const wrap=document.createElement('div');wrap.className='readme-table-scroll';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','README 표');table.replaceWith(wrap);wrap.append(table);
  }
  return fragment;
}
function fallback(root,p,source){
  const panel=document.createElement('div');panel.className='readme-fallback';
  const heading=document.createElement('p');heading.className='readme-unavailable';heading.textContent='README를 불러오지 못했습니다.';
  const summary=document.createElement('p');summary.textContent=p.description||p.tagline;
  const actions=document.createElement('div');actions.className='actions';
  const retry=document.createElement('button');retry.type='button';retry.className='action';retry.textContent='다시 불러오기';retry.addEventListener('click',()=>loadReadme(p,root));
  const link=document.createElement('a');link.className='action primary';link.href=source.page;link.textContent='GitHub에서 README 보기 ↗';
  actions.append(retry,link);panel.append(heading,summary,actions);root.replaceChildren(panel);
}
export function cancelReadme(){active?.abort();active=null}
export async function loadReadme(p,rootEl){
  if(!rootEl)return;
  cancelReadme();const controller=new AbortController();active=controller;
  const source=readmeSource(p);rootEl.setAttribute('aria-busy','true');
  const loading=document.createElement('p');loading.className='readme-loading';loading.setAttribute('role','status');loading.textContent='프로젝트 소개를 불러오는 중입니다.';rootEl.replaceChildren(loading);
  let timer;
  try{
    let markdown;const cached=cache.get(source.raw);
    if(cached&&Date.now()-cached.time<TTL)markdown=cached.markdown;
    else{
      timer=setTimeout(()=>controller.abort(),15000);
      const response=await fetch(source.raw,{signal:controller.signal,cache:'no-cache',credentials:'omit',referrerPolicy:'no-referrer'});
      if(!response.ok)throw new Error('README response '+response.status);
      const length=Number(response.headers.get('content-length'));
      if(length>MAX_BYTES)throw new Error('README too large');
      markdown=await response.text();if(new TextEncoder().encode(markdown).length>MAX_BYTES)throw new Error('README too large');
      cache.set(source.raw,{markdown,time:Date.now()});
    }
    if(active!==controller||!rootEl.isConnected)return;
    const fragment=renderReadme(markdown,source);
    if(!fragment.textContent.trim()&&!fragment.querySelector('img'))throw new Error('Empty README');
    rootEl.replaceChildren(fragment);
  }catch{
    if(active===controller&&rootEl.isConnected)fallback(rootEl,p,source);
  }finally{
    clearTimeout(timer);
    if(active===controller){active=null;if(rootEl.isConnected)rootEl.setAttribute('aria-busy','false')}
  }
}
document.addEventListener('click',event=>{
  const a=event.target.closest?.('#project-readme a[data-readme-anchor]');if(!a||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();const target=document.getElementById(a.dataset.readmeAnchor);
  if(target&&target.closest('#project-readme'))target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
});
