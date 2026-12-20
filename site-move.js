/* Keep the old browser origin accessible for drafts and saved progress. */
(()=>{
 const oldOrigin="https://natasaserkina87-dev.github.io";
 const oldPath="/bank-obshaga/";
 const newOrigin="https://obshagabank.github.io";
 if(location.origin===oldOrigin && [oldPath,oldPath+"index.html"].includes(location.pathname)){
  const current=new URL(location.href);
  if(current.searchParams.get("stay")!=="1"){
   const target=new URL("/",newOrigin);
   target.searchParams.set("from","old");
   target.hash=current.hash;
   location.replace(target.href);
  }
  return;
 }
 if(location.origin!==newOrigin)return;
 document.addEventListener("DOMContentLoaded",()=>{
  const hasMoved=new URL(location.href).searchParams.get("from")==="old";
  const point=hasMoved?document.querySelector("main"):document.querySelector("footer");
  if(!point)return;
  const note=document.createElement("p");
  note.className="wrap";
  note.textContent="Черновики, избранное и прогресс из этого браузера остались на прежнем адресе. ";
  const link=document.createElement("a");
  link.href=oldOrigin+oldPath+"?stay=1";
  link.textContent="Открыть старую версию";
  note.append(link);
  point.prepend(note);
 });
})();
