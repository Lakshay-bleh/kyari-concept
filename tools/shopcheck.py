"""is every name and care line on this page still in the shop's page? python tools/shopcheck.py PAGES.json  (text saved from a browser view of each page)"""
import json,re,subprocess,sys
n=lambda s:re.sub(r'\s+',' ',s).strip().lower()
P=json.load(open(sys.argv[1]));B=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import{PLANTS}from'./src/data.js';console.log(JSON.stringify(PLANTS))"]));bad=0
for b in B:
    r=P[b['href'].split('/products/')[1]];t=n(r['text'])
    if r['status']!=200 or r['url'].split('?')[0]!=b['href']:bad+=1;print('PAGE',b['id'],r['status'],r['url'])
    for k in(b['name'],b['light'],b['water']):
        if n(k) not in t:bad+=1;print('NOT ON PAGE',b['id'],'|',k)
print(len(B),'plants checked,',bad,'differences')
