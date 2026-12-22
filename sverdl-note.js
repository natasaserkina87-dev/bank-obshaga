/* Sverdlovsk, municipal, 2025/26 — official regional operator errata. */
(()=>{
  const source = 'https://zsfond.ru/vsosh/municzipalnyj-etap/obshhestvoznanie-municzipalnyj-etap/#:~:text=Просим%20учесть%20изменения';
  const notice = '<a href="'+source+'" target="_blank" rel="noopener noreferrer">Официальное уточнение организатора</a>';
  const previous = formattedAnswer;
  formattedAnswer = function(k, t) {
    const html = previous(k, t);
    if (t.task_id === '1fcb0089c6647e3f') {
      const line = '\n8.2. В) ('+notice+').\n';
      if (/\n8\.2\. Г[.)]\n/.test(html)) return html.replace(/\n8\.2\. Г[.)]\n/, line);
      return html.replace(/\n8\.3\.(?= Участие в выборах)/, line+'8.3.');
    }
    if (t.task_id === 'f4e7f9b5bfdd2456') {
      return html.replace('Прибыль 250 фунтов.', 'Прибыль: 260 фунтов ('+notice+').');
    }
    return html;
  };
  const oldBody = body;
  body = function(t) {
    const html = oldBody(t);
    if (t.task_id !== 'b90984b321adbd5d') return html;
    const clarification = '<div class="copy">Уточнение организатора: на схеме кроссворда по горизонтали номера 14 и 17 перепутаны. Ответ на вопрос 14 вписывайте в строку 17, на вопрос 17 — в строку 14. '+notice+'.</div>';
    return html.includes('<div class="gallery') ? html.replace('<div class="gallery', clarification+'<div class="gallery') : clarification+html;
  };
})();
