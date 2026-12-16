"use strict";
function evaluateQuiz(q,values){
 if(q.kind==="cells")return evaluateCells(q,values);
 let offset=0,score=0,correct=0;
 const matches=[];
 for(const [,rows,key] of q.blocks){
  const submitted=values.slice(offset,offset+rows.length);
  offset+=rows.length;
  const ok=key.map((v,i)=>v===submitted[i]);
  matches.push(...ok);
  const hits=submitted.filter((v,i)=>v&&key[i]).length;
  const picked=submitted.filter(Boolean).length, required=key.filter(Boolean).length;
  const wrong=ok.filter(v=>!v).length;
  if(q.rule==="linear"){
   correct+=q.kind==="yn"?key.length-wrong:Number(!wrong);
   score=q.scale?q.scale[correct]:q.max*correct/(q.kind==="yn"?key.length:q.blocks.length);
  }else if(q.scale)score=q.scale[key.length-wrong];
  else if(q.rule==="positions")score=key.length-wrong;
  else if(q.rule==="penalty")score=picked>q.limit?0:Math.max(0,hits*q.max/required-(picked-hits));
  else if(q.rule==="limited")score+=picked>required?0:hits;
  else if(q.rule==="partial")score+=!wrong?2:hits&&picked===hits?1:0;
  else if(q.rule==="one")score+=Math.max(0,2-wrong);
  else if(!wrong)score+=q.kind==="multi"?1:q.max;
 }
 return {score,matches};
}
function quizView(t){
 const q=quizzes[t.task_id],yn=q.kind==="yn";
 if(q.kind==="cells")return cellsView(t,q);
 const hint=q.rule==="limited"?"За верную отметку даётся 1 балл. Если отметок больше, чем верных вариантов, за этот пункт будет 0.":
 q.rule==="penalty"?"За лишнюю отметку снимается 1 балл."+(q.limit<q.blocks[0][1].length?" Больше "+q.limit+" отметок дают 0 баллов.":""):
 q.rule==="positions"?"Каждый верно отмеченный или оставленный пустым вариант даёт 1 балл.":
 q.rule==="exact"?"Засчитывается только точный набор в каждом пункте.":yn?"Впишите «да» или «нет» в каждой строке.":"Отметьте подходящие варианты.";
 const blocks=q.blocks.map(([head,rows],j)=>`<fieldset><legend>${q.kind==="multi"?(j+1)+". ":""}${esc(head)}</legend>
 ${rows.map((row,i)=>`<label class="quizrow">${yn?`<span>${i+1}.</span>`:'<input type="checkbox">'}<span>${esc(row)}</span>${yn?`<input type="text" list="yes-no" aria-label="Ответ ${i+1}" placeholder="Да/Нет" autocomplete="off">`:""}<b></b></label>`).join("")}</fieldset>`).join("");
 const context=t.context_text?'<div class="copy">'+esc(prose(t.context_text))+'</div>':"";
 return `<div class="quiz" id="quiz">${context}${gallery(t.images)}
 <div class="line"><strong>${q.training||q.rule==="limited"?"Тренировочная шкала":"Автопроверка"}</strong><strong>Максимум баллов · <span data-maximum></span></strong></div>
 <p>${hint} ${esc(q.note)}</p>${blocks}<datalist id="yes-no"><option value="Да"><option value="Нет"></datalist>
 <div class="row"><button id="checkQuiz" class="primary">Проверить ответ</button><button id="clearQuiz" class="outline">Заново</button></div>
 <div role="status" id="quizResult"></div></div>`;
}
function attachQuiz(t){
 const q=quizzes[t.task_id],yn=q.kind==="yn",id="draft.quiz."+t.task_id;
 const maximum=$("quiz").querySelector("[data-maximum]");
 if(!Number.isFinite(q.max) || q.max<0){
  maximum.textContent="не указан";
  $("quiz").querySelectorAll("button,input,select").forEach(control=>control.disabled=true);
  return;
 }
 maximum.textContent=q.max.toLocaleString("ru",{maximumFractionDigits:20});
 if(q.kind==="cells")return attachCells(q,id);
 const fields=[...$("quiz").querySelectorAll("input")];
 const values=()=>fields.map(el=>yn?el.value:el.checked);
 const old=read(id,[]);
 fields.forEach((el,i)=>{
  if(yn)el.value=old?.[i]||"";else el.checked=!!old?.[i];
  el.oninput=()=>store(id,values());
 });
 $("clearQuiz").onclick=()=>{store(id,[]);render();topOfDesk()};
 $("checkQuiz").onclick=()=>{
  const vals=values().map(v=>yn?norm(v):v),box=$("quizResult");
  const invalid=yn?vals.findIndex(v=>!["да","нет"].includes(v)):-1;
  if(invalid>=0){box.textContent="В строке "+(invalid+1)+" нужен ответ «да» или «нет».";fields[invalid].focus();return}
  if(!yn&&!vals.some(Boolean)&&q.blocks.some(b=>b[2].some(Boolean))){box.textContent="Сначала отметьте варианты ответа.";return}
  const submitted=vals.map(v=>yn?v==="да":v);
  const {score,matches}=evaluateQuiz(q,submitted);
  fields.forEach((el,i)=>{
   el.disabled=true;
   const label=el.closest("label");
   label.classList.add(matches[i]?"right":"wrong");
   label.querySelector("b").textContent=matches[i]?"✓ Верно":yn?"✗ "+(submitted[i]?"Нет":"Да"):submitted[i]?"✗ Лишнее":"✗ Пропущено";
  });
  box.textContent="Баллы · "+score.toLocaleString("ru")+" из "+q.max+" · "+(matches.every(Boolean)?"Всё верно!":"Ошибок · "+matches.filter(m=>!m).length);
  $("checkQuiz").disabled=true;
  box.scrollIntoView({block:"nearest"});
 };
}
let focusSet=null,subject="",category="Правовые задачи";
function statsView(){
 $("heading").textContent="Что спрашивают?";
 $("subtitle").textContent="Частые темы и авторы · "+total(all.length);
 $("toolbar").innerHTML=`<span class="count">В выборке · ${total(selection.length)}</span>`;
 const byType=selection.filter(t=>t.type_group===category);
 const allowed=subject?disciplines[subject].split(" "):null;
 const authorRows={},typeRows={};
 for(const t of selection)for(const name of mentions[t.task_id]||[]){
  if(!allowed||allowed.includes(name))(authorRows[name]??=[]).push(t);
 }
 for(const t of byType)(typeRows[typeName(t.task_type)]??=[]).push(t);
 const sets=[];
 function rank(rows){
  const order=Object.entries(rows).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0],"ru"));
  return order.slice(0,10).map(([name,items])=>{
   const index=sets.push({name,ids:new Set(items.map(x=>x.task_id))})-1;
   return `<button class="statbar" data-set="${index}" style="--pct:${100*items.length/order[0][1].length}%"><span>${esc(name)}</span><strong>${items.length} ↗</strong></button>`
  }).join("")||"<p>Совпадений нет. Попробуйте снять часть фильтров.</p>";
 }
 const opts=(list,value)=>list.map(n=>`<option ${value===n?"selected":""}>${esc(n)}</option>`).join("");
 $("content").innerHTML=`<section class="card task insights">
 <h2>Кого упоминают в заданиях</h2>
 <label class="field">Дисциплина<select id="discipline"><option value="">Все дисциплины</option>${opts(Object.keys(disciplines),subject)}</select></label>
 <p>Нажмите на фамилию, чтобы открыть задания. Каждую карточку считаем один раз для каждого автора.</p>${rank(authorRows)}
 </section><section class="card task insights"><h2>Что чаще дают в этой группе</h2>
 <label class="field">Группа заданий<select id="category">${opts([...new Set(all.map(t=>t.type_group))].sort(),category)}</select></label>
 <p>Всего в группе · ${total(byType.length)}</p>${rank(typeRows)}
 <p>Изначально целью Наташиного проекта было провести количественный анализ текстов на основе олимпиадных заданий ВсОШ по обществознанию 2020-2025 для выявления трендов, и результаты этого анализа вы можете видеть в этой вкладке!) А весь остальной сайт - это побочный результат, который мы решили доработать для вас с любовью. Поэтому поступайте по лю(БВИ), ваши Наташа (Наташе больше всех спасибо) и Соня! Мы старались &lt;3</p></section>`;
 $("discipline").onchange=e=>{subject=e.target.value;statsView()};
 $("category").onchange=e=>{category=e.target.value;statsView()};
 document.querySelectorAll("[data-set]").forEach(b=>b.onclick=()=>{
  focusSet=sets[Number(b.dataset.set)];tab="trainer";filter(true);mode="list";render();topOfDesk();
 });
}

function expected(q,i){
 const s=q.values[i],opts=q.options[i];
 if(!opts.length)return s.split("/");
 if(opts.includes(s))return [s];
 return s.includes(",")?s.split(",").filter(Boolean):[...s];
}
function cleanAnswer(v){
 return norm(v).replace(/[.,;:!?\s-]+$/g,"").replace(/\s+/g," ");
}
function matchesText(v,k){
 const s=cleanAnswer(v),answer=cleanAnswer(k);
 if(s===answer)return true;
 if(!/^[a-zа-я0-9,]+$/i.test(answer)||answer.length>5&&!answer.includes(","))return false;
 const similar=x=>x.replace(/[aceopx]/g,c=>"асеорх"["aceopx".indexOf(c)]);
 if(answer.includes(","))return s.split(/[,;\s]+/).sort().join()===answer.split(",").sort().join();
 const compact=similar(s.replace(/[\s,;.-]/g,""));
 return /^\d+$/.test(answer)?compact===answer:[...compact].sort().join("")===[...similar(answer)].sort().join("");
}
function evaluateCells(q,values){
 const matches=q.values.map((_,i)=>{
  const key=expected(q,i),v=values[i];
  return q.options[i].length?Array.isArray(v)&&v.length===key.length&&key.every(k=>v.includes(k)):
   typeof v==="string"&&key.some(k=>matchesText(v,k));
 });
 if(q.distinct){
  const [a,b]=q.distinct;
  if(matches[a]&&matches[b]&&cleanAnswer(values[a])===cleanAnswer(values[b]))matches[b]=false;
 }
 const hits=matches.filter(Boolean).length;
 return {matches,score:q.scale?q.scale[hits]:hits*q.max/matches.length};
}
function cellsView(t,q){
 const rows=q.labels.map((label,i)=>{
  const opts=q.options[i],yn=["да","нет"].includes(q.values[i]);
  const field=opts.length?opts.map(s=>`<label class="choice"><input type="checkbox" value="${esc(s)}" aria-label="${esc(label+" · "+s)}">${esc(s.length===1?s.toUpperCase():s)}</label>`).join(""):
  `<input type="text" autocomplete="off" aria-label="Ответ ${esc(label)}" placeholder="${yn?"Да/Нет":"Ваш ответ"}" ${yn?'list="yes-no"':""}>`;
  return `<tr data-cell><th scope="row">${esc(label)}</th><td><div class="answers">${field}</div><b></b></td></tr>`;
 }).join("");
 const hint=q.options.some(o=>o.length)?"Отметьте варианты для каждого пункта.":"Впишите ответы по порядку. Несколько букв или номеров в одной строке можно разделять запятыми.";
 return `<div class="prompt">${body(t)}</div><div class="quiz" id="quiz">
 <div class="line"><strong>Тренировочная шкала</strong><strong>Максимум баллов · <span data-maximum></span></strong></div>
 <p>${hint} ${esc(q.note)}</p>
 <div class="table-wrap"><table class="gridtable response"><thead><tr><th scope="col">Пункт</th><th scope="col">Ваш ответ</th></tr></thead><tbody>${rows}</tbody></table></div>
 <datalist id="yes-no"><option value="Да"><option value="Нет"></datalist>
 <div class="row"><button id="checkQuiz" class="primary">Проверить ответ</button><button id="clearQuiz" class="outline">Заново</button></div><div role="status" id="quizResult"></div></div>`;
}
function attachCells(q,id){
 const rows=[...$("quiz").querySelectorAll("[data-cell]")];
 const fields=rows.map(r=>[...r.querySelectorAll("input")]);
 const values=()=>fields.map((group,i)=>q.options[i].length?group.filter(f=>f.checked).map(f=>f.value):group[0].value);
 const saved=read(id,[]);
 fields.forEach((group,i)=>group.forEach(f=>{
  if(f.type==="checkbox")f.checked=Array.isArray(saved[i])&&saved[i].includes(f.value);
  else f.value=typeof saved[i]==="string"?saved[i]:"";
  f.oninput=()=>store(id,values());
 }));
 $("clearQuiz").onclick=()=>{store(id,[]);render();topOfDesk()};
 $("checkQuiz").onclick=()=>{
  const vals=values(),box=$("quizResult");
  const missing=vals.findIndex(v=>Array.isArray(v)?!v.length:!v.trim());
  if(missing>=0){box.textContent="Заполните пункт "+q.labels[missing]+".";fields[missing][0].focus();return}
  const {score,matches}=evaluateCells(q,vals);
  rows.forEach((r,i)=>{
   const key=expected(q,i);
   r.classList.add(matches[i]?"right":"wrong");
   r.querySelector("b").textContent=matches[i]?"✓ Верно":"✗ Ответ · "+key.join(q.options[i].length?", ":" или ");
   fields[i].forEach(f=>{
    f.disabled=true;
    if(f.type==="checkbox"&&(f.checked||key.includes(f.value))){
     f.closest("label").classList.add(f.checked&&key.includes(f.value)?"right":"wrong");
    }
   });
  });
  box.textContent="Баллы · "+score.toLocaleString("ru",{maximumFractionDigits:2})+" из "+q.max+" · "+(matches.every(Boolean)?"Всё верно!":"Ошибок · "+matches.filter(m=>!m).length);
  $("checkQuiz").disabled=true;
  box.scrollIntoView({block:"nearest"});
 };
}
