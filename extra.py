"""Reviewed keys and structured task layouts. Indices refer to the original snapshot only."""
from prepare import d,flat,split,a
import json,re,hashlib
from pathlib import Path
assert hashlib.sha256(Path('data/tasks.json').read_bytes()).hexdigest()=='9544ffb0e2eb5fc8d4a8bc7cb9f8957972f361525385aa4517413da2c7067c18'
keys=json.load(open('keys.json'))
abc='абвгдежзиклмнопрстуфхцчшщэюя'
def grouped(prefix,sizes):
    return [f'{prefix}{j+1} · {k+1}' for j,n in enumerate(sizes) for k in range(n)]
labels={
 216:['А','Б','В','Лишний'],289:[v+' · '+k for v in 'АБВГДЕ' for k in ['цивилизация','символ']]+['10.2 · '+v for v in 'АБВГ'],
 875:grouped('3.',[4,4]),1090:['9.1 · Выражение','9.2 · Есть различие?','9.3 · Метод 1','9.3 · Метод 2'],
 1548:grouped('2.',[3]*4),1565:["1","2","3","4"],
 1712:grouped('5.',[4,4,3,4]),1919:grouped('2.',[2,2,3,3]),1942:['А','Б','В','Картина'],
 2435:list('АБВГД')+['Наука','Экономика'],2443:grouped('',[4,2,2,3]),2954:grouped('',[2,2,4,3]),
 3011:['10']+[f'11 · {k}' for k in range(1,7)],3013:['I','II','III'],3064:['Экономика','Социальная сфера','Политика','Духовная сфера'],
 3365:['Уголовная','Гражданская','Административная','Дисциплинарная'],
 3551:['Голландская болезнь','Киотский протокол','Парижский клуб','Давосский форум'],
 3626:['1.'+str(k) for k in range(2,11)],3811:grouped('',[2,2,2,4,2]),3846:['1','2','3','6'],
 3861:grouped('4.',[4,4]),4007:['Век','Регион','Процесс'],4087:grouped('',[5,12]),4133:grouped('',[5,2,4,2,4]),
 4333:['6']}
schools='Марксизм Физиократия Меркантилизм Классическая Историческая Кейнсианство Монетаризм Мальтузианство'.split()
for i in (3793,4113,4292,4449,4400):labels[i]=schools
maxima={100:8,132:22,287:16,289:20,503:8,847:14,860:3,949:12,1258:10,1565:16,1579:8,1748:10,1769:3,2047:3,2366:3,2382:8,2598:2,3064:8,3113:6,3301:2,3421:2.5,3522:6,3675:3,3810:10,3811:10,3823:10,4132:10,4133:10,4332:10,4333:2,4334:2}
notes={89:'В ключе нет шестого ответа. Пункт 1.6 восстановлен по смыслу.',132:'В пункте 8 опечатка в ключе. Принято «да».',1090:'Для методов используйте два разных примера из ключа. Обоснования проверьте самостоятельно.',1718:'В ключе пропуск. Соответствие для В восстановлено по смыслу.',2351:'Ответы восстановлены по определениям. В исходном ключе нет таблицы.',3006:'Условие просит два ответа, но по смыслу подходит только один. Проверьте по оригиналу.',3011:'В исходном тексте потеряно выделение. Ответы восстановлены по графикам.',3537:'Ответы восстановлены по смыслу реплик.',3568:'В ключе к 1.4 есть номер 7, но вариантов только шесть. Проверяем доступные варианты.',3626:'В условии отсутствует пункт 1.1. Начните с 1.2.',1565:'В порядке произведений введите номер изображения и букву цитаты вместе. Имена сверьте по ключу.',3662:'Для пропуска введите 0.',4172:'В каждой строке введите номер и букву вместе.'}
for i in (1618,1627,1942,2060,2288,2289,2417,2754,2931,3272,3502,3716,3846,4007,3183,3343,3643,1737):
    notes[i]='Проверяются краткие ответы. Сверьте развёрнутую часть с ключом самостоятельно.'
def unpack(raw):
    s=raw.lstrip('@')
    return s.rstrip('|').split('|') if '|' in s else s.split() if ' ' in s else list(s)
def choices(i,t,v):
    # Extract full option texts when their markers form consecutive runs.
    if i in (2598,3301,3522):
        header,body=t.split('балла\n' if i!=3522 else 'баллов\n',1)[1].split('\n',1)
        return [[header,body.splitlines() if i==2598 else re.split(r'(?<=\.)\n(?=[А-Я])',body)]]
    if i in (3006,3031,3307,3318,3319,3527,3537,3659,3663,3675):
        h,*r=t.split('')
        if len(r)>1:return [[flat(h),list(map(flat,r))]]
    numeric=v[0][0].isdigit()
    pat=r'(\d{1,2})' if numeric else r'([а-я])'
    for suffix in [r'\)',r'\.(?!\d)']:
        markers=list(re.finditer(r'(?i)(?:^|\s)'+pat+suffix,t))
        runs=[]
        for m in markers:
            k=m[1].lower()
            if k in ('1','а'):runs.append([m])
            elif runs and k==(str(len(runs[-1])+1) if numeric else abc[len(runs[-1])]):runs[-1].append(m)
        runs=[r for r in runs if len(r)>=2]
        if len(runs)!=len(v):continue
        groups=[]
        start=0
        for j,r in enumerate(runs):
            end=len(t)
            if j+1<len(runs):
                tail=t[r[-1].end():runs[j+1][0].start()]
                br=list(re.finditer(r'\n\s*(?:\d+\.\d+\.?|\d+\.?|[А-Я][.)])\s+',tail))
                if not br:break
                end=r[-1].end()+br[-1].start()
            rows=[flat(t[m.end():r[k+1].start() if k+1<len(r) else end]) for k,m in enumerate(r)]
            if min(map(len,rows))<2:break
            groups.append([flat(t[start:r[0].start()]),rows])
            start=end
        if len(groups)==len(v):return groups
maxima.update({856:3,859:12,1685:2,2632:12,3319:3,3659:3,3103:6,784:6,177:9,1880:3,1881:3,3031:3,3663:2,1952:26,2219:24,3478:8,1557:28,246:16,372:16,541:16,3537:2,3307:2,3527:3})
labels.update({625:['Адам Смит','Карл Маркс','Джон Кейнс'],1627:['20.1'],1179:['7.'+str(k) for k in range(1,5)]})
for i in [3791,4111,4447]:
    labels[i]=['Рассмотрение','Одобрение','Разработка','Опубликование','Принятие','Подписание']
def selection(s):
    return s.split(',') if ',' in s else list(s.lower())
def build(i,x):
    raw=keys[x['task_id']]
    vals=unpack(raw)
    n=len(vals)
    t=x['text'].strip()
    if i==2632:notes[i]='Впишите буквы стадий по порядку, начиная с самой ранней.'
    if i==89:t=t.replace('..','.').replace('.Государство','. Государство')
    title=labels.get(i,list(abc[:n].upper()) if raw.startswith('@') else list(map(str,range(1,n+1))))
    assert len(title)==n,(i,title,vals)
    yesno=set(vals)<=set(['да','нет'])
    note=notes.get(i,'')
    if yesno and n>1 and i!=3626:
        h,r=split(re.split(r'\n(?:Ответ:|1\s+2\s+3\s+4\b)',t)[0])
        if len(r)==n:
            return dict(kind='yn',max=maxima.get(i,n),blocks=[[h,r,[v=='да' for v in vals]]],training=True,note=note,rule='linear')
    pick=(x['task_type']=='выбор_ответа' or i in [1179,3963]) and i not in (289,625,867,933,1086,1618,1627,1672,2289,2417,2632,2754,2929,3773,3798,3826,4118,4146,4353,4454)
    numbers={864:14,1083:14,1179:4,3013:8,3963:4}
    opts=[]
    for j,s in enumerate(vals):
        letters=bool(re.fullmatch('[а-жзикл]+',s))
        if not pick or (not letters and not re.fullmatch('[0-9,]+',s)) or (i in [251,956,2392,2496,3133,3439,3610,3928,4251,4560] and not letters) or (i==3011 and j>0):
            opts.append([]);continue
        if i in (864,1083):vals[j]=s
        if letters:
            markers=re.findall(r'(?i)(?:^|\s)([а-икл])[.)]',t.lower())
            count=max([abc.index(c)+1 for c in markers+list(s) if c in abc]+[4])
            if i in (2676,3485,3836,4053):count=6
            opts.append(list(abc[:count]))
        else:
            markers=[int(k) for k in re.findall(r'(?:^|\s)(\d{1,2})[.)](?!\d)',t) if int(k)<=12]
            count=numbers.get(i,max(markers+[int(k) for k in selection(s)]+[4]))
            if i in (1557,1952,2219):count=([5,8,11] if i==1557 else [5,5,10])[j]
            if i==3011:count=10
            opts.append(list(map(str,range(1,count+1))))
    groups=choices(i,t,vals) if all(opts) and i not in (864,1083,3013,3963) else None
    if groups and len(groups)==n:
        extracted=[]
        for j,(h,rows) in enumerate(groups):
            options=list(abc[:len(rows)]) if vals[j][0].isalpha() else list(map(str,range(1,len(rows)+1)))
            if not set(selection(vals[j]))<=set(options):break
            extracted.append(options)
        else:
            if all(len(r)>1 for h,r in groups):
                return dict(kind='multi',rule='linear',blocks=[[h,[k.upper()+') '+v for k,v in zip(o,r)],[k in selection(s) for k in o]] for (h,r),o,s in zip(groups,extracted,vals)],max=maxima.get(i,n),training=True,note=note,scale=[0,1,2,2,3,3,4,4,5,5,6] if i==3113 else None)
    for o,v in zip(opts,vals):
        if o:assert set([v] if v in o else selection(v))<=set(o),(i,o,v)
    if i==3013:
        names=['Игнатий Лойола','Франсуа Вольтер','Мартин Лютер','Карл Маркс','Леонардо да Винчи','Адам Смит','Михаил Ломоносов','Джон Локк']
        vals=[names[int(v)-1] for v in vals]
        opts=[names]*3
    if i in [3272,3502,3716]:opts=[['Х','Y']]
    if i==2600:opts=[['вексель','облигация','чек','акция']]*4
    return dict(kind='cells',labels=title,values=vals,options=opts,max=maxima.get(i,n),note=note,
        distinct={1090:[2,3],3011:[1,2]}.get(i),scale=[0,0,1,1,2,2,4,4,5,5,6] if i==3113 else None)
extra={x['task_id']:build(i,x) for i,x in enumerate(d) if x['task_id'] in keys}
if __name__=='__main__':
    from collections import Counter
    print(Counter(q['kind'] for q in extra.values()))
    Path('extra.js').write_text('Object.assign(quizzes,'+json.dumps(extra,ensure_ascii=False)+');\n')
