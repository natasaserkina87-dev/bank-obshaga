import streamlit as st
import pandas as pd
import re
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity

st.set_page_config(page_title="Банк заданий ВсОШ", layout="wide")

# --- ДИЗАЙН ---
st.markdown("""
<style>
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Inter:wght@400;500;600&display=swap');
    #MainMenu {visibility: hidden;}
    footer {visibility: hidden;}
    .stApp { background-color: #F8F6F0; color: #2B2B2B !important; }
    [data-testid="stSidebar"] { background-color: #F8F6F0; border-right: 1px solid #E0DCD3; }
    [data-testid="stSidebar"] h1, [data-testid="stSidebar"] h2, [data-testid="stSidebar"] h3,
    [data-testid="stSidebar"] label, [data-testid="stSidebar"] .stMarkdown p { color: #2B2B2B !important; }
    div[data-baseweb="select"] > div { background-color: #333333 !important; border: 1px solid #555 !important; }
    div[data-baseweb="select"] span { color: #FFFFFF !important; }
    h1, h2, h3 { font-family: 'Playfair Display', serif !important; color: #2B2B2B !important; }
    p, span, div { font-family: 'Inter', sans-serif; }
    .content-card {
        background-color: #FFFFFF; padding: 40px; border: 1px solid #E0DCD3; border-radius: 8px;
        margin-bottom: 24px; font-size: 17px; line-height: 1.7; color: #2B2B2B !important;
    }
    .answer-card {
        background-color: #F2F2F2; padding: 40px; border: 1px solid #D1D1D1; border-radius: 8px;
        margin-top: 24px; font-size: 17px; line-height: 1.7; color: #2B2B2B !important;
    }
    .stButton>button {
        background-color: #2B2B2B; color: #FFFFFF; border-radius: 4px; padding: 10px 24px;
        font-weight: 600; border: none; transition: 0.2s; width: 100%;
    }
    .stButton>button:hover { background-color: #000000; }
</style>
""", unsafe_allow_html=True)

st.title("Банк заданий по обществознанию")
st.markdown("<p style='color: #5A5A5A; font-size: 18px;'>Интерактивная база данных олимпиадных заданий ВсОШ.</p>", unsafe_allow_html=True)

# --- ФУНКЦИИ ---
def format_text(text):
    if not isinstance(text, str): return ""
    return text.replace("\n", "<br>")

def sort_classes(c):
    try:
        num = int(re.search(r'\d+', str(c)).group())
        return -num
    except:
        return 0

@st.cache_data
def load_data():
    try:
        df_tasks = pd.read_csv("FINAL_SLICED_TYPES.csv")
        image_pattern = r'(?i)(изображени|картин|фотографи|рисунок|схем|иллюстраци|портрет|классифицируйте)'
        df_tasks = df_tasks[~df_tasks["text"].str.contains(image_pattern, na=False)].dropna(subset=["text"])
    except:
        df_tasks = pd.DataFrame()
    try:
        df_variants = pd.read_csv("FULL_VARIANTS_WITH_ANSWERS.csv")
        df_variants.columns = df_variants.columns.str.strip()
        if 'classes' not in df_variants.columns and 'class' in df_variants.columns:
            df_variants = df_variants.rename(columns={'class': 'classes'})
    except:
        df_variants = pd.DataFrame()
    return df_tasks, df_variants

df_tasks, df_variants = load_data()

if df_tasks.empty and df_variants.empty:
    st.error("Файлы с данными не найдены.")
    st.stop()

st.sidebar.header("Режим работы")
mode = st.sidebar.radio("Выберите режим", ["Тренажер", "Просмотр полных вариантов", "Поиск по заданиям"])

# ==========================================
# РЕЖИМ 1: ТРЕНАЖЕР
# ==========================================
if mode == "Тренажер":
    if df_tasks.empty:
        st.warning("Файл с заданиями пуст.")
    else:
        st.sidebar.subheader("Фильтры")
        raw_classes = df_tasks["classes"].dropna().astype(str).unique()
        classes = sorted(raw_classes, key=sort_classes)
        selected_year = st.sidebar.selectbox("Год", ["Все"] + sorted(df_tasks["year"].dropna().astype(str).unique(), reverse=True))
        selected_class = st.sidebar.selectbox("Класс", ["Все"] + classes)
        selected_type = st.sidebar.selectbox("Тип задания", ["Все"] + sorted(df_tasks["task_type"].dropna().unique()))
        
        filtered = df_tasks.copy()
        if selected_year != "Все": filtered = filtered[filtered["year"].astype(str) == selected_year]
        if selected_class != "Все": filtered = filtered[filtered["classes"].astype(str) == selected_class]
        if selected_type != "Все": filtered = filtered[filtered["task_type"] == selected_type]
            
        if filtered.empty:
            st.info("По выбранным фильтрам заданий не найдено.")
        else:
            if "history" not in st.session_state:
                st.session_state.history = []
            if "current_task_idx" not in st.session_state or st.session_state.get("last_filter") != (selected_year, selected_class, selected_type):
                st.session_state.current_task_idx = filtered.sample(1).index[0]
                st.session_state.last_filter = (selected_year, selected_class, selected_type)
                st.session_state.show_answer = False
                st.session_state.history = [st.session_state.current_task_idx]
            
            task = df_tasks.loc[st.session_state.current_task_idx]
            st.subheader(f"Задание {task['number']} ({task['year']}, {task['classes']} класс)")
            st.markdown(f"<p style='color: #5A5A5A; font-weight: 600;'>Тип: {task['task_type']}</p>", unsafe_allow_html=True)
            st.markdown(f'<div class="content-card">{format_text(task["text"])}</div>', unsafe_allow_html=True)
            
            col1, col2, col3 = st.columns(3)
            with col1:
                if st.button("← НАЗАД"):
                    if len(st.session_state.history) > 1:
                        st.session_state.history.pop()
                        st.session_state.current_task_idx = st.session_state.history[-1]
                        st.session_state.show_answer = False
                        st.rerun()
            with col2:
                if st.button("ПОКАЗАТЬ ОТВЕТ"):
                    st.session_state.show_answer = not st.session_state.get("show_answer", False)
            with col3:
                if st.button("СЛЕДУЮЩЕЕ →"):
                    new_idx = filtered.sample(1).index[0]
                    st.session_state.history.append(new_idx)
                    st.session_state.current_task_idx = new_idx
                    st.session_state.show_answer = False
                    st.rerun()
                    
            if st.session_state.get("show_answer", False):
                st.markdown(f'<div class="answer-card"><b>ОТВЕТ:</b><br><br>{format_text(task["answer_text"])}</div>', unsafe_allow_html=True)
                st.markdown(f"[PDF с заданиями]({task.get('tasks_url', '')}) | [PDF с ответами]({task.get('answers_url', '')})")

# ==========================================
# РЕЖИМ 2: ПОЛНЫЕ ВАРИАНТЫ
# ==========================================
elif mode == "Просмотр полных вариантов":
    if df_variants.empty:
        st.warning("Файл с вариантами пуст.")
    else:
        col1, col2 = st.columns(2)
        with col1:
            years_var = sorted(df_variants["year"].dropna().astype(str).unique(), reverse=True)
            selected_year_var = st.selectbox("Выберите год", years_var)
        with col2:
            raw_classes_var = df_variants["classes"].dropna().astype(str).unique()
            classes_var = sorted(raw_classes_var, key=sort_classes)
            selected_class_var = st.selectbox("Выберите класс", classes_var)
        
        variants_list = df_variants[df_variants["year"].astype(str) == selected_year_var]
        if variants_list.empty:
            st.info("Для выбранного года нет вариантов.")
        else:
            variant = variants_list[variants_list["classes"].astype(str) == selected_class_var]
            if variant.empty:
                st.info("Вариант с такими параметрами не найден.")
            else:
                v = variant.iloc[0]
                st.subheader(f"Вариант: {v['year']}, {v['classes']} класс")
                st.markdown(f"[PDF с заданиями]({v.get('tasks_url', '')}) | [PDF с ответами]({v.get('answers_url', '')})")
                
                col1, col2 = st.columns(2)
                with col1:
                    st.markdown("### ЗАДАНИЯ")
                    st.markdown(f'<div class="content-card">{format_text(v.get("full_tasks_text", "Текст не найден"))}</div>', unsafe_allow_html=True)
                with col2:
                    st.markdown("### ОТВЕТЫ И КРИТЕРИИ")
                    if "show_variant_answer" not in st.session_state:
                        st.session_state.show_variant_answer = False
                    if st.button("ПОКАЗАТЬ/СКРЫТЬ ОТВЕТЫ"):
                        st.session_state.show_variant_answer = not st.session_state.show_variant_answer
                    if st.session_state.show_variant_answer:
                        st.markdown(f'<div class="answer-card">{format_text(v.get("full_answers_text", "Ответы не найдены"))}</div>', unsafe_allow_html=True)
                    else:
                        st.info("Ответы скрыты. Нажмите кнопку выше, чтобы показать их.")

# ПОИСК
elif mode == "Поиск по заданиям":
    if df_tasks.empty:
        st.warning("Файл с заданиями пуст.")
    else:
        st.sidebar.subheader("Параметры поиска")
        search_query = st.sidebar.text_input("Введите запрос:", placeholder="Например: президент, налоги...")
        search_type = st.sidebar.radio("Тип поиска:", ["Обычный (по словам)", "Умный (по смыслу)"])
        
        if search_query:
            with st.spinner("Ищем..."):
                if search_type == "Обычный (по словам)":
                    mask = df_tasks["text"].str.contains(search_query, case=False, na=False)
                    results = df_tasks[mask]
                else:
                    try:
                        from sentence_transformers import SentenceTransformer
                        model = SentenceTransformer('cointegrated/rubert-tiny2')
                        query_emb = model.encode([search_query])
                        task_embs = model.encode(df_tasks["text"].tolist())
                        similarities = cosine_similarity(query_emb, task_embs)[0]
                        top_indices = np.argsort(similarities)[-20:][::-1]
                        results = df_tasks.iloc[top_indices]
                    except Exception as e:
                        st.error(f"Ошибка умного поиска: {e}")
                        results = pd.DataFrame()
                
                if not results.empty:
                    st.write(f"Найдено заданий: {len(results)}")
                    for idx, row in results.head(10).iterrows():
                        with st.expander(f"Задание {row['number']} ({row['year']}, {row['classes']} класс) — {row['task_type']}"):
                            st.markdown(format_text(row["text"]), unsafe_allow_html=True)
                            st.markdown(f"**Ответ:** {format_text(row['answer_text'])}")
                else:
                    st.info("По вашему запросу ничего не найдено.")
        else:
            st.info("Введите запрос в боковом меню, чтобы начать поиск.")
