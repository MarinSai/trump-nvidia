import csv, json
import os
D=os.path.dirname(os.path.abspath(__file__))+'/'
px={}
for tok in open(D+'prices_raw.txt').read().strip().split(';'):
    d,c=tok.split(','); px[d]=float(c)
days=[d for d in sorted(px) if d>='2025-01-02']
def band(b): lo,hi=b.split('-'); return int(lo),int(hi)
t25=[]
for r in csv.DictReader(open(D+'trades_2025.tsv'),delimiter='\t'):
    a=int(r['compte'])
    if a==3: continue
    lo,hi=band(r['band']); t25.append((r['date'],r['type'],lo/px[r['date']],hi/px[r['date']],a))
t26=[]
for r in csv.DictReader(open(D+'trades_2026.tsv'),delimiter='\t'):
    lo,hi=band(r['band']); t26.append((r['date'],r['type'],lo/px[r['date']],hi/px[r['date']]))
p25=px['2025-12-31']; p24=px['2024-12-31']
END={1:(1000001,5000000),2:(500001,1000000),4:(0,1000),5:(500001,1000000),6:(5000001,25000000),7:(5000001,25000000),8:(500002,1000000),3:(0,1000)}
END={a:(l/p25,h/p25) for a,(l,h) in END.items()}
A24=(615003/p24,1300000/p24)
accs=sorted(END)
def dl(ty,lo,hi): return (lo,-hi) if ty=='P' else (-hi,lo)  # (delta for low, delta for high)... careful
res={}
# per account daily bounds for 2025
acc_lo={};acc_hi={}
for a in accs:
    tr=sorted([x for x in t25 if x[4]==a])
    # forward low with floor
    f={}; lo=0.0; k=0
    for d in days:
        if d>'2025-12-31': break
        while k<len(tr) and tr[k][0]<=d:
            _,ty,l,h,_=tr[k]; lo=max(0,lo+(l if ty=='P' else -h)); k+=1
        f[d]=lo
    # backward low/high from end
    bl={};bh={}; lo,hi=END[a]; k=len(tr)-1
    for d in reversed([x for x in days if x<='2025-12-31']):
        bl[d]=lo; bh[d]=hi
        # remove trades dated == d? state at close of d includes trades of d; trades after d already removed
        # so before moving to previous day, undo trades on day d
        while k>=0 and tr[k][0]==d:
            _,ty,l,h,_=tr[k]
            if ty=='P': lo=max(0,lo-h); hi=hi-l
            else: lo=lo+l; hi=hi+h
            k-=1
        while k>=0 and tr[k][0]>d: k-=1
    acc_lo[a]={d:max(f[d],bl[d]) for d in bl}; acc_hi[a]=bh
# aggregate forward from end 2024
allt=sorted(t25)
out=[]; aglo,aghi=A24; k=0
for d in days:
    if d>'2025-12-31': break
    while k<len(allt) and allt[k][0]<=d:
        _,ty,l,h,_=allt[k]
        if ty=='P': aglo+=l; aghi+=h
        else: aglo-=h; aghi-=l
        k+=1
    lo=max(sum(acc_lo[a][d] for a in accs),aglo); hi=min(sum(acc_hi[a][d] for a in accs),aghi)
    out.append([d,lo,hi])
S25=(out[-1][1],out[-1][2])
lo,hi=S25; k=0; t26.sort()
for d in days:
    if d<='2025-12-31': continue
    while k<len(t26) and t26[k][0]<=d:
        _,ty,l,h=t26[k]
        if ty=='P': lo+=l; hi+=h
        else: lo=max(0,lo-h); hi-=l
        k+=1
    out.append([d,lo,hi])
for x in out: x+= [x[1]*px[x[0]], x[2]*px[x[0]], px[x[0]]]
g=lambda d:[x for x in out if x[0]==d][0]
for d in ['2025-01-02','2025-03-31','2025-06-30','2025-08-18','2025-09-30','2025-12-31','2026-06-30','2026-09-24','2026-10-06','2026-11-20','2026-11-23','2026-12-02']:
    x=g(d); print(d,f"{x[1]:,.0f}-{x[2]:,.0f} sh  ${x[3]/1e6:.1f}M-${x[4]/1e6:.1f}M")
a,b=g('2026-11-20'),g('2026-11-23'); print('gain 20->23 nov $%.1f-%.1fM'%((b[3]-a[3])/1e6,(b[4]-a[4])/1e6))
print('per-account end lo (shares):',{a:round(acc_lo[a]['2025-12-31']) for a in accs})
print('per-account end lo vs declared:',{a:round(END[a][0]) for a in accs})
json.dump(out,open(D+'series2.json','w'))
with open(D+'serie_position_nvidia.csv','w') as f:
    f.write('date,cours,actions_min,actions_max,valeur_min,valeur_max\n')
    for x in out: f.write(f"{x[0]},{x[5]},{x[1]:.0f},{x[2]:.0f},{x[3]:.0f},{x[4]:.0f}\n")
