"""Read-only XLSX records, including explicit merged-cell inheritance."""
from pathlib import Path
from zipfile import ZipFile
import xml.etree.ElementTree as ET
import hashlib
import posixpath
import re
NS={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
def colnum(value):
    n=0
    for c in re.match('[A-Z]+',value)[0]:n=n*26+ord(c)-64
    return n
def colname(n):
    out=''
    while n:n,r=divmod(n-1,26);out=chr(65+r)+out
    return out
def read_sources(root, paths=None):
    sheets=[]
    for p in sorted(paths if paths is not None else (root/'references').glob('*.xlsx')):
        sha=hashlib.sha256(p.read_bytes()).hexdigest()
        with ZipFile(p) as z:
            shared=[''.join(t.text or '' for t in s.findall('.//m:t',NS)) for s in ET.fromstring(z.read('xl/sharedStrings.xml'))]
            rel={r.get('Id'):r.get('Target') for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
            for sh in ET.fromstring(z.read('xl/workbook.xml')).findall('m:sheets/m:sheet',NS):
                t=rel[sh.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')]
                path=t.lstrip('/') if t.startswith('/') else posixpath.normpath('xl/'+t)
                xml=ET.fromstring(z.read(path));values={};formulas={}
                for cell in xml.findall('.//m:sheetData/m:row/m:c',NS):
                    f=cell.find('m:f',NS)
                    if f is not None:formulas[cell.get('r')]=f.text or ''
                    v=cell.find('m:v',NS)
                    if v is not None:values[cell.get('r')]=shared[int(v.text)] if cell.get('t')=='s' else v.text or ''
                    elif cell.get('t')=='inlineStr':values[cell.get('r')]=''.join(t.text or '' for t in cell.findall('.//m:t',NS))
                merged={}
                for m in xml.findall('m:mergeCells/m:mergeCell',NS):
                    start,end=m.get('ref').split(':');r1,r2=int(re.sub(r'\D','',start)),int(re.sub(r'\D','',end))
                    for row in range(r1,r2+1):
                        for col in range(colnum(start),colnum(end)+1):merged[colname(col)+str(row)]=start
                sheets.append({'file':p.name,'name':sh.get('name'),'sha256':sha,'values':values,'merged':merged,'formulas':formulas})
    return sheets
def value(sheet,address,merged=False):
    return sheet['values'].get(sheet['merged'].get(address,address) if merged else address,'').strip()
