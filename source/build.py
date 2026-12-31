"""Makes the browser extension and the Windows program from the files in this folder.
     python3 build.py             the extension, in ../download, and the copy of handee.js that the website uses
     python3 build.py --windows   the Windows program too, in ./out
   Needs: Python with playwright and chromium (to draw the icons).
   For Windows also: node, curl, 7z, ImageMagick and internet (npm, GitHub)."""
import base64,json,os,re,shutil,subprocess as sp,sys,zipfile
os.chdir(os.path.dirname(os.path.abspath(__file__)))
ELECTRON='45.8.3';KOFFI='3.6.0';RESEDIT='3.1.1';PELIB='2.0.3';FONTS='../assets/fonts/'
read=lambda f:open(f,encoding='utf8').read()
def write(f,s):open(f,'w',encoding='utf8',newline='').write(s)
def text(f,to):write(to,'\ufeff'+read(f).replace('\n','\r\n'))  # so that the old Notepad shows it well
run=lambda c,**k:sp.run(c,shell=True,check=True,**k)

def link(f):  # puts the letters inside link.js. The website's script has the list of phonetic symbols
    m=re.search(r"unicodeRange:'([^']+)'",read('../assets/site.js'))
    if not m:sys.exit("build.py: there is no unicodeRange:'...' in ../assets/site.js, and the phonetic letters need it")
    s=read(f).replace('PHONETIC_RANGE',m.group(1))
    for k,n in (('KALAM_FONT','kalam'),('PHONETIC_FONT','phonetic'),('NEWS_FONT','newsreader-tools')):s=s.replace(k,base64.b64encode(open(FONTS+n+'.woff2','rb').read()).decode())
    return s

def icons(folder,sizes):
    from playwright.sync_api import sync_playwright
    svg=read('../assets/logo/handeescreen-icon.svg');os.makedirs(folder,exist_ok=True)
    with sync_playwright() as p:
        b=p.chromium.launch()
        for n in sizes:
            g=b.new_page(viewport={'width':n,'height':n});g.set_content('<body style="margin:0;background:transparent">'+svg.replace('<svg ',f'<svg style="display:block" width="{n}" height="{n}" '))
            g.screenshot(path=f'{folder}/{n}.png',omit_background=True)
        b.close()

shutil.rmtree('out',ignore_errors=True)
# 1. the extension
e='out/handeescreen-extension/';os.makedirs(e)
for f in ('handee.js','background.js','manifest.json'):shutil.copy(f,e)
write(e+'link.js',link('link-extension.js'));text('extension-readme.txt',e+'README.txt');text(FONTS+'LICENSES.txt',e+'FONT-LICENSES.txt');icons(e+'icons',(16,32,48,128))
z=os.path.abspath('../download/handeescreen-extension.zip');os.makedirs('../download',exist_ok=True)
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as q:
    for d,ds,fs in os.walk(e):
        ds.sort()
        for f in sorted(fs):q.write(os.path.join(d,f),os.path.relpath(os.path.join(d,f),'out'))
shutil.copy('handee.js','../assets/handee.js')

# 2. the Windows program: the ready-made Electron, with our files in resources/app
if '--windows' in sys.argv:
    os.makedirs('cache/npm',exist_ok=True);z=f'cache/electron-{ELECTRON}.zip'
    if not os.path.exists(z):run(f'curl -sfL -o {z} https://github.com/electron/electron/releases/download/v{ELECTRON}/electron-v{ELECTRON}-win32-x64.zip')
    w='out/HandeeScreen/';run(f'7z x -y -o{w} {z} >/dev/null')
    for f in os.listdir(w+'locales'):
        if f not in ('en-US.pak','es.pak','es-419.pak'):os.remove(w+'locales/'+f)
    os.remove(w+'resources/default_app.asar');a=w+'resources/app/';os.makedirs(a)
    for f in ('handee.js','main.js','win32.js','preload.js','index.html','package.json'):shutil.copy(f,a)
    write(a+'link.js',link('link-windows.js'));text('windows-readme.txt',w+'README.txt');text(FONTS+'LICENSES.txt',w+'FONT-LICENSES.txt')
    sizes=(16,20,24,32,48,64,256);icons('cache/ico',sizes);shutil.copy('cache/ico/256.png',a+'icon.png')
    run(('magick ' if shutil.which('magick') else 'convert ')+' '.join(f'cache/ico/{n}.png' for n in sizes)+f' {a}icon.ico')
    want=f'koffi {KOFFI}, resedit {RESEDIT}, pe-library {PELIB}';have='cache/npm/versions.txt'
    if not os.path.exists(have) or read(have)!=want:
        run(f'npm init -y >/dev/null && npm i --silent koffi@{KOFFI} resedit@{RESEDIT} pe-library@{PELIB} && npm i --silent --force --no-save --os=win32 --cpu=x64 @koromix/koffi-win32-x64@{KOFFI}',cwd='cache/npm');write(have,want)
    k='cache/npm/node_modules/koffi/';n=a+'node_modules/koffi/';os.makedirs(n+'src/koffi/src')  # koffi: only what Windows needs
    for f in ('package.json','LICENSE.txt','index.cjs','src/koffi/index.cjs','src/koffi/src/static.cjs','src/koffi/src/trampolines.cjs'):shutil.copy(k+f,n+f)
    shutil.copytree('cache/npm/node_modules/@koromix/koffi-win32-x64',a+'node_modules/@koromix/koffi-win32-x64')
    shutil.copy('brand.mjs','cache/npm/brand.mjs')
    run(f'node cache/npm/brand.mjs {w}electron.exe {w}HandeeScreen.exe {a}icon.ico '+json.loads(read('package.json'))['version']);os.remove(w+'electron.exe')
    run('7z a -tzip -mx=9 HandeeScreen-Windows.zip HandeeScreen >/dev/null',cwd='out')
