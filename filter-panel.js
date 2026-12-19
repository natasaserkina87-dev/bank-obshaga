(()=>{
 const layout=document.querySelector('.layout');
 const aside=document.getElementById('filters');
 const close=document.querySelector('[data-close-filters]');
 const open=document.querySelector('[data-open-filters]');
 const mobile=document.querySelector('.mobilefilter');
 if(!layout||!aside||!close||!open||!mobile)return;
 const desktop=matchMedia('(min-width:821px)');
 function show(isOpen, focus=true){
   layout.classList.toggle('filters-collapsed',!isOpen);
   open.hidden=isOpen;
   open.setAttribute('aria-expanded', String(isOpen));
   if(focus)(isOpen?close:open).focus({preventScroll:true});
 }
 close.addEventListener('click',()=>{
   if(desktop.matches){show(false);return;}
   if(aside.classList.contains('open'))mobile.click();
   mobile.focus({preventScroll:true});
 });
 open.addEventListener('click',()=>show(true));
})();
