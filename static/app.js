"use strict";
const $ = id => document.getElementById(id);
const art = {
 layers:'M12 3 2 8l10 5 10-5z M2 12l10 5 10-5 M2 16l10 5 10-5',
 docs:'M8 3h7l5 5v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z M14 3v6h6 M10 13h6m-6 4h6',
 bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.8L5 21V4a1 1 0 0 1 1-1z',
 moon:'M21 13A9 9 0 1 1 11 3a7.3 7.3 0 0 0 10 10Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM9.1 9a3 3 0 0 1 5.9.4c0 2.4-3 2.3-3 4.3M12 17h.01',
 search:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 0 1 15 0Zm-2 5.4 5 5',
 filters:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M11 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM17 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM11 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
 shuffle:'M3 5h2c5 0 8 14 13 14h3m-3-3 3 3-3 3M3 19h2c2 0 3.2-1.6 5-4m4-6c1-2 2-4 4-4h3m-3-3 3 3-3 3',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.25M3 12h.25M3 18h.25',
 eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 chart:'M3 3v17h18M6 14l5-5 4 3 6-7',
 level:'M5 20v-4m5 4v-9m5 9V7m5 13V3',
 check:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM7.5 12l3 3 6-6',
 expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
 close:'M6 6l12 12M6 18 18 6',
 scales:'M12 4v16M7 21h10M3 7l9-2 9 2M5 7l-4 8h8L5 7Zm14 0-4 8h8l-4-8Z',
 people:'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 20v-1a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v1M18 5q5 3 0 6m2 3q3 1 3 5',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14',
 computer:'M3 4h18v13H3zM12 17v4m-5 0h10',
 temple:'m2 9 10-6 10 6zM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20'
};
function icon(name) {
 return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${art[name]}"/></svg>`;
}
document.querySelectorAll("[data-i]").forEach(el => el.outerHTML=icon(el.dataset.i));
const esc = s => String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const norm = s => s.toLowerCase().replaceAll("ё","е").replace(/\s+/g," ").trim();
const num = n=> n.toString().replace(/\B(?=(\d{3})+(?!\d))/g," ");
const plural = (n,one,few,many)=>n%100>=11&&n%100<=14?many:n%10===1?one:n%10>=2&&n%10<=4?few:many;
const total = n => num(n)+" "+plural(n,"задание","задания","заданий");
const levels=["Базовый","Повышенный","Высокий"];
const stageNames=["Пригласительный","Школьный","Муниципальный","Региональный","Заключительный"];
const topics={"Экономика":"chart","Право":"scales","Социология":"people","Политология":"temple","Духовная сфера":"book","Цифровизация":"computer"};
const labels={
 данетка:"Да или нет",визуал:"Работа с изображениями",большой_текст:"Анализ текста",пропуски_слов:"Заполнение пропусков",соответствия:"Установление соответствий",
 логика_круги_эйлера:"Круги Эйлера",логика_лжецы_рыцари:"Лжецы и рыцари",логика_простая:"Простая логическая задача",логика_таблица:"Логическая таблица",логика_исключение:"Метод исключения",
 экономика_спрос_предложение:"Спрос и предложение",экономика_ввп:"ВВП",экономика_прочие_задачи:"Другие экономические задачи",экономика_производственные_возможности:"Производственные возможности",
 право_разные_отрасли:"Разные отрасли права",право_общие_вопросы:"Общие вопросы права",персоналии:"Узнайте личность",последовательность:"Установление последовательности"
};
function typeName(k) {
 if(labels[k])return labels[k];
 let s=k.replace(/^(право|экономика|логика)_/,"").replaceAll("_"," ");
 if(k.startsWith("право_"))s+=" право";
 return s[0].toUpperCase()+s.slice(1);
}
const regions={sverd:"Свердловская область",sverdlobl:"Свердловская область",rostov:"Ростовская область",mosobl:"Московская область",omsk:"Омская область",bryansk:"Брянская область",msk:"Москва",lenobl:"Ленинградская область",kostroma:"Костромская область",chel:"Челябинская область",nn:"Нижегородская область",irk:"Иркутская область",crimea:"Крым",novosb:"Новосибирская область",perm:"Пермский край",tat:"Татарстан",tatar:"Татарстан",vladimir:"Владимирская область",chuk:"Чукотка",arh:"Архангельская область",amur:"Амурская область",tula:"Тульская область",yakut:"Якутия",xakas:"Хакасия",kursk:"Курская область",spb:"Санкт-Петербург",sp:"Санкт-Петербург",kamchatka:"Камчатский край",kamchat:"Камчатский край",kaluga:"Калужская область",kalug:"Калужская область",orenb:"Оренбургская область",yamal:"Ямал",udmurt:"Удмуртия",kirov:"Кировская область",belgor:"Белгородская область",kryar:"Красноярский край",buryat:"Бурятия",bur:"Бурятия",novgorod:"Новгородская область",vologda:"Вологодская область",volog:"Вологодская область",xmao:"Югра",bash:"Башкортостан",komi:"Коми",kem:"Кемеровская область",kemerovo:"Кемеровская область",saratov:"Саратовская область",orel:"Орловская область",orl:"Орловская область",karel:"Карелия",kurgan:"Курганская область",tum:"Тюменская область",tyumen:"Тюменская область",murman:"Мурманская область",tver:"Тверская область",ryazan:"Рязанская область",kaliningrad:"Калининградская область",lip:"Липецкая область"};
function sourceName(url){
 const file=url.split("/").pop();
 let town=file.split("-").map(code=>regions[code]).find(Boolean);
 let tour=file.match(/-tur(\d)-/);
 return town || (tour?"Тур "+tour[1]:file.split("-mun-")[1]?.split("-")[0]?.toUpperCase()||"");
}
function read(key,fallback){
 try{return JSON.parse(localStorage.getItem("obshaga2."+key))??fallback;}catch{return fallback;}
}
function store(key,val){
 try{localStorage.setItem("obshaga2."+key,JSON.stringify(val));}
 catch{notify("Браузер не смог сохранить изменения на этом устройстве.");}
}
const saved=new Set(read("saved",[])), done=new Set(read("done",[]));
const draft=new Map(), answers=new Map();
let all=[], selection=[], groups=[], historyStack=[], grade="", tab="trainer", mode="task", page=0, current=null, variant="", timer, rendering=0;
const pageSize=10;
const selectors=["theme","task_type","difficulty","stage","year"];
const asset=relative=>new URL(relative,document.baseURI).href;
const media=id=>asset("img/"+id.slice(0,2)+"/"+id+".webp");
function notify(text){
 $("toast").textContent=text;
 clearTimeout(timer);
 timer=setTimeout(()=>$("toast").textContent="",2400);
}
function palette(dark) {
 document.documentElement.classList.toggle("dark",dark);
 const b=document.querySelector('[data-act="dark"]');
 b.innerHTML=icon(dark?"sun":"moon");
 b.title=dark?"Светлая тема":"Тёмная тема";b.setAttribute("aria-label",b.title);
}
palette(read("dark",false));
const schoolYear=y=>y+"/"+String(+y+1).slice(-2);
const yearLabel=y=>y+"/"+String(+y+1);
function setup(){
 function options(key, text, values, label=x=>x){
  $(key).add(new Option(text,""));
  for (const v of values) $(key).add(new Option(label(v),v));
 }
 options("theme","Все темы",Object.keys(topics));
 options("difficulty","Любая сложность",levels);
 options("stage","Все этапы",stageNames);
 options("year","Все годы",[...new Set(all.map(t=>t.year))].sort().reverse(),yearLabel);
 const kinds=new Map();
 for(const t of all){
  if(!kinds.has(t.type_group))kinds.set(t.type_group,new Set());
  kinds.get(t.type_group).add(t.task_type);
  t.region=sourceName(t.tasks_url);
  const a=t.classes.split("–").map(Number);
  t.grades=Array.from({length:a.at(-1)-a[0]+1},(_,i)=>String(i+a[0]));
  t.search=norm([t.text,t.context_text,t.region,t.theme,typeName(t.task_type),t.task_id].join(" "));
 }
 const box=$("task_type");box.add(new Option("Все типы",""));
 for(const k of [...kinds.keys()].sort((a,b)=>a.localeCompare(b,"ru"))){
  const g=document.createElement("optgroup");g.label=k;
  for(const name of [...kinds.get(k)].sort((a,b)=>typeName(a).localeCompare(typeName(b),"ru")))g.append(new Option(typeName(name),name));
  box.append(g);
 }
 for(const id of [...selectors,"pictures","unseen"])$(id).onchange=()=>filter(true);
 let t;
 $("query").oninput=()=>{clearTimeout(t); t=setTimeout(()=>filter(true),160);};
 $("query").onkeydown=e=>{if(e.key==="Enter"){clearTimeout(t);filter(true);}};
 for(const set of [saved,done])for(const id of set)if(!all.some(t=>t.task_id===id))set.delete(id);
 filter(true);
}
function byVariant(list){
 const m=new Map();
 for(const t of list){
  if(!m.has(t.tasks_url))m.set(t.tasks_url,[]);
  m.get(t.tasks_url).push(t);
 }
 for(const batch of m.values())batch.sort((a,b)=>a.task_number.localeCompare(b.task_number,"ru",{numeric:true}));
 return [...m.values()];
}
function filter(restart){
 if(restart){
  page=0;historyStack=[];variant="";
  mode=(tab==="trainer"&&!$("query").value.trim())?"task":"list";
 }
 $("grades").innerHTML=["","8","9","10","11"].map(n=>`<button data-act="grade" data-v="${n}" aria-pressed="${grade===n}">${n||"Все"}</button>`).join("");
 const query=norm($("query").value).split(" ").filter(Boolean);
 const checks=selectors.map(k=>[k,$(k).value]).filter(([,v])=>v);
 const pics=$("pictures").checked, hide=$("unseen").checked;
 selection=all.filter(t=>(tab!=="saved"||saved.has(t.task_id))&&(!variant||t.tasks_url===variant)
      &&(!grade||t.grades.includes(grade))&&(!pics||t.images.length)&&(!hide||!done.has(t.task_id))
      &&checks.every(([k,v])=>t[k]===v)&&query.every(w=>t.search.includes(w)));
 if(variant)selection=byVariant(selection)[0]||[];
 groups=tab==="variants"&&!variant?byVariant(selection):[];
 if(restart||!selection.includes(current))current=selection[0];
 render();
}
function reset(){
 grade="";$("query").value="";
 for(const id of selectors)$(id).value="";
 $("pictures").checked=$("unseen").checked=false;
 filter(true);
}
function topOfDesk(){
 const target=$("toolbar");
 if(target.getBoundingClientRect().top<0)target.scrollIntoView({block:"start"});
}
function action(s,text,cls="outline",pre="",attr=""){
 return `<button class="${cls}" data-act="${s}" ${attr}>${pre?icon(pre):""}${text}</button>`;
}
function tags(t) {
 return `<div class="tags"><span class="badge">${icon(topics[t.theme])}${esc(t.theme)}</span><span class="badge l${levels.indexOf(t.difficulty)}" title="Ориентировочная сложность">${icon("level")}${esc(t.difficulty)}</span></div>`;
}
function meta(t,short=false) {
 return '<div class="meta">'+[short?"":(/^\d/.test(t.task_number)?"Задание № ":"")+t.task_number,short?"":t.classes+(t.classes.includes("–")?" классы":" класс"),schoolYear(t.year),t.stage+" этап",t.region].filter(Boolean).map(s=>"<span>"+esc(s)+"</span>").join("")+"</div>";
}
function link(url,pages,title) {
 try{
  const u=new URL(url);
  if(!["https:","http:"].includes(u.protocol))return "";
  if(pages)u.hash="page="+pages.split(",")[0];
  return `<a class="source" href="${esc(u.href)}" target="_blank" rel="noopener noreferrer">${icon("docs")}${esc(title)}</a>`;
 }catch{return "";}
}
function gallery(ids,answer=false,letters=[]){
 if(!ids.length)return "";
 const kind=answer?"Ключ":"Иллюстрация";
 return `<div class="gallery ${ids.length===1?"single":""}">`+ids.map((id,i)=>`<button class="thumb" data-act="zoom" data-v="${id}" aria-label="Увеличить · ${kind} ${i+1}">${letters[i]?"<strong>"+esc(letters[i])+"</strong>":""}<img loading="lazy" src="${media(id)}" alt="${kind} ${i+1}"><span>${icon("expand")}</span></button>`).join("")+"</div>";
}
// Reflow PDF line wraps but keep separate options, expressions, lists and tables.
function prose(raw){
 let out=[];
 for(let line of raw.replaceAll("\u00ad","").split("\n")){
  line=line.trim();
  const prev=out.at(-1)||"";
  if(prev.length>=34&&/[\p{L}]-$/u.test(prev)&&/^[а-яё]/.test(line))out[out.length-1]=prev.slice(0,-1)+line;
  else if(prev.length>=32&&!/[.!?;:…]$/.test(prev)&&/^[а-яёa-z«(]/.test(line)&&!/^([а-яёa-z][.)]|\(\d+[.)])\s/i.test(line))out[out.length-1]+=" "+line;
  else out.push(line);
 }
 return out.join("\n").trim();
}
function body(t){
 let text=t.text.trim().replace(/^Задание\s*№?\s*\d{1,2}\s*(?:\(\d+\s+балл[а-я]*\))?[.]\s*(?=\S)/i,"");
 if(t.task_id==="0c7ccc3a91cb15df")text=text.replace(/^Решите экономическую задачу\.\s*/,"").replace("по цене.","по цене?");
 if(t.task_type==="кроссворд"&&t.images.length)text=text.replace(/\n(?:\d{1,2}\s*\n){5,}/g,"\n");
 const block=s=>s.trim()?`<div class="copy">${esc(prose(s))}</div>`:"";
 const context=t.context_text?`<details open><summary>Общий материал</summary>${block(t.context_text)}</details>`:"";
 if(t.scan)return gallery(t.images)+`<details><summary>Распознанный текст</summary>${block(text)}</details>`;
 const letters=text.match(/(?:^|\n)(?:[А-ЯЁA-Z][.)]\s*\n){2,}/);
 if(letters&&letters[0].trim().split(/\s+/).length===t.images.length){
  const before=text.slice(0,letters.index),after=text.slice(letters.index+letters[0].length);
  return context+block(before)+gallery(t.images,false,letters[0].trim().split(/\s+/))+block(after);
 }
 const cross=text.search(/по (?:горизонтали|вертикали)\s*:/i);
 if(t.task_type==="кроссворд"&&cross>=0)return context+block(text.slice(0,cross))+gallery(t.images)+block(text.slice(cross));
 return context+block(text)+gallery(t.images);
}
function favButton(t) {
 const ok=saved.has(t.task_id), title=ok?"Убрать из избранного":"В избранное";
 return action("save","","icon book","bookmark",`aria-pressed="${ok}" title="${title}" aria-label="${title}"`);
}
function formattedAnswer(k,t) {
 const raw=k.answer_text;
 const lines=raw.trim().replace(/^ответ[:.]?\s*/i,"").split(/\n/).map(x=>x.trim());
 const half=lines.length/2;
 if(Number.isInteger(half)&&half>=2&&half<=30&&lines.slice(0,half).every(x=>/^([0-9.]+|[А-ЯA-Z])$/.test(x))&&lines.slice(half).every(x=>/^(да|нет)$/i.test(x))){
   return '<div class="keygrid">'+lines.slice(0,half).map((s,i)=>'<div><b>'+esc(s)+'</b>'+esc(lines[i+half])+'</div>').join("")+'</div>';
 }
 return raw?'<div class="copy">'+esc(raw)+'</div>':"";
}
function taskView(t) {
 const id=t.task_id, solved=done.has(id);
 return `<article class="card task">
 <div class="line">${tags(t)}${favButton(t)}</div>
 <h2>${esc(typeName(t.task_type))}</h2>${meta(t)}
 <div class="prompt">${body(t)}</div>
 <label class="draft">Ваш ответ<textarea rows="2" id="draft" placeholder="Напишите решение для самопроверки…"></textarea></label>
 <div class="actions">
 ${action("prev","Назад","outline","",historyStack.length||selection.indexOf(t)>0?"":"disabled")}
 ${action("answer","Показать ответ","primary","eye",'aria-expanded="false" aria-controls="answer"')}
 ${action("next","Следующее","outline","",""+(selection.length<2?"disabled":""))}
 </div>
 <div class="answer" id="answer" hidden></div>
 <div class="foot">${link(t.tasks_url,t.pdf_task_pages,"Условие в PDF")}${action("done",solved?"Решено":"Отметить решённым",solved?"marked":"","check",`aria-pressed="${solved}"`)}</div>
 </article>`;
}

function listView(variants){
 const list=variants?groups:selection;
 const pages=Math.ceil(list.length/pageSize);
 page=Math.max(0,Math.min(page,pages-1));
 const cards=list.slice(page*pageSize,page*pageSize+pageSize).map((entry,i)=>{
  const pos=page*pageSize+i;
  if(variants){
   const t=entry[0];
   return `<article class="card listitem"><div class="line"><h3>${esc(t.region||t.stage+" этап")} · ${esc(t.classes)} ${t.classes.includes("–")?"классы":"класс"}</h3><span class="badge">${total(entry.length)}</span></div>
    ${meta({...t,region:""},true)}<div class="row">${action("batch","Открыть задания","tint","",`data-v="${pos}"`)}${link(t.tasks_url,"","Полный вариант в PDF")}<span data-keylink="${pos}"></span></div></article>`;
  }
  const t=entry;
  return `<button class="card listitem" data-act="open" data-v="${pos}"><div class="line">${tags(t)}${saved.has(t.task_id)?icon("bookmark"):done.has(t.task_id)?icon("check"):""}</div><h3>${esc(typeName(t.task_type))}</h3>${meta(t)}<p>${esc(t.text.slice(0,330))}</p></button>`;
 }).join("");
 return `<div class="list">${cards}</div>`+(pages>1?`<div class="paging">${action("pageprev","Назад","menu","",page?"":"disabled")}<span>${page+1} из ${pages}</span>${action("pagenext","Далее","menu","",page+1===pages?"disabled":"")}</div>`:"");
}
function render(){
 rendering++;
 const variants=tab==="variants"&&!variant;
 $("heading").textContent=({trainer:"Тренажёр ВсОШ",variants:"Варианты ВсОШ",saved:"Избранное"})[tab];
 $("subtitle").innerHTML=tab==="saved"?"Сохранённые задания на этом устройстве":"Обществознание <span>·</span> 8–11 классы";
 $("favs").textContent=saved.size||"";
 document.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-current",b.dataset.tab===tab?"page":"false"));
 const n=selection.length, list=mode==="list"||variants;
 const summary=variants?num(groups.length)+" "+plural(groups.length,"вариант","варианта","вариантов"):total(n);

 let controls="";
 if(variant) controls+=action("variants","К вариантам","menu");
 else if(!variants&&n){
  controls+=action("mode",list?"Карточка":"Список","menu",list?"layers":"list");
 }
 if(!variants&&n>1) controls+=action("random",'Случайное',"menu","shuffle");
 $("toolbar").innerHTML=`<div class="count">${summary}</div><div class="row">${controls}</div>`;
 if(!n){
  const empty=tab==="saved"&&!saved.size;
  $("content").innerHTML=`<div class="card empty"><h2>${empty?"Пока нет избранных заданий":"Ничего не найдено"}</h2><p>${empty?"Нажмите на закладку в карточке, чтобы сохранить задание.":"Попробуйте другие условия поиска или сбросьте фильтры."}</p>${action(empty?"home":"reset",empty?"К заданиям":"Сбросить фильтры","tint")}</div>`;
  return;
 }
 $("content").innerHTML=list?listView(variants):taskView(current);
 if(!list){
  const id=current.task_id;
  $("draft").value=draft.get(id)??read("draft."+id,"");
  $("draft").oninput=e=>{const val=e.target.value;draft.set(id,val);store("draft."+id,val);};
 }
 if(variants){
  document.querySelectorAll("[data-keylink]").forEach(async el=>{
   const batch=groups[Number(el.dataset.keylink)];
   try{
    const keys=await Promise.all(batch.slice(0,2).map(getKey));
    const key=keys.find(k=>k.answers_url!==batch[0].tasks_url)||keys[0];
    if(el.isConnected) el.innerHTML=link(key.answers_url,"","Ключ в PDF");
   }catch{ /* The per-task key can still be retried from the trainer. */ }
  });
 }
}
async function request(path) {
 const response=await fetch(asset(path));
 if(!response.ok)throw Error(String(response.status));
 return response.json();
}
async function getKey(t) {
 const prefix=t.task_id.slice(0,2);
 if(!answers.has(prefix))answers.set(prefix,request("data/key-"+prefix+".json").catch(err=>{answers.delete(prefix);throw err;}));
 const result=(await answers.get(prefix))[t.task_id];
 if(!result)throw Error("Нет ключа");
 return result;
}
async function toggleKey(b) {
 const block=$("answer"), task=current, version=rendering;
 if(!block.hidden){
  block.hidden=true;
  b.innerHTML=icon("eye")+"Показать ответ";b.setAttribute("aria-expanded","false");
  return;
 }
 b.disabled=true;b.textContent="Загружаем…";
 try{
  const k=await getKey(task);
  if(version!==rendering)return;
  const title=k.ans_kind.includes("Критерии")||task.task_type==="эссе"?"Критерии оценивания":"Ответ и решение";
  block.innerHTML=`<h3>${title}</h3>${formattedAnswer(k,task)}${gallery(k.images,true)}${link(k.answers_url,k.pdf_answer_pages,"Ключ в PDF")}`;
  block.hidden=false;b.innerHTML=icon("eye")+"Скрыть ответ";b.setAttribute("aria-expanded","true");
  if(block.getBoundingClientRect().bottom>innerHeight)b.scrollIntoView({block:"start",behavior:"smooth"});
 }catch{
  b.innerHTML=icon("eye")+"Показать ответ";
  notify("Ключ не загрузился. Повторите попытку.");
 }finally{b.disabled=false;}
}
function move(t,remember=true){
 if(!t)return;
 if(remember&&current&&current!==t&&selection.includes(current))historyStack.push(current);
 current=t;mode="task";render();topOfDesk();
}
function modal(title,content,zoom=false){
 $("dialog").className=zoom?"lightbox":"";
 $("modal").innerHTML=`<div class="line"><h2 id="modalHeading">${title}</h2>${action("close","","icon","close",'aria-label="Закрыть"')}</div>`+content;
 $("dialog").showModal();
}
function info(){
 modal("Как заниматься",`<p>Подберите задания по теме, типу, классу и сложности. В строке поиска можно указать слово из задания или регион. Для поиска по всем полям сначала сбросьте фильтры.</p><p>Запишите решение и откройте ответ для самопроверки. Сравните с ключом и отметьте задание решённым. Уровень сложности ориентировочный.</p><p>Черновики, избранное и отметки сохраняются только в этом браузере. В приватном режиме они могут исчезнуть при закрытии окна.</p><p>В тренажёре представлены отобранные задания. В разделе «Варианты» доступны оригинальные PDF. Текст и разметка могут содержать ошибки, особенно в таблицах и сканах. При сомнениях сверьтесь с оригиналом.</p>`);
}
function section(name){
 tab=name;reset();
 $("filters").classList.remove("open");
 document.querySelector('[data-act="filters"]').setAttribute("aria-expanded","false");
 window.scrollTo(0,0);
}
$("dialog").onclick=e=>{if(e.target===$("dialog"))$("dialog").close();};
document.addEventListener("click",e=>{
 const button=e.target.closest("[data-tab],[data-act]");
 if(!button)return;
 const {act,v,tab:destination}=button.dataset;
 if(act==="dark"){palette(!document.documentElement.classList.contains("dark"));store("dark",document.documentElement.classList.contains("dark"));return;}
 if(act==="info"){info();return;}
 if(act==="close"){$("dialog").close();return;}
 if(!all.length)return;
 if(destination){section(destination);return;}
 const n=selection.length, at=selection.indexOf(current);
 switch(act){
  case "home":section("trainer");break;
  case "grade":grade=v;filter(true);break;
  case "reset":reset();break;
  case "filters":button.setAttribute("aria-expanded",$("filters").classList.toggle("open"));break;
  case "mode":
   if(mode==="task"){page=Math.floor(at/pageSize);mode="list";render();topOfDesk();}
   else move(selection.slice(page*pageSize,(page+1)*pageSize).includes(current)?current:selection[page*pageSize]);
   break;
  case "open":move(selection[Number(v)]);break;
  case "variants":mode="list";variant="";historyStack=[];filter(false);topOfDesk();break;
  case "batch":variant=groups[Number(v)][0].tasks_url;current=null;mode="task";historyStack=[];filter(false);topOfDesk();break;
  case "pageprev":page--;render();topOfDesk();break;
  case "pagenext":page++;render();topOfDesk();break;
  case "prev":move(historyStack.pop()||selection[at-1],false);break;
  case "next":move(selection[(at+1)%n]);break;
  case "random":move(selection[(at+1+Math.floor(Math.random()*(n-1)))%n]);break;
  case "answer":toggleKey(button);break;
  case "done":
  case "save":{
   const favorite=act==="save", set=favorite?saved:done, id=current.task_id, add=!set.has(id);
   if(add)set.add(id);else set.delete(id);
   store(favorite?"saved":"done",[...set]);
   notify(favorite?(add?"Добавлено в избранное":"Удалено из избранного"):(add?"Задание отмечено решённым":"Отметка снята"));
   if((favorite&&tab==="saved")||(!favorite&&$("unseen").checked)){
    historyStack=[];current=selection[at+1]||selection[at-1];filter(false);
   }else if(favorite){
    button.outerHTML=favButton(current);$("favs").textContent=saved.size||"";
   }else{
    button.innerHTML=icon("check")+(add?"Решено":"Отметить решённым");button.classList.toggle("marked",add);button.setAttribute("aria-pressed",add);
   }
   break;
  }
  case "zoom":modal("Изображение",`<div class="zoom" data-act="scale"><img src="${media(v)}" alt="Увеличенное изображение"></div>`,true);break;
  case "scale":button.classList.toggle("full");break;
 }
});
document.addEventListener("error",e=>{
 if(e.target.matches?.(".thumb img")){
  const btn=e.target.closest(".thumb");btn.disabled=true;btn.textContent="Изображение не открылось. См. PDF.";
 }
},true);
request("data/tasks.json").then(data=>{all=data;setup();}).catch(error=>{
 console.error(error);
 $("content").innerHTML='<div class="card empty">Банк не загрузился. Обновите страницу или проверьте соединение.</div>';
});
