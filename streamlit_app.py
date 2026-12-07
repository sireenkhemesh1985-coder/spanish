"""Streamlit Community Cloud entry point for Español Vivo AI.

The React/Vite studio is prebuilt into ./static (committed to the repo) and served
by Streamlit's own static file server (enabled in .streamlit/config.toml), so the
browser loads it from the same origin as the Streamlit app. No Node.js is needed
at runtime. All learning data lives in the visitor's browser (IndexedDB).
"""
from pathlib import Path

import streamlit as st
import streamlit.components.v1 as components

ROOT = Path(__file__).parent
st.set_page_config(
    page_title="Español Vivo AI — Natural Spanish Fluency",
    page_icon=str(ROOT / "static" / "favicon.svg") if (ROOT / "static" / "favicon.svg").exists() else "🇪🇸",
    layout="wide",
    initial_sidebar_state="collapsed",
)

st.markdown(
    """
    <style>
      header[data-testid="stHeader"], footer {display:none;}
      .block-container {padding: 0 !important; max-width: 100% !important;}
    </style>
    """,
    unsafe_allow_html=True,
)

if (ROOT / "static" / "index.html").exists():
    # Relative URL: resolved against the Streamlit app origin -> /app/static/index.html
    components.iframe("app/static/index.html", height=1000, scrolling=True)
else:
    st.error("Prebuilt app bundle not found in ./static. Run `npm run build:streamlit` and commit the `static/` folder.")
    st.markdown("**Conceived & Directed by Sireen Khemesh**  \n© All rights reserved")
