"""Mimo demonstration server. Python 3.9+, standard library only."""
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
import argparse, json, os, re, secrets, socket, sqlite3, time, webbrowser, threading, ipaddress
from pathlib import Path
from urllib.parse import urlsplit
BASE=Path(__file__).resolve().parent
SCHEMA='CREATE TABLE IF NOT EXISTS devices(device TEXT PRIMARY KEY,expires INTEGER);CREATE TABLE IF NOT EXISTS orders(token TEXT PRIMARY KEY,device TEXT,expires INTEGER,paid INTEGER);'
KEY=r'[0-9a-f]{32}'
def code(s):
    if not isinstance(s,str) or not re.fullmatch(KEY,s):raise ValueError('invalid key')
    return s
def commit(db,token,clock,device=None):
    # The one-time token only approves its own demo order. It never accesses a profile.
    row=db.execute('SELECT device,expires,paid FROM orders WHERE token=?',(token,)).fetchone()
    if not row or (device and row[0]!=device) or row[1]<clock:raise ValueError('Invalid or expired demo order')
    if not row[2]:
        db.execute('UPDATE devices SET expires=? WHERE device=?',(clock+365*86400000,row[0]))
        db.execute('UPDATE orders SET paid=1 WHERE token=?',(token,))
    return db.execute('SELECT expires FROM devices WHERE device=?',(row[0],)).fetchone()[0]
def page(title,body):
    return f'''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Mimo · {title}</title><style>body{{min-height:93svh;display:grid;place-items:center;color:#302649;background:#f3f0ff;font:16px/1.6 system-ui}}main{{width:min(80%,420px);text-align:center;padding:26px;border-radius:24px;background:white}}button,a{{display:block;box-sizing:border-box;width:100%;padding:14px;margin-top:16px;background:#7658e7;color:white;border-radius:14px;border:0;text-decoration:none;font-size:16px}}svg{{width:min(100%,240px);height:auto}}p{{overflow-wrap:anywhere}}</style><main><b>Mimo</b><h2>{title}</h2>{body}</main></html>'''
def database():
    return sqlite3.connect(DB,timeout=6)
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def reply(self,data,status=200):
        js=isinstance(data,dict)
        if js:data=json.dumps(data)
        if isinstance(data,str):data=data.encode('utf8')
        self.send_response(status)
        self.send_header('Content-Type',('application/json' if js else 'text/html')+'; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('Referrer-Policy','same-origin')
        self.send_header('X-Content-Type-Options','nosniff')
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        path=urlsplit(self.path).path
        if path in ('/','/index.html'):return self.reply((BASE/'index.html').read_bytes())
        if path=='/connect':
            if not urls:return self.reply(page('本机模式','<p>使用 --lan 启动以连接同一局域网的手机。</p><a href="/">进入演示</a>'))
            markup='<p>手机与电脑连入同一可信 Wi-Fi，扫码打开手机版。每个浏览器拥有独立档案。</p>'
            for i,url in enumerate(urls):markup+=f'<div id="q{i}"></div><p>{url}</p>'
            markup+='<a href="/">进入电脑演示</a><script>'+(BASE/'qr.js').read_text(encoding='utf8')+'\n'+f'{json.dumps(urls)}.forEach((url,i)=>{{let q=qrcode(0,"M");q.addData(url);q.make();document.getElementById("q"+i).innerHTML=q.createSvgTag(5,4)}})</script>'
            return self.reply(page('在手机上打开',markup))
        if re.fullmatch('/activate/'+KEY,path):
            return self.reply(page('Mimo Plus · 一年','<p>仅为配对设备模拟激活，不扣费，不采集支付信息。订单 10 分钟内有效。</p><form method="post"><button>确认模拟开通</button></form>'))
        self.reply({},404)
    def do_POST(self):
        clock=int(time.time()*1000)
        try:
            if self.headers.get('Origin') and urlsplit(self.headers['Origin']).netloc!=self.headers.get('Host'):return self.reply({},403)
            if re.fullmatch('/activate/'+KEY,self.path):
                try:
                    with database() as db:
                        db.execute('BEGIN IMMEDIATE')
                        commit(db,code(self.path.split('/')[-1]),clock)
                    return self.reply(page('模拟开通成功','<p>请回到原设备查看会员状态。未产生任何费用。</p>'))
                except ValueError:return self.reply(page('订单已失效','<p>请回到设备重新发起演示。</p>'),400)
            if self.path not in ['/api/'+v for v in ('bind','order','confirm','expire')]:return self.reply({},404)
            size=int(self.headers.get('Content-Length','0'))
            if not 0<size<=1024 or self.headers.get_content_type()!='application/json':return self.reply({},400)
            data=json.loads(self.rfile.read(size))
            device=code(data['device'])
            with database() as db:
                db.execute('INSERT OR IGNORE INTO devices VALUES (?,0)',(device,))
                ans={'expires':db.execute('SELECT expires FROM devices WHERE device=?',(device,)).fetchone()[0]}
                if self.path=='/api/order':
                    token=secrets.token_hex(16)
                    db.execute('DELETE FROM orders WHERE expires<? OR device=?',(clock,device))
                    db.execute('INSERT INTO orders VALUES (?,?,?,0)',(token,device,clock+600000))
                    ans['token']=token
                elif self.path=='/api/confirm':ans['expires']=commit(db,code(data['token']),clock,device)
                elif self.path=='/api/expire':
                    db.execute('UPDATE devices SET expires=0 WHERE device=?',(device,))
                    db.execute('DELETE FROM orders WHERE device=?',(device,))
                    ans['expires']=0
            self.reply(ans)
        except (KeyError,ValueError,TypeError,UnicodeError):self.reply({'error':'invalid request or order'},400)
        except sqlite3.Error:self.reply({'error':'database unavailable'},503)
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--lan',action='store_true',help='Allow same network access. Trusted networks only.')
    p.add_argument('--open',action='store_true',help='Open the demo in your default browser')
    p.add_argument('--port',type=int,default=8766)
    p.add_argument('--db',default=str(BASE/'mimo.sqlite3'))
    args=p.parse_args()
    DB=args.db
    with database() as db:
        db.executescript(SCHEMA)
    urls=[]
    if args.lan:
        hosts=set()
        try:
            hosts.update(socket.gethostbyname_ex(socket.gethostname())[2])
        except OSError:pass
        try:
            with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as sk:
                sk.connect(('192.0.2.1',80)) # route lookup only, no datagram
                first=sk.getsockname()[0]
                hosts.add(first)
        except OSError:first=''
        urls=[f'http://{h}:{args.port}/' for h in sorted(hosts,key=lambda h:h!=first) if ipaddress.ip_address(h).is_private and not h.startswith(('127.','169.254.'))]
    server=ThreadingHTTPServer(('0.0.0.0' if args.lan else '127.0.0.1',args.port),Handler)
    address=(urls[0] if urls else f'http://127.0.0.1:{args.port}/')
    print('Mimo:',address,'\nPhone pairing:',address+'connect',flush=True)
    if args.open:threading.Timer(.45,lambda:webbrowser.open(address)).start()
    try:server.serve_forever()
    except KeyboardInterrupt:server.server_close()
