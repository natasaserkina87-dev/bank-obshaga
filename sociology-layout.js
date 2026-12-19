/* Layout of the proverbs exercise. Original statements, illustrations, answers and scoring are preserved. */
(()=>{
 const id="e04175be385419c5", fullScan="65c29bcbb2878ced5b32";
 const body0=body, answer0=formattedAnswer;
 const proverbs=[
  "Не сиди сложа руки, так не будет и скуки",
  "Не за своё дело не берись, а за своим — не ленись",
  "Мир освещается солнцем, а человек знанием",
  "У нашего молодца нет забавам конца",
  "Азбука — к мудрости ступенька",
  "Больше дела, меньше слов"
 ];
 body=function(t){
  if(t.task_id!==id)return body0(t);
  return readable("Установите соответствие между видами деятельности человека и пословицами, поговорками о них. Свой ответ внесите в таблицу.")+
   '<section><h3>Виды деятельности</h3><ul style="list-style:none;padding-left:0"><li>А) Труд</li><li>Б) Ученье</li><li>В) Игра</li></ul></section>'+
   '<section><h3>Пословицы и поговорки</h3><ol>'+proverbs.map(p=>'<li>«'+esc(p)+'».</li>').join('')+'</ol></section>'+
   '<section><h3>Иллюстрации к заданию</h3>'+gallery(t.images.filter(x=>x!==fullScan),false,["Рис. А","Рис. Б"])
    .replace(/(Увеличить · иллюстрация |Иллюстрация )([12])"/g,(_,p,n)=>p+(n==="1"?"А":"Б")+'"')+'</section>'+
   readable("За каждый правильный ответ — 1 балл.");
 };
 formattedAnswer=function(k,t){
  if(t.task_id!==id)return answer0(k,t);
  return gridTable(["Вид деятельности","Номера пословиц"],[["А","1, 2, 6"],["Б","3, 5"],["В","4"]])+
   readable("За каждый правильный ответ — 1 балл.");
 };
})();
