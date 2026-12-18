"""Build both launch modes from the same sources. Python 3.9+, stdlib."""
import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def bundle(static):
    tracks = ["data:audio/mpeg;base64," +
              base64.b64encode((ROOT / f"{i}.mp3").read_bytes()).decode("ascii")
              for i in range(4)]
    modules = ["qr", "art", "model", "audio", "views", "tools", "account", "control"]
    scripts = ";\n".join(read(f"{name}.js") for name in modules)
    flags = f"const STATIC_DEMO={json.dumps(static)};\n"
    resources = "const icons=" + read("icons.json") + ",sources=" + json.dumps(tracks)
    licenses = "/*\n" + read("LUCIDE.txt") + read("QR-LICENSE.txt") + "\n*/\n"
    js = licenses + flags + resources + ";\n" + scripts
    page = read("head.html").replace("/*STYLE*/", read("style.css"))
    return page.replace("/*SCRIPT*/", js.replace("</script", "<\\/script"))


if __name__ == "__main__":
    for dest, static in [(ROOT, False), (ROOT.parent / "docs", True)]:
        dest.mkdir(exist_ok=True)
        (dest / "index.html").write_bytes(bundle(static).encode("utf-8"))
