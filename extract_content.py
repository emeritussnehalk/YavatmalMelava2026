import zipfile, xml.etree.ElementTree as ET, re, json, html
from pathlib import Path
p=Path('Vadhu_Var_Melava_Two_Day_Structured_Clickable_Playbook.docx')
n={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
root=ET.fromstring(zipfile.ZipFile(p).read('word/document.xml'))
def txt(p): return ''.join(t.text or '' for t in p.findall('.//w:t',n)).strip()
def style(p):
 x=p.find('w:pPr/w:pStyle',n)
 return x.get('{%s}val'%n['w']) if x is not None else ''
sections=[]; current={'title':'परिचय','code':'','body':[],'group':'guide'}; sections.append(current)
for el in root.find('w:body',n):
 tag=el.tag.split('}')[-1]
 if tag=='p':
  s=txt(el)
  if not s: continue
  st=style(el)
  if st=='Heading1':
   m=re.match(r'^([SD]\d{2})\s*\|\s*(.*)',s)
   if m:
    code=m.group(1); group='day1' if code.startswith('S') else ('day2' if int(code[1:])<=30 else 'management')
    current={'title':m.group(2),'code':code,'body':[],'group':group}; sections.append(current); continue
   current={'title':s,'code':'','body':[],'group':'guide'}; sections.append(current); continue
  if s=='↑ निर्देशांकाकडे परत जा': continue
  current['body'].append({'type':'subheading' if st=='Heading2' else 'text','text':s})
 elif tag=='tbl':
  rows=[]
  for row in el.findall('w:tr',n):
   rows.append([' '.join(filter(None,(txt(q) for q in cell.findall('.//w:p',n)))) for cell in row.findall('w:tc',n)])
  current['body'].append({'type':'table','rows':rows})
Path('content.js').write_text('const CONTENT = '+json.dumps(sections,ensure_ascii=False)+';\n',encoding='utf-8')
print('Sections:',len(sections),'situations:',sum(bool(x['code']) for x in sections))
