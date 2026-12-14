"""Streamlit entry point. The same interface also runs from a static web server."""
from pathlib import Path
import base64

import streamlit as st
from streamlit.components.v1 import html

STATIC = Path(__file__).resolve().parent / "static"
st.set_page_config(page_title="Общага · Тренажёр ВсОШ", page_icon="🐶", layout="wide",
                   initial_sidebar_state="collapsed")


@st.cache_resource
def frontend() -> str:
    # Streamlit marks scripts and CSS in app/static as text/plain. Embed the
    # trusted assets here and fetch only data and images via the static route.
    def read(name):
        return (STATIC / name).read_text(encoding="utf-8")

    def inline(name, mime):
        data = base64.b64encode((STATIC / name).read_bytes()).decode("ascii")
        return f"data:{mime};base64,{data}"

    css = read("font.css") + read("style.css")
    for subset in ("latin", "cyrillic"):
        path = f"fonts/{subset}.woff2"
        css = css.replace(path, inline(path, "font/woff2"))
    page = read("index.html").replace("puppy.svg", inline("puppy.svg", "image/svg+xml"))
    for path in ("study.jpg", "night.jpg"):
        page = page.replace(path, inline(path, "image/jpeg"))
    page = page.replace('<link rel="stylesheet" href="font.css">', '<base href="./app/static/">')
    page = page.replace('<link rel="stylesheet" href="style.css?v=5">', f"<style>{css}</style>")
    page = page.replace('<script defer src="app.js?v=5"></script>', "")
    return page.replace("</body>", f"<script>{read('app.js')}</script></body>")


if not (STATIC / "data/tasks.json").is_file() or not st.get_option("server.enableStaticServing"):
    st.error("Проверьте папку static и запустите Streamlit из корня проекта с .streamlit/config.toml.")
    st.stop()

st.markdown("""
<style>
header[data-testid='stHeader'], #MainMenu, footer, [data-testid='stToolbar'] {display:none!important}
.block-container, [data-testid='stMainBlockContainer'] {padding:0!important; max-width:none!important}
[data-testid="stElementContainer"]:has(iframe), [data-testid="element-container"]:has(iframe),
iframe[title="streamlit.components.v1.html"], iframe[srcdoc] {
    position:fixed!important; inset:0!important; width:100%!important; height:100dvh!important;
    border:0!important; z-index:2;
}
</style>""", unsafe_allow_html=True)
html(frontend(), height=940, scrolling=True)
