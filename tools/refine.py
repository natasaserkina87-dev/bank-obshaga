"""Editorial corrections keyed by stable task ID. Preserve both PDF links."""
import json
import re
from pathlib import Path


def load(name):
    return json.loads(Path(__file__).with_name(name + ".json").read_text(encoding="utf-8"))


FURNITURE = set(load("furniture"))
MINUTES = load("minutes")
GRIDS = load("grids")
TABLES = load("tables")
PLAIN = {"65b6e619d2e2d9bf", "8829c5a18a5a581f", "b63645013ad879ab", "65bfd54a67ae0cbd",
         "4861b2c9ff34a800", "f09022ebf4d7ab8f", "e1881d72a804a6a8"}
# Exact forms found in the templates, including those in the middle of prose.
HEADERS = [
    r"^Муниципальный этап, Обществознание\. \d{4}-\d{4}\. \d+ класс$",
    r"^(?:\d{1,2} класс\n)?Муниципальный этап по обществознанию\nВологодская область$",
    r"^(?:\d{1,2}\n)?(?:Всероссийская олимпиада школьников по обществознанию\n)?(?:\d+–\d+ уч\. г\. )?Муниципальный этап(?: +\d+/\d+ учебный год\n\d+-\d+ класс|\. \d+ класс\.| – \d{4})$",
    r"^(?:\d+\n)?МУНИЦИПАЛЬНЫЙ ЭТАП\nОБЩЕСТВОЗНАНИЕ\nШифр участника _+$",
    r"^(?:ВСЕРОССИЙСКАЯ\nОЛИМПИАДА\nШКОЛЬНИКОВ\nПО\n)?ОБЩЕ(?:-\n)?СТВОЗНАНИЮ МУНИЦИПАЛЬНЫЙ ЭТАП$",
    r"^\(МУНИЦИПАЛЬНЫЙ ЭТАП\)$",
    r"^ШИФР УЧАСТНИКА “M__пп”_+$",
    r"^(?:Члены жюри:[ _,]*\n)?Код/шифр участника *\d+$",
    r"^(?:[-–—‒] *\d+ *[-–—‒]\n)?Не забу(?:дьте|вайте) перенести (?:Ваши )?ответы в бланк ответов[!.]*(?:\n[-–—‒] *\d+ *[-–—‒])?$",
    r"^(?:Внесите свои ответы|Ответ запишите|Запишите ответы) в бланк ответов\.?$",
    r"^Время на выполнение заданий [-–—] \d+ минут\.?$",
    r"^(?:Максимальный балл за работу [-–—] \d+ баллов\n)?Желаем успехов!$",
    r"(?:Максимальное кол-во баллов:\s*)?(?:Лист(?: \d+(?: из \d+)?)?\s*)?"
    r"Муниципальный этап(?:\s+Всероссийской олимпиады(?: школьников\s+в \d{4}-\d{4} учебном году)?)?\s+"
    r"Предмет\s+Класс\s+Дата\s+Время начала\s+Время окончания\s+обществознание\s+"
    r"(?:\d{1,2}\s+\d\d\.\d\d\.\d{4}\s+\d\d[.:]\d\d\s+\d\d[.:]\d\d|"
    r"\d\d\.\d\d\.\d{4}\s+\d\d[.:]\d\d\s+\d\d[.:]\d\d\s+\d{1,2}\b)",
    r"^Лист \d+(?: из \d+)?$",
    r"(?:В С \{\} Ш\s+)?МУНИЦИПАЛЬНЫЙ ЭТАП\s+БЛАНК ОТВЕТОВ \(дополнительный\)\s+"
    r"Лист №\s*\d+\s+Код\s+Предмет\s+участника\s+ВНИМАНИЕ!\s+"
    r"Все бланки записи \(включая дополнительные\) необходимо сдать организаторам\.",
    r"ВСЕРОССИЙСКАЯ ОЛИМПИАДА ШКОЛЬНИКОВ ПО ОБЩЕСТВОЗНАНИЮ МУНИЦИПАЛЬНЫЙ ЭТАП 2024-2025 УЧЕБНЫЙ ГОД",
    r"^(?:\d{1,2}\n)?Муниципальный этап(?:\nОбществознание)?\n\d{1,2}(?:[-–]\d{1,2})?\s+класс(?:ы)?"
    r"(?:\n(?:шифр(?: участника)? *)?_+)?$",
    r"^(?:\d{1,2}\n)?Муниципальный этап \(Ростовская область\)$",
    r"^(?:Максимальное кол-во баллов:|Максимальный балл\s*[-–—:]\s*\d+\.?)$",
    r"^(?:Лист(?: \d+(?: из \d+)?)?\s*)?Муниципальный этап(?:\s+Всероссийской олимпиады(?: школьников\s+в \d{4}-\d{4} учебном году)?)?$",
    r"^(?:ЧАСТЬ [12]\.?|Муниципальный этап|Шифр(?: участника)? *_+)\s*\Z",
]
HEADERS = [re.compile(s, re.M | re.I) for s in HEADERS]


def compact(s):
    return " ".join(s.split())


def clean(s, blanks=False, question=False):
    s = s.translate(str.maketrans("«»\xa0", "“” ")).replace("\xad", "")
    for pattern in HEADERS:
        s = pattern.sub("", s)
    if question:
        s = re.sub(r"(?mi)^Ответ[.:] *_+[.]? *(?=За кажд|Точное совпадение|Максимум)", "", s)
        s = re.sub(r"(?mi)^(?:Ответ[.:] *)?_{7,}[ .]*$", "", s) if not blanks else s
        s = re.sub(r"(?im)^Ответ на вопрос *: *_{5,}[ .]*$", "", s)
        s = re.sub(r"(?im)^(?:Ответ\s*:\s*_{3,}|_{36,})[ .]*$", "", s)
        s = re.sub(r"(?i)\nОтвет\s*:?\s*\Z", "", s)
    s = re.sub(r"(?m)^[ \t]*\.[ \t]*$", "", s)
    return re.sub(r"\n{3,}", "\n\n", s).strip()


def match(q, intro, headings, left, right):
    q.update(task_type="соответствия", type_group="Тесты")
    q["pairs"] = dict(intro=intro, headings=headings, left=left, right=right)
    q["text"] = "\n".join([intro, headings[0], *left, headings[1], *right])


def refine(q, a):
    tid = q["task_id"]
    if q["tasks_url"] in MINUTES:
        q["minutes"] = MINUTES[q["tasks_url"]]
    for field in ("text", "context_text"):
        s = clean(q[field], q["task_type"] == "пропуски_слов", True)
        if s or not q[field]:
            q[field] = s
    a["answer_text"] = clean(a["answer_text"]) or a["answer_text"]
    if tid in PLAIN:
        q["images"], a["images"] = [], []
    if tid in TABLES:
        match(q, **TABLES[tid])
    if tid == "b217f25e6f863ab9":
        s = q["text"].split("\nА\nБ\nВ\n")[0]
        right = re.findall(r"(?m)^[1-5]\. [^\n]+", s)
        s = re.sub(r"(?m)^[1-5]\. [^\n]+", "", s)
        parts = re.split(r"(?m)^(?=[АБВГДЕЖ]\))", s)
        assert len(parts) == 8 and len(right) == 5
        match(q, compact(parts[0]).split("задачу. ")[-1], ["Ситуации", "Виды ответственности"],
              [compact(p) for p in parts[1:]], right)
        a["answer_text"] = "А — 2, Б — 1, В — 5, Г — 4, Д — 2, Е — 3, Ж — 1."
        a["images"] = []
    elif tid == "b564947456cefab4":
        match(q, "Установите соответствие между государственным органом (или должностным лицом) и его функцией.",
              ["Органы и должностные лица", "Функции"],
              ["А. Государственная Дума", "Б. Правительство", "В. Президент", "Г. Совет Федерации", "Д. Государственный Совет"],
              ["1. назначает референдум", "2. утверждает изменения границ между субъектами РФ",
               "3. анализирует практики государственного и муниципального управления, разрабатывает предложения по их совершенствованию",
               "4. осуществляет управление федеральной собственностью",
               "5. назначает на должность Председателя Центрального Банка, объявляет амнистию"])
        a["answer_text"] = "А — 5, Б — 4, В — 1, Г — 2, Д — 3."
        a["images"] = []
    elif tid == "8829c5a18a5a581f":
        options = q["text"].split("Утверждения: ")[1].replace("; ", ".\n")
        q["text"] = ("Выберите верные утверждения, исходя из двух посылок.\n\n"
                     "Ни один гаврик не искусствовед.\nНекоторые гаврики являются мозгошмыгами.\n\n" + options)
        q["pdf_task_pages"] = "2"
    elif tid == "e1881d72a804a6a8":
        intro, passage = q["text"].replace("\nЕ. Шварц\n", "\n").split("\n“Вот", 1)
        q["text"] = intro.removeprefix("10. ") + "\n\n“Вот " + compact(passage)
        q.update(pdf_task_pages="6", theme="Духовная сфера")
        a["answer_text"] = "Время."
    elif tid in {"24c3cbada402ec2d", "5d2053def92fae88"}:
        s = q["text"].split("задачу.\n")[-1]
        q["text"] = "\n\n".join(compact(p) for p in re.split(r"\n(?=Ваша задача|Государственный|Налоговая политика)", s))
    elif "Гугенхайма висит портрет" in q["text"]:
        q["text"] = compact(re.sub(r"^[^\n]*\n(?=В музее)", "", q["text"]))
        q["text"] = q["text"].replace("с тёмно-зелёном", "в тёмно-зелёном")
        q["images"], a["images"] = [], []
    elif tid == "f076f66b2cc6d5ba":
        q.update(task_type="последовательность", theme="Право", type_group="Тесты", images=[])
        q["text"] = ("Расположите стадии законодательного процесса последовательно, начиная с 1.\n\n"
                     "А. Рассмотрение и одобрение закона в Совете Федерации\nБ. Разработка законопроекта\n"
                     "В. Рассмотрение и принятие законопроекта в Государственной Думе\nГ. Вступление принятого закона в силу\n"
                     "Д. Опубликование закона\nЕ. Подписание закона Президентом РФ")
        a.update(answer_text="Б → В → А → Е → Д → Г.", images=[])
    elif tid == "864a3083db90b1ed":
        q["text"] = q["text"].split("\nА\nБ\nВ\nГ\nД\nЕ\n")[0]
        a["answer_text"] = "А — 8, Б — 3, В — 5, Г — 7, Д — 9, Е — 1."
    elif tid == "1a8e9e7486b46ea5":
        q["text"] = q["text"].split("\nОтвет: 4")[0].replace("В.? (выберите верный ответ, обоснуйте свою позицию)", "В.\nВыберите верный ответ, обоснуйте свою позицию.")
        q["images"] = []
    elif tid == "a980d3389369daa1":
        q["text"] = re.sub(r"\nЗа каждый верный выбор 2.*?\n2\. Выберите", "\n2. Выберите", q["text"], flags=re.S).split("\nТочное совпадение")[0].replace("утверждению\nА.", "утверждению А.")
        a["answer_text"] = "1. Утверждения 5 и 7.\n2. Утверждение 8."
    if tid in GRIDS:
        for obj, role, field in [(q, "tasks", "pdf_task_pages"), (a, "answers", "pdf_answer_pages")]:
            p, image = GRIDS[tid][role]
            obj["images"] = [image]
            obj[field] = ",".join(map(str, sorted({p, *map(int, obj[field].split(","))}))) if role == "tasks" else str(p)
        q["text"] = re.split(r"\n(?:По 1 баллу за каждое верное слово|(?:\d+\s+){5,})", q["text"])[0].strip().removesuffix("Ответ:").strip()
        a["answer_text"] = "Заполненная сетка кроссворда"
