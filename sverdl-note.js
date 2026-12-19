/* Sverdlovsk, municipal, grade 10, 2025/26 — preserve the official answer. */
(()=>{
  const previous = formattedAnswer;
  formattedAnswer = function(k, t) {
    const html = previous(k, t);
    if (t.task_id !== "1fcb0089c6647e3f") return html;
    const note = "8.2. Г) (предположительно, В).";
    if (/\n8\.2\. Г[.)]\n/.test(html)) return html.replace(/\n8\.2\. Г[.)]\n/, "\n" + note + "\n");
    return html.replace(/\n8\.3\.(?= Участие в выборах)/, "\n" + note + "\n8.3.");
  };
})();
