(()=>{
 const originalTaskView=taskView;
 const hint='<p class="study-annotation-hint"><span aria-hidden="true">U</span><span>Выдели фрагмент условия. Кнопка «Подчеркнуть» появится рядом с текстом.</span></p>';
 taskView=function(t){
  const html=originalTaskView(t);
  const target=/<div class="(?:prompt|quiz)"/;
  return html.replace(target,markup=>hint+markup);
 };
 const sample=document.getElementById("study-mark-toggle");
 sample.addEventListener("click",()=>{
  const marked=sample.getAttribute("aria-pressed")!=="true";
  sample.setAttribute("aria-pressed",String(marked));
  document.getElementById("study-underline-demo").classList.toggle("study-demo-marked",marked);
 });
 const root=document.documentElement;
 const present=new Set(["trainer","variants","saved","stats"]);
 function display(id, focus=false) {
  const opening=present.has(id);
  root.classList.toggle("olive-landing",!opening);
  if(opening && all.length) section(id);
  if(!opening){
   document.getElementById("olive-solved").textContent="Решено: "+done.size;
   document.getElementById("olive-saved").textContent="В коллекции: "+saved.size;
  }
  if(focus){
   window.scrollTo({top:0,behavior:"instant"});
   const dest=document.querySelector(opening?"#heading":".ed-intro h1");
   if(dest){dest.tabIndex=-1;dest.focus({preventScroll:true});}
  }
 }
 function go(id) {
  const hash=present.has(id)?'#'+id:'';
  if(location.hash!==hash)history.pushState(null,"",location.pathname+location.search+hash);
  display(id,true);
 }
 document.addEventListener("click",event=>{
  const target=event.target.closest("[data-preview-route],.brand[data-act=home],.head nav [data-tab]");
  if(!target||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();event.stopImmediatePropagation();
  go(target.dataset.previewRoute||target.dataset.tab||"");
 },true);
 window.addEventListener("popstate",()=>display(location.hash.slice(1),true));
 window.addEventListener("hashchange",()=>display(location.hash.slice(1),true));
 const initial=location.hash.slice(1);display(initial);
 if(present.has(initial)&&!all.length){
  const observer=new MutationObserver(()=>{
   if(!all.length)return;observer.disconnect();
   if(location.hash.slice(1)===initial&&initial!=="trainer")section(initial);
  });
  observer.observe(document.querySelector("#content"),{childList:true});
 }
})();
