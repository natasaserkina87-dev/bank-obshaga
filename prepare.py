"""Generate checked interactions for the gh-pages snapshot. No network or AI."""
import json,re,glob,collections
from pathlib import Path
d=json.load(open('data/tasks.json'))
K={k:v for p in glob.glob('data/key-*.json') for k,v in json.load(open(p)).items()}
def a(x):return K[x['task_id']]['answer_text']
def flat(s):return ' '.join(s.split())
def split(t):
    for pat in [r'\d+\.(\d+)[.)]?(?=\s|[А-Я])',r'(\d+)[.)](?!\d)',r'(\d+)(?=\s)',r'([А-Е])[.)]']:
        markers=list(re.finditer('(?m)^[ \t]*'+pat,t))
        for start,m in enumerate(markers):
            if m[1] not in ('1','А') or not m.start():continue
            ms=[]
            for h in markers[start:]:
                if h[1] not in (str(len(ms)+1),chr(1040+len(ms))):break
                ms.append(h)
            if len(ms)<2:continue
            rows=[flat(t[h.end():ms[j+1].start() if j+1<len(ms) else None])for j,h in enumerate(ms)]
            if min(map(len,rows))<4:continue
            return flat(t[:m.start()]),rows
    return '',[]
def choice(head,rows,correct,maximum,rule='exact',limit=None):
    if not correct or min(correct)<1 or max(correct)>len(rows):return
    return dict(kind='pick',blocks=[[head,rows,[j+1 in correct for j in range(len(rows))]]],max=maximum,rule=rule,limit=limit)
# Key photographs reviewed against their corresponding numbered questions.
scans={'5d4818a7610a3ee67238':'11010','6e3efe24a43eafdea87b':'1110100101','330874529e2062914a08':'1010101001','c6e120b12ae986fb3070':'0111001011'}
def cleanup(t):
    return t.replace('\n1\nОсновы современной теории социальной мобильности были заложены\n0\nПитиримом','\n10\nОсновы современной теории социальной мобильности были заложены\nПитиримом')
def quiz(x):
    k=K[x['task_id']]
    text=cleanup(x['text']).strip()
    if x['task_type'] not in ['данетка','выбор_ответа']:return
    photo=next(iter(k['images']),None)
    if photo in scans:
        h,r=split(text)
        flags=[v=='1' for v in scans[photo]]
        assert len(r)==len(flags)
        return dict(kind='yn',blocks=[[h,r,flags]],max=10,scale=[i*(10//len(flags)) for i in range(len(flags)+1)])
    manual={'c8608175db20b10655cc':[4],'eea1ea9f8f079d52ece8':[1,3],'adb02e13cd3e69e67fa0':[1,2,3,4,5],'51a6a5737889da9edbed':[4],'00b7b934ad0e65857a1f':[1,3,6,7,8,9]}
    if k['images'] and k['images'][0] in manual:
        body=text.split('\n',3)[-1]
        rows=[flat(v) for v in re.split(r'(?<=\.)\n(?=[А-Я])',body)]
        if len(rows) in (5,10):
            return dict(choice(text.splitlines()[2],rows,manual[k['images'][0]],5 if len(rows)==5 else 6,'positions' if len(rows)==5 else 'exact'),training=True)
    key=a(x).lower().strip()
    if not key or 'какое понятие является исключением' in key:return
    key=key.replace('да/нет ','')
    t=re.split(r'(?im)^\s*(?:ответ[ы]?[.:]?\s*$|1\s+2\s+3\s+4\s+5\b|1\.1\.?\s+1\.2\.?\s+1\.3\.?\s+1\.4)',text)[0]
    h,r=split(t)
    if not r:h,r=split(text)
    if not r:return
    n=len(r)
    r[-1]=re.split(r' (?:Критерии оценки:|Всего за задание|Максимум за задание|Максимальное количество баллов|2\.1 2\.2 2\.3|По 1 баллу за каждый)',r[-1])[0]
    score=flat(key+' '+h.lower())
    vals=re.findall(r'(?m)^\s*((?:да|нет)(?:[ \t]+(?:да|нет))*)[ \t]*[.,]?[ \t]*$',key)
    vals=' '.join(vals).split()
    if not vals and ('истинност' in score or 'верност' in score):
        vals=re.findall(r'(?m)\b(нет|да)[.]? *$',key.replace('да/нет',''))
    if not vals and 'нет' in h.lower():
        signs=re.findall(r'(?m)^([+–-]) *$',key)
        if signs:vals=['да' if v=='+' else 'нет' for v in signs]
    if len(vals)==n:
        scale=list(range(n+1))
        if 'наличие ошибки' in score and '2 балла' in score and n==3:scale=[0,0,0,2]
        elif 'за 10 правильных ответов' in score and '7 баллов' in score and n==10:scale=[max(i-3,0) for i in scale]
        elif 'по 2 балла за каждый верный ответ' in score or 'по 2 балла за каждый правильный ответ' in score or ('всего 20 баллов' in score and n==10):scale=[i*2 for i in scale]
        elif '0,5 бал' in score or '0.5 бал' in score:scale=[i/2 for i in scale]
        elif '8 ответов 6 баллов' in score and n==8:scale=[0,0,1,1,2,3,4,5,6]
        elif re.search('10[-–]11 вопросов 5 баллов',score) and n==12:scale=[i//2 for i in scale]
        elif 'за неверный ответ – 0 баллов' in score and 'максимальная оценка за правильно выполненное задание' in score:scale=[0]*n+[n]
        else:
            mx=re.findall(r'(?:всего|максим\w*|итого)[^\d]{0,32}(\d+)\s*бал',score)
            if mx and any(int(m)!=n for m in mx):return
        pick='выберите' in h.lower() and 'нет' not in h.lower()
        return dict(kind='pick' if pick else 'yn',blocks=[[h,r,[v=='да' for v in vals]]],max=scale[-1],scale=scale,training='бал' not in score or ('всего 20 баллов' in score and n==10))
    if 'Ответ: 1, 4.' in a(x) and 'штраф 1 балл, но не менее' in score and n==5:return choice(h,r,[1,4],2,'penalty',5)
    if x['task_type']!='выбор_ответа':return
    digits=re.search(r'(?m)^ответ[ы]?:\s*(\d+(?:, *\d+)*)\.?\s*$',key)
    if digits and 'выбер' in h.lower():
        good=list(map(int,digits[1].split(',')))
        if 'невыбранное' in score:return choice(h,r,good,n,'positions')
        if 'точное совпадение' in score:return choice(h,r,good,1)
        if 'штраф' in score and '2 балла' in score and len(good)<=2:
            lim=re.search(r'больше (\d+)',score)
            return choice(h,r,good,2,'penalty',int(lim[1]) if lim else n)
        if 'функциях политической элиты' in h and len(good)==3:return choice(h,r,good,3,'limited',3)
    letters=re.findall(r'(?m)^([а-ж](?:,? *[а-ж])*)[ \t]*$',key)
    embedded=re.findall(r'ответ: *([а-ж]+) *\(1 балл',key)
    if len(embedded)==n:letters=embedded
    if len(letters)!=n or not re.search(r'(?:1 *бал|по одному бал)',score):return
    blocks=[]
    for row,ans in zip(r,letters):
        tokens=re.split(r'(?<!\w)([а-жА-Ж])[.)]\s*',row)
        names=''.join(tokens[1::2]).lower()
        if len(names)<2 or names!='абвгдеж'[:len(names)] or not set(re.sub('[, ]','',ans))<=set(names):return
        blocks.append([tokens[0], [l+') '+v for l,v in zip(tokens[1::2],tokens[2::2])],[l in ans for l in names]])
    mx=re.findall(r'(?:всего|максим\w*|итого)[^\d]{0,32}(\d+)\s*бал',score)
    maximum=int(mx[0]) if mx else n
    rule='exact'
    if maximum!=n:
        if maximum==sum(sum(b[2]) for b in blocks):rule='limited'
        elif maximum==n*2 and 'частично заполненный' in score:rule='partial'
        elif maximum==n*2 and 'одной ошибкой' in score:rule='one'
        else:return
    return dict(kind='multi',blocks=blocks,max=maximum,rule=rule)
if __name__=='__main__':
    repairs={}
    for x in d:
        before=x['text']
        key=a(x)
        cut=r'(?i)\n(?:Раздел [IVX]+\.\s*(?:Философия|Политика|Экономика|Право|Социология)|Оценка за работу\nЗадание\n1\n2[\s\S]*)\s*$'
        text=cleanup(re.sub(cut,'',before))
        ans=re.sub(cut,'',key)
        if 'Какое понятие является исключением' in ans and x['task_type']=='данетка' and 'Да/Нет' in ans:
            ans='Ответы к утверждениям\n'+ans[ans.index('По 1 баллу'):]
        if '1,2,4,7' in ans and 'суждения о мышлении' in text and '7)' not in text.split('1.4.')[-1]:
            ans='Внимание! В ключе к 1.4 есть № 7, в условии шесть вариантов. Сверьте оригинал PDF.\n'+ans
        photo=next(iter(K[x['task_id']]['images']),None)
        if photo in scans:
            ans='Ответ по снимку ключа\n'+'\n'.join(str(j+1)+'. '+('Да' if v=='1' else 'Нет') for j,v in enumerate(scans[photo]))
        fix={}
        if text!=before:fix['text']=text
        if key!=ans:fix['answer_text']=ans
        if fix:repairs[x['task_id']]=fix
    print('repairs',len(repairs),sum('text' in v for v in repairs.values()),sum('answer_text' in v for v in repairs.values()))
    Q={x['task_id']:q for x in d if (q:=quiz(x))}
    print(collections.Counter(q['kind'] for q in Q.values()),sum(q.get('training',False) for q in Q.values()))
    Path('quizzes.js').write_text('const quizzes='+json.dumps(Q,ensure_ascii=False,indent=None)+';\nconst repairs='+json.dumps(repairs,ensure_ascii=False)+';\n')

people={
'Философия':'Сократ Платон Аристотель Эпикур Августин Аквинский Бэкон Декарт Спиноза Лейбниц Юм Кант Гегель Ницше Шопенгауэр Сартр Камю Гуссерль Хайдеггер Фуко Поппер Кун Витгенштейн Фейербах Бердяев',
'Социология':'Маркс Энгельс Конт Дюркгейм Вебер Спенсер Зиммель Сорокин Парсонс Мертон Бурдьё Гофман Мид Гидденс Бауман Белл Кастельс Бергер',
'Политология':'Макиавелли Гоббс Локк Руссо Монтескьё Токвиль Даль Моска Парето Михельс Истон Алмонд Хантингтон Фукуяма Ролз Арендт',
'Экономика':'Смит Рикардо Кейнс Маршалл Фридман Хайек Шумпетер Мальтус Коуз Самуэльсон Веблен Менгер',
'Психология':'Фрейд Юнг Маслоу Выготский Леонтьев Павлов Фромм Пиаже'}
def analyze(data):
    for x in data:
        t=' '.join(x['text'].lower().replace('ё','е').split())
        x['names']=[]
        for field,names in people.items():
            for name in names.split():
                stem={'Аквинский':'аквинск','Выготский':'выготск','Макиавелли':'мак[ки]+авелли','Дюркгейм':'дюркгейм|дюркг[еэ]йм','Хайек':'ха[йе]ек'}.get(name,name.lower().replace('ё','е'))
                if re.search(r'\b(?:'+stem+r')(?:а|у|ом|е|ого|ому|ий|им)?\b',t):
                    if name=='Сорокин' and 'Сорокин Петр' in x['text']:continue
                    if name=='Платон' and re.search(r'Платон (?:Иван|Петр|Алекс)',x['text']):continue
                    x['names'].append(name)

if __name__=='__main__':
    analyze(d)
    names={x['task_id']:x['names'] for x in d if x['names']}
    with open('quizzes.js','a') as f:
        f.write('const disciplines='+json.dumps(people,ensure_ascii=False)+';\nconst mentions='+json.dumps(names,ensure_ascii=False)+';\n')
    print(collections.Counter(n for v in names.values() for n in v).most_common(10))
