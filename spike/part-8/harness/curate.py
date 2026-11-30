import json,sys,os,re
run=sys.argv[1]; src=f'{run}/stream.jsonl'; out=f'curated/{run}'; os.makedirs(out+'/briefs',exist_ok=True); os.makedirs(out+'/workers',exist_ok=True)
ev=[]; t0=None; briefs=0; msgs=[]
def ts(e):
    global t0
    t=e.get('timestamp_ms')
    if t is None: return None
    t=int(t)
    if t0 is None: t0=t
    return (t-t0)/1000
def fmt(s): return '   ?  ' if s is None else f'{int(s//60)}:{s%60:04.1f}'
for l in open(src):
    e=json.loads(l); typ=e.get('type'); st=e.get('subtype'); s=ts(e)
    if typ=='user': ev.append((s,'prompt',e['message']['content'][0]['text'].splitlines()[0]+' …'))
    elif typ=='assistant':
        txt=''.join(c.get('text','') for c in e['message']['content'] if c.get('type')=='text')
        if txt.strip(): msgs.append(txt); ev.append((s,'says',txt.strip().splitlines()[0][:160]))
    elif typ=='tool_call' and st=='started':
        k=list(e['tool_call'])[0]; a=e['tool_call'][k].get('args',{})
        if k=='taskToolCall':
            briefs+=1; d=a.get('description','worker'); open(f"{out}/briefs/{briefs}-{re.sub('[^a-z0-9]+','-',d.lower()).strip('-')}.md",'w').write(f"# Brief: {d}\n\nmodel: {a.get('model')}\n\n"+a.get('prompt',''))
            ev.append((s,'spawns worker',f"{d} (model {a.get('model')})"))
        elif k=='shellToolCall': ev.append((s,'shell',a.get('command','').splitlines()[0][:140]))
        elif k=='askQuestionToolCall': ev.append((s,'asks',a.get('title','')))
        elif k=='updateTodosToolCall': pass
        else: ev.append((s,'tool',k))
    elif typ=='tool_call' and st=='completed':
        k=list(e['tool_call'])[0]
        if k=='askQuestionToolCall': ev.append((s,'answer','(no answer: unattended run, questions skipped)'))
    elif typ=='system' and st=='task_notification':
        title=e.get('title',''); det=e.get('detail','')
        m=re.search(r'Verdict[^`]*`(PASS|ISSUES|BLOCKED)`|^\s*(PASS|ISSUES|BLOCKED)\b',det,re.M)
        m2=re.search(r'\b(PASS|ISSUES|BLOCKED)\b',det); v=(m.group(1) or m.group(2)) if m else (m2.group(1) if m2 else '?')
        open(f"{out}/workers/{e.get('task_id','x')[:8]}.md",'w').write(det)
        ev.append((s,'worker reports',f"{v} ({e.get('task_id','')[:8]})"))
    elif typ=='result': ev.append((s,'done',f"duration {int(e.get('duration_ms',0))/1000:.1f} s"))
with open(f'{out}/events.md','w') as f:
    f.write(f'# {run} run: timeline (from the Cursor CLI stream; raw stream not published)\n\n| t | event | detail |\n|---|---|---|\n')
    for s,a,b in ev: f.write(f"| {fmt(s)} | {a} | {b.replace('|','/')} |\n")
open(f'{out}/swarm_report.md','w').write(msgs[-1] if run=='prepared' else msgs[-2]+'\n\n---\n\n'+msgs[-1])
print(open(f'{out}/events.md').read())
