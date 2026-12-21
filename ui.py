from playwright.sync_api import sync_playwright
from pathlib import Path
import os
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
t=b.new_page(viewport={'width':1050,'height':1450})
t.set_default_timeout(2200)
t.on('pageerror',lambda e: print(e))
t.add_init_script("""window.mem={config:{stores:'AliExpress',titles:'Etui',keep:'Bravia 9',minimum:'10',discount:'15',sponsored:true,cities:'Bydgoszcz',logic:'iphone & etui & !magsafe'}},sync={},listeners=[];
window.browser={runtime:{onMessage:{addListener:()=>{}}},tabs:{query:async()=>[{id:1}],sendMessage:async()=>({count:28,reasons:['Sklep · AliExpress'],deals:[],hidden:5,stores:['Allegro','Amazon.pl','Biedronka','Lidl']})},storage:{onChanged:{addListener:fn=>listeners.push(fn)},local:{get:async()=>mem,set:async o=>{Object.assign(mem,o);listeners.forEach(l=>l(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,{newValue:v}])),'local'))}},sync:{get:async()=>sync,set:async o=>Object.assign(sync,o),remove:async k=>delete sync[k]}}}""")
t.on('dialog',lambda d:d.accept())
for platform in ['firefox','chromium']:
 path=Path('dist',platform).resolve()
 for name in ['panel','options']:
  t.goto((path/(name+'.html')).as_uri())
  t.locator('body').screenshot(path='pepperfilter'+('-options' if name=='options' else '')+'.png')
  assert t.inner_text('#support').strip()=='Postaw mi kawę ☕'
  t.click('#support')
  assert 'dobrowolne' in t.inner_text('#donate') and t.inner_text('#provider') == 'buycoffee.to'
  assert t.get_attribute('#pay','href')=='https://buycoffee.to/pepperfilter'
  assert t.get_attribute('#pay','target')=='_blank'
  assert t.get_attribute('#pay','rel')=='noopener noreferrer'
  t.click('#back')
  assert not t.is_visible('#donate')
  if name=='panel':
   t.fill('#term','Kabel');t.click('#phrase button')
   assert 'Kabel' in t.evaluate('mem.config.titles')
   t.check('#expired')
   assert t.evaluate('mem.config.expired')
   assert t.evaluate("document.querySelector('#quick').scrollHeight <= 435")
 def visit(key):
  t.click('[data-section="'+key+'"]')
 t.locator('#extra summary').click()
 t.fill('#skipped','123456 Garmin Fenix\n123457 Krajalnica')
 t.locator('#manualRows button').first.click()
 assert t.input_value('#skipped')=='123457 Krajalnica'
 assert 'Garmin Fenix' in t.inner_text('#exceptionRows')
 t.locator('#exceptionRows button').click()
 assert not t.is_visible('#exceptionList') and t.evaluate('mem.config.restored')==''
 t.fill('#skipped','')
 visit('profilesPage')
 t.fill('#name','Weekend');t.click('#snapshot')
 visit('lists');t.fill('#stores','test');visit('profilesPage');t.click('#restore')
 assert t.input_value('#stores')=='AliExpress'
 t.click('#push');visit('lists');t.fill('#stores','test2');visit('profilesPage');t.click('#pull')
 assert t.input_value('#stores')=='AliExpress'
 visit('preferences')
 t.select_option('#language','en');t.select_option('#theme','dark')
 assert t.text_content('#push')=='Upload'
 visit('advanced')
 t.fill('#regex','[');assert t.locator('#status').get_attribute('data-error')=='true'
 for url,enabled in [('https://buy.stripe.com/test_example',True),('https://buy.stripe.com.example.org/test',False),('https://buycoffee.to.example.org/pepperfilter',False),('',False)]:
  script=(path/'panel.js').read_text()
  begin=script.index('const supportLink = ')
  end=script.index(';',begin)
  mocked=script[:begin]+'const supportLink = "' + url + '"'+script[end:]
  t.route('**/panel.js',lambda route:route.fulfill(body=mocked,content_type='text/javascript'))
  t.goto((path/'panel.html').as_uri())
  assert t.is_visible('#support')==enabled
  if enabled:
   t.click('#support')
   assert 'test' in t.inner_text('#support').lower()
   assert 'Pieniądze nie zostaną pobrane' in t.inner_text('#donate')
   if platform=='firefox':
    t.set_viewport_size({'width':376,'height':465})
    t.screenshot(path='../support-dialog.png')
    t.set_viewport_size({'width':1050,'height':1450})
   assert t.get_attribute('#pay','href')==url and t.get_attribute('#pay','rel')=='noopener noreferrer'
   t.click('#back')
   assert not t.is_visible('#donate')
  t.unroute('**/panel.js')
 t.route('https://www.pepper.pl/**',lambda r:r.fulfill(body='<body></body>',content_type='text/html'))
 t.goto('https://www.pepper.pl/')
 t.set_content('<article class="thread" id="thread_777"><a class="thread-title" href="/some-777">Laptop</a><a class="link text--b overflow--wrap-off">Shop</a><span class="overflow--ellipsis size--all-xs">Dodane przez Adam</span></article>')
 t.evaluate("""()=>{const attach=Element.prototype.attachShadow;Element.prototype.attachShadow=function(o){return attach.call(this,{mode:'open'})}}
""")
 t.add_style_tag(path=str(path/'placement.css'))
 t.add_script_tag(path=str(path/'engine.js'))
 t.add_script_tag(path=str(path/'filter.js'))
 t.locator('.pepperfilter-actions').wait_for()
 t.locator('.thread-title + .pepperfilter-actions').wait_for()
 t.evaluate("""() => {
   window.votes = 0;
   const card = document.querySelector('article');
   card.insertAdjacentHTML('afterbegin','<div class="threadListCard-header"><div class="vote-box"><button>↓</button><button class="vote-temp">Nowe</button><button>↑</button></div><span class="chip">Dodano 4 min temu</span></div>');
   card.querySelector('.vote-box').onclick = () => window.votes++;
 }""")
 t.add_style_tag(content="""
 body{margin:0;background:#111;color:white;font:16px system-ui}
 article{padding:16px;background:#1f2021}
 .threadListCard-header{display:flex;justify-content:flex-end;align-items:flex-start;margin-bottom:16px}
 .vote-box{display:flex;border-radius:20px;margin-right:auto;background:#303132;padding:4px;gap:4px}
 .vote-box button{border:0;border-radius:50%;background:#222;color:#68aaff;font:bold 20px/28px system-ui;padding:0 6px}
 .vote-box button.vote-temp{background:none;color:white;font-size:15px}
 .vote-box button:last-child{color:#ff8585}
 .chip{color:#ccc;padding:5px;background:#333;font-size:13px;border-radius:4px}
 .thread-title{display:block;color:white;text-decoration:none;font:bold 18px system-ui}
 .link{margin-right:12px}
 """)
 host=t.locator('.vote-box + .pepperfilter-actions')
 host.wait_for()
 assert t.locator('.pepperfilter-actions').count()==1
 for width in [714,360,320,714]:
  t.set_viewport_size({'width':width,'height':450})
  left=t.locator('.vote-box').bounding_box()
  btn=host.locator('button').first
  assert btn.text_content()=='pepperfilter' and 'pepperfilter' in btn.get_attribute('aria-label')
  assert btn.locator('svg path').count()==3
  assert btn.locator('span span').is_visible()==(width>600)
  rect=btn.bounding_box()
  assert abs(rect['x']-left['x']-left['width']-8)<1 and rect['y']==left['y']
  assert (rect['width']==36)==(width<600)
  assert t.evaluate('document.body.scrollWidth <= innerWidth')
  btn.click()
  assert host.locator('[popover]').is_visible() and t.evaluate('votes')==0
  t.keyboard.press('Escape')
  assert not host.locator('[popover]').is_visible()
  if platform=='firefox': t.locator('article').screenshot(path=f'preview-{width}.png')
 t.evaluate("""() => {
   window.opened = 0;
   browser.runtime.sendMessage = async m => m === 'pepperfilter:options' && ++window.opened;
   document.querySelector('article .link').outerHTML='<span class="overflow--wrap-off overflow--ellipsis size--all-xs">Dostępne w <span>luna-time.de</span></span>';
 }""")
 host.locator('[title="luna-time.de"]').wait_for(state="attached")
 host.locator('.trigger').click()
 host.locator('.options').click()
 assert t.evaluate('opened')==1 and not host.locator('[popover]').is_visible()
 t.locator('.vote-box button').last.click()
 assert t.evaluate('votes')==1
 t.set_viewport_size({'width':1050,'height':1450})
 for i,field in enumerate(['skipped','stores','users']):
  host=t.locator('.pepperfilter-actions')
  if not host.locator('button').nth(1).is_visible():host.locator('button').first.click()
  host.locator('button').nth(i+1).click()
  t.wait_for_function("document.querySelector('article').style.display==='none'")

  assert t.evaluate('mem.config.'+field)
  if field=='stores': assert t.evaluate('mem.config.stores')=='luna-time.de'
  t.evaluate("browser.storage.local.set({config:{}})")
 print(platform,'PASS')
b.close()
