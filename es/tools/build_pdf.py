"""pdf/ 폴더의 PDF를 다시 만듭니다. js/data.js 나 js/course/ 내용을 바꾼 뒤 실행하세요.

    pip install playwright && playwright install chromium
    python tools/build_pdf.py
"""
import functools, http.server, json, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
# 인터넷 없이 만들 때: PRETENDARD=<npm pretendard 패키지 폴더>
LOCAL = os.environ.get("PRETENDARD")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


CHECK = """()=>[...document.querySelectorAll('.pg')].flatMap((p,i)=>{
 const r=p.getBoundingClientRect(),f=p.querySelector('.ft');if(!f)return[];
 const lim=f.getBoundingClientRect().top-r.top;let m=0,x=0;
 p.querySelectorAll('*').forEach(e=>{if(e.closest('.ft,.ix'))return;const q=e.getBoundingClientRect();m=Math.max(m,q.bottom-r.top);x=Math.max(x,q.right-r.left)});
 return m>lim+1||x>r.width-50?[[i+1,Math.round(m-lim),Math.round(x)]]:[]})"""


def main():
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{srv.server_port}/print.html?p="
    out = ROOT / "pdf"
    out.mkdir(exist_ok=True)
    jobs = {"full": "spanish-full", "words": "spanish-words", "alpha": "spanish-alphabet", "card": "spanish-card"}
    jobs.update({str(n): f"day-{n:02d}" for n in range(1, 29)})
    jobs.update({f"c{n}": f"ch-{n:02d}" for n in range(1, 45)})
    jobs.update({"cwords": "course-words", "course": "course-full"})
    only = sys.argv[1:]
    maps = {}
    bad = False
    with sync_playwright() as p:
        b = p.chromium.launch()
        g = b.new_page()
        if LOCAL:
            g.route("**/npm/pretendard@1.3.9/**", lambda r: r.fulfill(path=LOCAL + r.request.url.split("pretendard@1.3.9")[1]))
        for k, name in jobs.items():
            if only and k not in only:
                continue
            g.goto(base + k)
            m = g.evaluate("make()")
            if m:
                maps[k[1:]] = m
            if not g.evaluate("[...document.fonts].some(f=>/Pretendard/.test(f.family)&&f.status==='loaded')"):
                sys.exit("Pretendard 글꼴을 불러오지 못했습니다.")
            over = g.evaluate(CHECK)
            if over:
                bad = True
                print("넘침", k, over)
            g.pdf(path=str(out / f"{name}.pdf"), prefer_css_page_size=True, print_background=True, outline=k == "full", tagged=k == "full")
        b.close()
    if len(maps) == 44:  # 사이트가 과 하나만 뽑아 저장할 때 쓰는 쪽 번호표
        (ROOT / "js" / "pages.js").write_text("const CPAGES=" + json.dumps(maps, separators=(",", ":")) + ";\n")
    srv.shutdown()
    print("완료:", len(jobs), "개")
    sys.exit(1 if bad else 0)


main()
