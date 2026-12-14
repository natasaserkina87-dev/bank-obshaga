"use strict";
function evaluateQuiz(q,values){
 let offset=0,score=0;
 const matches=[];
 for(const [,rows,key] of q.blocks){
  const submitted=values.slice(offset,offset+rows.length);
  offset+=rows.length;
  const ok=key.map((v,i)=>v===submitted[i]);
  matches.push(...ok);
  const hits=submitted.filter((v,i)=>v&&key[i]).length;
  const picked=submitted.filter(Boolean).length, required=key.filter(Boolean).length;
  const wrong=ok.filter(v=>!v).length;
  if(q.scale)score=q.scale[key.length-wrong];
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
 const hint=q.rule==="limited"?"За верную отметку даётся 1 балл. Если отметок больше, чем верных вариантов, за этот пункт будет 0.":
 q.rule==="penalty"?"За лишнюю отметку снимается 1 балл."+(q.limit<q.blocks[0][1].length?" Больше "+q.limit+" отметок — 0 баллов.":""):
 q.rule==="positions"?"Каждый верно отмеченный или оставленный пустым вариант даёт 1 балл.":
 q.rule==="exact"?"Засчитывается только точный набор в каждом пункте.":yn?"Впишите «да» или «нет» в каждой строке.":"Отметьте подходящие варианты.";
 const blocks=q.blocks.map(([head,rows],j)=>`<fieldset><legend>${q.kind==="multi"?(j+1)+". ":""}${esc(head)}</legend>
 ${rows.map((row,i)=>`<label class="quizrow">${yn?`<span>${i+1}.</span>`:'<input type="checkbox">'}<span>${esc(row)}</span>${yn?`<input type="text" list="yes-no" aria-label="Ответ ${i+1}" placeholder="Да/Нет" autocomplete="off">`:""}<b></b></label>`).join("")}</fieldset>`).join("");
 const context=t.context_text?'<div class="copy">'+esc(prose(t.context_text))+'</div>':"";
 return `<div class="quiz" id="quiz">${context}${gallery(t.images)}
 <div class="line"><strong>${q.training||q.rule==="limited"?"Тренировочная шкала":"Автопроверка"}</strong><strong>Максимум баллов — ${q.max}</strong></div>
 <p>${hint}</p>${blocks}<datalist id="yes-no"><option value="Да"><option value="Нет"></datalist>
 <div class="row"><button id="checkQuiz" class="primary">Проверить ответ</button><button id="clearQuiz" class="outline">Заново</button></div>
 <div role="status" id="quizResult"></div></div>`;
}
function attachQuiz(t){
 const q=quizzes[t.task_id],yn=q.kind==="yn",id="draft.quiz."+t.task_id;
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
  box.textContent="Баллы — "+score.toLocaleString("ru")+" из "+q.max+" · "+(matches.every(Boolean)?"Всё верно!":"Ошибок — "+matches.filter(m=>!m).length);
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
 <details><summary>Как мы считали</summary>Берём карточки с учётом фильтров. Считаем типы по разметке банка и упоминания фамилий по словарю в условиях, включая варианты ответа. Однофамильцы и пропуски возможны. Одинаковые задания из разных вариантов могут повторяться. Частота в банке не предсказывает следующий тур.</details></section>`;
 $("discipline").onchange=e=>{subject=e.target.value;statsView()};
 $("category").onchange=e=>{category=e.target.value;statsView()};
 document.querySelectorAll("[data-set]").forEach(b=>b.onclick=()=>{
  focusSet=sets[Number(b.dataset.set)];tab="trainer";filter(true);mode="list";render();topOfDesk();
 });
}
