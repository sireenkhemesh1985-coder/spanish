import json
import os
import re
import subprocess
import threading
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import partial

import streamlit as st
import streamlit.components.v1 as components

st.set_page_config(
    page_title="Español Vivo AI — Natural Spanish Fluency",
    page_icon="public/favicon.svg" if Path("public/favicon.svg").exists() else "🇪🇸",
    layout="wide",
    initial_sidebar_state="collapsed",
)

ROOT_DIR = Path(__file__).parent.resolve()
DIST_DIR = ROOT_DIR / "dist"


def get_gemini_key() -> str:
    try:
        if "GEMINI_API_KEY" in st.secrets:
            return str(st.secrets["GEMINI_API_KEY"]).strip()
    except Exception:
        pass
    return os.environ.get("GEMINI_API_KEY", "").strip()


def ensure_frontend_built() -> bool:
    if (DIST_DIR / "index.html").exists():
        return True
    if not (ROOT_DIR / "package.json").exists():
        return False
    try:
        subprocess.run(["npm", "install"], cwd=str(ROOT_DIR), check=True, capture_output=True)
        subprocess.run(["npm", "run", "build"], cwd=str(ROOT_DIR), check=True, capture_output=True)
        return (DIST_DIR / "index.html").exists()
    except Exception:
        return False


def fetch_bbc_mundo_rss() -> tuple[list[dict], str]:
    try:
        req = urllib.request.Request(
            "https://feeds.bbci.co.uk/mundo/rss.xml",
            headers={"User-Agent": "Mozilla/5.0"},
        )
        with urllib.request.urlopen(req, timeout=5) as resp:
            xml = resp.read().decode("utf-8", errors="ignore")
        blocks = re.findall(r"<item>([\s\S]*?)</item>", xml)[:6]
        articles = []
        for idx, b in enumerate(blocks):
            def extract(tag: str) -> str:
                m = re.search(rf"<{tag}[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/{tag}>", b, re.I)
                return re.sub(r"<[^>]+>", "", m.group(1)).strip() if m else ""

            title = extract("title")
            summary = extract("description")
            url = extract("link")
            pub = extract("pubDate")
            if title and summary:
                articles.append(
                    {
                        "id": f"live_{idx}",
                        "title": title,
                        "summary": summary,
                        "source": "BBC News Mundo",
                        "url": url,
                        "publishedAt": pub,
                        "isLive": True,
                        "category": "Actualidad",
                    }
                )
        if articles:
            return articles, "live"
    except Exception:
        pass

    return [
        {
            "id": "news_offline_1",
            "title": "España impulsa nuevas rutas ferroviarias sostenibles entre ciudades medianas",
            "summary": "El Ministerio de Transportes ha presentado un plan para modernizar las conexiones regionales de tren durante los próximos cinco años.",
            "source": "Español Vivo Curated Digest (Offline Cache)",
            "url": "https://www.rtve.es/noticias/",
            "publishedAt": "",
            "isLive": False,
            "category": "Sociedad",
        }
    ], "offline"


def offline_tutor_reply(message: str, dialect: str = "spain") -> dict:
    lower = message.lower()
    corrections = []
    m = re.search(r"\buna\s+(problema|tema|sistema|programa|idioma|clima)\b", lower)
    if m:
        word = m.group(1)
        corrections.append(
            {
                "original": f"una {word}",
                "corrected": f"un {word}",
                "explanation": f'Nouns of Greek origin ending in -ma like "{word}" are masculine ("un {word}").',
                "category": "gender",
                "isRegionalVariant": False,
            }
        )
    reply = (
        "¡Muy bien expresado! ¿Y tú qué opinas al respecto?"
        if dialect == "spain"
        else "¡Muy bien! ¿Tú qué opinas sobre eso?"
    )
    return {
        "reply": reply,
        "corrections": corrections,
        "usage": {
            "provider": "offline",
            "model": "streamlit-offline-engine",
            "promptTokens": 0,
            "completionTokens": 0,
            "estimatedCostUsd": 0,
        },
    }


def gemini_tutor_reply(payload: dict) -> dict:
    api_key = get_gemini_key()
    msg = payload.get("message", "")
    dialect = payload.get("dialect", "spain")
    if not api_key or payload.get("forceOffline"):
        return offline_tutor_reply(msg, dialect)
    try:
        from google import genai

        client = genai.Client(api_key=api_key)
        level = payload.get("level", "B1")
        lang = payload.get("supportLanguage", "en")
        system_prompt = (
            f"You are Español Vivo AI, a Spanish tutor. Level: {level}, Dialect: {dialect}, "
            f"Support language: {lang}. Return JSON with keys: reply (string), corrections (list), naturalAlternative (string)."
        )
        res = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=msg,
            config={"system_instruction": system_prompt, "response_mime_type": "application/json"},
        )
        parsed = json.loads(res.text or "{}")
        return {
            "reply": parsed.get("reply", "¡Qué interesante! Cuéntame más."),
            "corrections": parsed.get("corrections", []),
            "naturalAlternative": parsed.get("naturalAlternative"),
            "usage": {
                "provider": "gemini",
                "model": "gemini-2.5-flash",
                "promptTokens": 0,
                "completionTokens": 0,
                "estimatedCostUsd": 0,
            },
        }
    except Exception:
        return offline_tutor_reply(msg, dialect)


class AppHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        return

    def do_GET(self):
        if self.path.startswith("/api/health"):
            self._send_json({"ok": True, "geminiConfigured": bool(get_gemini_key())})
            return
        if self.path.startswith("/api/news"):
            offline = "offline=true" in self.path
            if offline:
                self._send_json({"articles": fetch_bbc_mundo_rss()[0], "mode": "offline"})
            else:
                articles, mode = fetch_bbc_mundo_rss()
                self._send_json({"articles": articles, "mode": mode})
            return
        super().do_GET()

    def do_POST(self):
        if self.path == "/api/ai/chat":
            length = int(self.headers.get("Content-Length", 0))
            raw = self.rfile.read(length).decode("utf-8") if length else "{}"
            payload = json.loads(raw)
            self._send_json(gemini_tutor_reply(payload))
            return
        self.send_error(404)

    def _send_json(self, data: dict):
        body = json.dumps(data).encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


@st.cache_resource
def start_embedded_server() -> int | None:
    if not ensure_frontend_built():
        return None
    handler = partial(AppHandler, directory=str(DIST_DIR))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return port


port = start_embedded_server()

if port:
    st.markdown(
        "<style>.block-container{padding-top:0.5rem;padding-bottom:0.5rem;max-width:100%;}</style>",
        unsafe_allow_html=True,
    )
    components.iframe(f"http://127.0.0.1:{port}", height=920, scrolling=True)
else:
    if (ROOT_DIR / "public" / "logo.png").exists():
        st.image(str(ROOT_DIR / "public" / "logo.png"), width=120)
    st.title("Español Vivo AI")
    st.info(
        "Node.js build environment was not found on this host. Add `packages.txt` (nodejs, npm) on Streamlit Community Cloud to serve the full React studio."
    )
    st.markdown(
        "<div style='text-align:center;margin-top:2rem;font-size:12px;'>"
        "<strong>Conceived &amp; Directed by Sireen Khemesh</strong><br/>© All rights reserved"
        "</div>",
        unsafe_allow_html=True,
    )
