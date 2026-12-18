"""Optional local regression checks. Run: python smoke.py (Python stdlib)."""
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.request import urlopen, Request
from urllib.error import HTTPError
from pathlib import Path
import json
import server

with TemporaryDirectory() as folder:
    server.DB = str(Path(folder) / 'test.db')
    server.urls = ['http://192.168.1.5:8766/']
    with server.database() as db:
        db.executescript(server.SCHEMA)
    http = server.ThreadingHTTPServer(('127.0.0.1',0), server.Handler)
    Thread(target=http.serve_forever,daemon=True).start()
    base = 'http://127.0.0.1:%d' % http.server_port
    def call(path, **data):
        req = Request(base + '/api/' + path, data=json.dumps(data).encode(),
                              headers={'Content-Type':'application/json'})
        with urlopen(req,timeout=4) as response:
            return json.load(response)
    try:
        assert urlopen(base).read() == (server.BASE / 'index.html').read_bytes()
        assert server.urls[0].encode() in urlopen(base+'/connect').read()
        key = 'd' * 32
        assert call('bind',device=key)['expires']==0
        token = call('order',device=key)['token']
        try:
            call('confirm',device='e'*32,token=token)
            raise AssertionError('unrelated device accepted')
        except HTTPError as err:
            assert err.code==400
        with urlopen(base+'/activate/'+token, data=b'') as page:
            assert page.status==200
        until = call('bind',device=key)['expires']
        assert until > 0
        assert call('confirm',device=key,token=token)['expires']==until
        assert call('expire',device=key)['expires']==0
        assert call('bind',device=key)['expires']==0
        print('PASS: bundled page, pairing, device ownership, activation, replay, expiry.')
    finally:
        http.shutdown()
        http.server_close()
