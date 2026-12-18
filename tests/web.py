"""Optional browser QA. Run from repository root with Python Playwright and Chromium."""
import os
import shutil
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def check(page, url):
    errors = []
    page.on("pageerror", lambda e: errors.append(e.message))
    page.set_default_timeout(5500)
    page.goto(url)
    page.wait_for_selector(".petBtn")
    for width, height in [(320,568),(360,800),(390,844),(430,932),(768,1024),
                          (844,390),(1024,768),(1280,720),(1366,768),(1440,900)]:
        page.set_viewport_size({"width":width,"height":height})
        for i in range(3):
            page.locator(f'nav [data-act="tab:{i}"]').click()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        print(f'layout OK {width} x {height}')
    for width, height in [(1366,768),(390,844)]:
        page.set_viewport_size({"width":width,"height":height})
        def click(key):
            page.locator(f'[data-act="{key}"]:visible').first.click()
        click('tab:0')
        click('play')
        page.wait_for_function('audio.currentTime>0 && !audio.paused')
        click('tab:1')
        assert page.evaluate('playing()')
        click('book')
        click('draw')
        assert page.evaluate('lastDraw>=0')
        click('close')
        click('tab:2')
        click('drawer')
        click('shareDemo')
        assert page.locator('.qr svg').count()==1
        assert page.evaluate('shareAddress()')==url
        click('close')
        click('tab:0')
        click('play')
        page.wait_for_function('audio.paused')
        print(f'controls OK {width} x {height}')
    click('do:water')
    click('finish:water')
    assert page.evaluate('s.level===2 && s.energy===90')
    page.reload()
    page.wait_for_selector('.petBtn')
    assert page.evaluate('has("water") && s.level===2 && s.energy===90')
    click('tasks')
    click('do:water')
    assert not page.locator('[data-act="finish:water"]').count()
    assert not errors, errors
    print('PASS: modal navigation, sound, QR, growth, persistence and duplicate prevention')


if __name__=='__main__':
    handler=partial(SimpleHTTPRequestHandler,directory=str(ROOT))
    with ThreadingHTTPServer(('127.0.0.1',0), handler) as local, sync_playwright() as pw:
        threading.Thread(target=local.serve_forever,daemon=True).start()
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
        try:
            check(browser.new_page(),f'http://127.0.0.1:{local.server_port}/docs/')
        finally:
            browser.close()
            local.shutdown()
