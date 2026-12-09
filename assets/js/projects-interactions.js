
window.PORTFOLIO_PROJECTS = [{"id":"dejavote","title":"DEJAVOTE","subtitle":"Student election platform"},{"id":"prodaxsys","title":"PRODAXSYS","subtitle":"Campus commerce, payments & vehicle passes"},{"id":"ecoprint","title":"EcoPrint","subtitle":"Smart recycling machine & campus printing platform"},{"id":"gramatecha","title":"GRAMATECHA","subtitle":"Filipino learning platform · CBSUA Pili Campus"},{"id":"masroplan","title":"MASROPLAN","subtitle":"Clinical duty & rotation management"},{"id":"buyo-leaf","title":"Buyo Leaf Classifier","subtitle":"Rotating-bin leaf classification & sorting"},{"id":"sk-management","title":"Sangguniang Kabataan Management System","subtitle":"Youth governance & financial management"},{"id":"ssc-website","title":"SSC Website","subtitle":"Student council information & administration"},{"id":"mtk-toolkit","title":"MTK Unlock Toolkit","subtitle":"Community-based MediaTek device tooling"}];

(() => {
'use strict';
const root=document.documentElement;
const save=(key,value)=>{try{localStorage.setItem(key,value)}catch(_){}};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

const motion=document.querySelector('.motion-toggle');
const syncMotion=()=>{if(!motion)return;const paused=root.dataset.motion==='off'||reduced.matches;motion.textContent=reduced.matches?'Reduced motion enabled':paused?'Resume animations ▷':'Pause animations Ⅱ';motion.setAttribute('aria-pressed',String(paused));motion.disabled=reduced.matches};
motion?.addEventListener('click',()=>{root.dataset.motion=root.dataset.motion==='off'?'on':'off';save('portfolio-motion',root.dataset.motion);syncMotion()});reduced.addEventListener('change',syncMotion);syncMotion();
const menuButton=document.querySelector('.menu-toggle'), menu=document.querySelector('#mobile-nav');
const setMenu=open=>{if(!menuButton||!menu)return;menu.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Close navigation':'Open navigation')};
menuButton?.addEventListener('click',()=>setMenu(menuButton.getAttribute('aria-expanded')!=='true'));
menu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuButton?.getAttribute('aria-expanded')==='true'){setMenu(false);menuButton.focus()}});
matchMedia('(min-width: 1101px)').addEventListener('change',e=>{if(e.matches)setMenu(false)});
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -15px 0px'});document.querySelectorAll('.reveal').forEach(e=>observer.observe(e))}
let scheduled=false;const progress=document.querySelector('.reading-progress');
const updateProgress=()=>{const height=root.scrollHeight-innerHeight;if(progress)progress.style.transform=`scaleX(${height>0?Math.min(1,Math.max(0,scrollY/height)):0})`;scheduled=false};
addEventListener('scroll',()=>{if(!scheduled){requestAnimationFrame(updateProgress);scheduled=true}},{passive:true});addEventListener('resize',updateProgress,{passive:true});updateProgress();
document.querySelectorAll('.current-year').forEach(e=>e.textContent=new Date().getFullYear());
document.querySelectorAll('.copy-email').forEach(button=>{let timer;button.addEventListener('click',async()=>{let copied=false;const email='abonita.jancee@gmail.com';try{await navigator.clipboard.writeText(email);copied=true}catch(_){const text=document.createElement('textarea');text.value=email;text.style.cssText='position:fixed;left:-9999px;top:0';document.body.append(text);text.select();try{copied=document.execCommand('copy')}catch(_){}text.remove();button.focus({preventScroll:true})}button.textContent=copied?'Email copied ✓':'Select the email above to copy';const status=button.parentElement.querySelector('.copy-status');if(status)status.textContent=copied?'Email address copied to clipboard.':'Select the email address above to copy it manually.';clearTimeout(timer);timer=setTimeout(()=>button.textContent='Copy email address ⧉',3000)})});
const dialog=document.querySelector('.project-dialog'),content=document.querySelector('#dialog-content');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=s=>{try{const u=new URL(s);return u.protocol==='https:'?esc(u.href):''}catch(_){return ''}};
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 18 18 6M6 6h12v12"/></svg>';
let lastTrigger;

// Photo assets are local and preserve the original publication credits.
const imageViewer=document.querySelector('.project-image-dialog');
let activeGallery=[],activePhoto=0,lastPhotoTrigger,activeGalleryLabel='PROJECT PHOTOS';
function useProjectGallery(project){imageViewer?.classList.toggle('is-system-screens',project.galleryPresentation==='screenshots'||project.id==='prodaxsys');activeGallery=project.gallery||[];activeGalleryLabel=project.galleryLabel||(project.id==='dejavote'?'DEJAVOTE / ELECTION COVERAGE':`${project.title} / PROJECT PHOTOS`);}
function galleryMarkup(project){if(!project.gallery?.length)return '';return `<section class="dialog-section dialog-gallery${project.galleryLayout==='hardware-software'?' dialog-gallery--hardware-software':''}" id="project-gallery" aria-labelledby="project-gallery-title"><h3 id="project-gallery-title">${esc(project.galleryTitle||'Project photos')}</h3><p class="gallery-intro">${esc(project.galleryNote)}</p><div class="project-gallery-grid">${project.gallery.map((photo,index)=>`<figure class="project-gallery-item${index===0?' project-gallery-item--featured':''}"><button type="button" class="project-gallery-button" data-gallery-index="${index}" aria-label="Open photo ${index+1} of ${project.gallery.length}: ${esc(photo.title)}"><span class="project-gallery-frame"><img src="${esc(photo.thumbnail)}" alt="${esc(photo.alt)}" width="${photo.width}" height="${photo.height}" loading="lazy" decoding="async"><span class="gallery-expand" aria-hidden="true">↗</span></span></button><figcaption><strong>${esc(photo.title)}</strong><span>${esc(photo.credit)} · ${esc(photo.date)}</span></figcaption></figure>`).join('')}</div></section>`}
function showGalleryPhoto(index,trigger){if(!activeGallery.length||!imageViewer?.showModal)return;imageViewer.querySelector('.image-viewer-project').textContent=activeGalleryLabel;imageViewer.setAttribute('aria-label',`${activeGalleryLabel.replace(' / ',' ')} photo viewer`);activePhoto=(index+activeGallery.length)%activeGallery.length;const photo=activeGallery[activePhoto];if(!photo?.src?.trim())return;let image=imageViewer.querySelector('#project-image-full');if(!image){image=document.createElement('img');image.id='project-image-full';image.decoding='async';}image.alt=photo.alt||photo.title||`${activeGalleryLabel} photo`;image.width=photo.width;image.height=photo.height;image.src=photo.src;imageViewer.querySelector('.image-viewer-figure').prepend(image);imageViewer.querySelector('.image-viewer-counter').textContent=`${String(activePhoto+1).padStart(2,'0')} / ${String(activeGallery.length).padStart(2,'0')}`;imageViewer.querySelector('figcaption strong').textContent=photo.title;imageViewer.querySelector('figcaption span').textContent=`${photo.credit} · ${photo.date}`;imageViewer.querySelector('.image-viewer-full').href=photo.src;if(!imageViewer.open){lastPhotoTrigger=trigger;imageViewer.showModal();imageViewer.scrollTop=0}}
content?.addEventListener('click',event=>{const jump=event.target.closest('[data-gallery-jump]');if(jump){content.querySelector('#project-gallery')?.scrollIntoView({block:'start',behavior:reduced.matches||root.dataset.motion==='off'?'instant':'smooth'});return}const trigger=event.target.closest('[data-gallery-index]');if(trigger&&content.contains(trigger))showGalleryPhoto(Number(trigger.dataset.galleryIndex),trigger)});
imageViewer?.querySelector('.image-viewer-close')?.addEventListener('click',()=>imageViewer.close());
imageViewer?.querySelector('.image-viewer-prev')?.addEventListener('click',()=>showGalleryPhoto(activePhoto-1));
imageViewer?.querySelector('.image-viewer-next')?.addEventListener('click',()=>showGalleryPhoto(activePhoto+1));
imageViewer?.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();event.stopPropagation();showGalleryPhoto(activePhoto+(event.key==='ArrowLeft'?-1:1))}});
imageViewer?.addEventListener('click',event=>{if(event.target!==imageViewer)return;const rect=imageViewer.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)imageViewer.close()});
imageViewer?.addEventListener('close',()=>{imageViewer.querySelector('#project-image-full')?.remove();if(!dialog?.open)document.body.classList.remove('dialog-open');lastPhotoTrigger?.focus({preventScroll:true})});

function technologyMarkup(project){return `<dl class="project-stack" aria-label="Project technology">${(project.technologyGroups||[]).map(group=>`<div><dt>${esc(group.label)}</dt><dd>${group.items.map(esc).join(' · ')}</dd></div>`).join('')}</dl>${project.languageNote?`<p class="project-language-note">${esc(project.languageNote)}</p>`:''}`;}
function evidenceMarkup(project){const repository=project.sourceLinks?.length?`<div class="project-evidence"><span>Repository reviewed · ${esc(project.reviewedOn)}</span><div class="project-evidence-links">${project.sourceLinks.map(source=>`<a href="${safeUrl(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.label)}</a>`).join('')}</div></div>`:'';return repository+window.PortfolioProjectData.referencesMarkup(project); }
function detailMarkup(project){return (project.detailSections||[]).map(section=>{const list=section.ordered?'ol':'ul';return `<section class="dialog-section"><h3>${esc(section.title)}</h3>${section.text?`<p>${esc(section.text)}</p>`:''}<${list} class="dialog-detail-list">${section.items.map(item=>`<li><strong>${esc(item.label)}</strong> ${esc(item.text)}</li>`).join('')}</${list}></section>`}).join('');}
function deploymentMarkup(project,compact=false){const d=project.deployment;if(!d)return '';return `<aside class="project-status${compact?' is-compact':''}" data-state="${esc(d.state)}" aria-label="${esc(d.kind||'Deployment')} information"><div class="project-status-heading"><span class="project-status-kicker">${esc(d.kind||'Deployment')}</span><span class="project-status-badge">${esc(d.label)}</span></div>${compact?'':`<p class="project-status-description">${esc(d.summary)}</p>`}${d.domains?.length?`<dl class="project-status-domains">${d.domains.map(domain=>`<div><dt>${esc(domain.label)}</dt><dd><code>${esc(domain.value)}</code></dd></div>`).join('')}</dl>`:''}${compact?'':`<small class="project-status-updated">${esc(d.source)} · ${esc(d.updatedOn)}</small>`}</aside>`;}
async function openProject(id,trigger){let projects;try{projects=await window.PortfolioProjectData.load()}catch{return false}const p=projects.find(p=>p.id===id);if(!p||!dialog?.showModal||!content)return false;lastTrigger=trigger;useProjectGallery(p);dialog.classList.toggle('has-project-gallery',activeGallery.length>0);const live=p.liveUrl?safeUrl(p.liveUrl):'',source=safeUrl(p.githubUrl);const label=p.githubUrl.replace(/\/$/,'')==='https://github.com/jkabonita'?'GitHub profile':'View source';content.innerHTML=`<span class="dialog-eyebrow">${esc(p.category)} / ${esc(p.year)}</span><h2 id="dialog-title">${esc(p.title)}</h2><p class="dialog-subtitle">${esc(p.subtitle)}</p>${p.organizationLogos?.length?`<div class="project-organization"><div class="project-brand-logos">${p.organizationLogos.map(logo=>`<img class="project-brand-logo" src="${esc(logo.src)}" alt="${esc(logo.alt)}" width="40" height="40" decoding="async">`).join('')}</div><div class="project-organization-copy"><span class="project-client-label">Client</span><p>${esc(p.organization)}</p></div></div>`:''}${deploymentMarkup(p)}${p.attribution?`<p class="dialog-attribution">${esc(p.attribution)}</p>`:''}${technologyMarkup(p)}${galleryMarkup(p)}<section class="dialog-section"><h3>01 / Purpose &amp; capabilities</h3><p>${esc(p.problem)}</p>${p.features?.length?`<ul class="project-feature-list">${p.features.map(feature=>`<li>${esc(feature)}</li>`).join('')}</ul>`:''}</section><section class="dialog-section"><h3>${esc(p.buildLabel||'02 / How I built it')}</h3><p>${esc(p.architecture)}</p><div class="topology" aria-label="System architecture">${p.topology.map(t=>`<span>${esc(t)}</span>`).join('<i aria-hidden="true">→</i>')}</div></section>${detailMarkup(p)}<section class="dialog-section"><h3>${esc(p.outcomesLabel||'03 / What came out of it')}</h3><ul>${p.outcomes.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></section>${p.sourceNote?`<p class="dialog-source-note">${esc(p.sourceNote)}</p>`:''}${evidenceMarkup(p)}<div class="dialog-links">${live?`<a class="button button-dark" href="${live}" target="_blank" rel="noopener noreferrer">Visit project ${arrow}</a>`:''}${source?`<a class="button button-text" href="${source}" target="_blank" rel="noopener noreferrer">${label} ${arrow}</a>`:''}</div>`;dialog.showModal();dialog.scrollTop=0;document.body.classList.add('dialog-open');window.PortfolioProjectSharing?.opened(p);return true}
document.querySelectorAll('[data-project]').forEach(link=>link.addEventListener('click',async e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
 if(link.matches('a[href^="/projects/"]')&&!link.hasAttribute('data-gallery-open'))return;
 e.preventDefault();
 if(link.getAttribute('aria-busy')==='true')return;
 link.setAttribute('aria-busy','true');
 try{
  await window.PortfolioProjectData.load();
  if(link.hasAttribute('data-gallery-open')){
   const project=window.PORTFOLIO_PROJECTS.find(p=>p.id===link.dataset.project);
   if(project?.gallery?.length&&imageViewer?.showModal){useProjectGallery(project);showGalleryPhoto(0,link);document.body.classList.add('dialog-open');return}
  }
  if(!await openProject(link.dataset.project,link)&&link.href)location.assign(link.href);
 }catch{if(link.href)location.assign(link.href)}
 finally{link.removeAttribute('aria-busy')}
}));
// Fetch detailed case studies on intent; the landing page only needs the small index.
for(const event of ['pointerover','focusin'])document.addEventListener(event,e=>{
 if(e.target.closest('[data-project]'))window.PortfolioProjectData.load().catch(()=>{});
},{passive:true});
document.querySelector('.dialog-close')?.addEventListener('click',()=>dialog.close());
dialog?.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()});
dialog?.addEventListener('close',()=>{document.body.classList.remove('dialog-open');lastTrigger?.focus({preventScroll:true});window.PortfolioProjectSharing?.closed()});
// Static case-study content is already in the HTML; enhance only its photo links.
const caseStudy=document.querySelector('[data-case-study]');
caseStudy?.addEventListener('click',async event=>{
 const trigger=event.target.closest('[data-case-photo]');
 if(!trigger||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0||!imageViewer?.showModal)return;
 event.preventDefault();
 try{const projects=await window.PortfolioProjectData.load();const project=projects.find(p=>p.id===caseStudy.dataset.caseStudy);if(!project)return location.assign(trigger.href);useProjectGallery(project);showGalleryPhoto(Number(trigger.dataset.casePhoto),trigger);document.body.classList.add('dialog-open')}catch{location.assign(trigger.href)}
});
window.PortfolioProjectSharing?.init({dialog,openProject});
})();
