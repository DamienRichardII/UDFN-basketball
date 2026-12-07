import json,sys
d=json.load(open(sys.argv[1]))
def q(v):
    if v is None: return 'null'
    if isinstance(v,bool): return 'true' if v else 'false'
    if isinstance(v,(int,float)): return str(v)
    if isinstance(v,(list,dict)): return "'"+json.dumps(v,ensure_ascii=False).replace("'","''")+"'::jsonb"
    return "'"+str(v).replace("'","''")+"'"
def ins(table,cols,rows,key):
    out=[]
    for r in rows:
        vals=", ".join(q(v) for v in r)
        upd=", ".join(f"{c}=excluded.{c}" for c in cols if c not in key)
        out.append(f"insert into public.{table} ({', '.join(cols)}) values ({vals}) on conflict ({', '.join(key)}) do update set {upd};")
    return "\n".join(out)
s=d['settings']
L=["-- UDFN Basketball: seed data generated from data/seed.json. Safe to re-run (upserts).","begin;"]
L.append(ins('site_settings',['id','site_name','slogan','signature','email','instagram','instagram_handle','youtube','youtube_handle','ticket_tailor_widget_url','ticket_tailor_fallback_url','featured_trailer_id','latest_games','interviews'],
  [[1,s['siteName'],s['slogan'],s['signature'],s['email'],s['instagram'],s['instagramHandle'],s['youtube'],s['youtubeHandle'],s['ticketTailorWidgetUrl'],s['ticketTailorFallbackUrl'],s.get('featuredTrailerId'),d.get('latestGames',[]),d.get('interviews',[])]],['id']))
L.append(ins('properties',['slug','name','short_name','tagline','short','intro','image','image_position','event_type','sort_order','stage','trailer_id','accent','videos','events_image','events_image_position'],
  [[p['slug'],p['name'],p.get('shortName'),p['tagline'],p['short'],p['intro'],p['image'],p.get('imagePosition'),p['eventType'],p['order'],p['stage'],p.get('trailerId'),p.get('accent'),p.get('videos',[]),p.get('eventsImage'),p.get('eventsImagePosition')] for p in d['properties']],['slug']))
L.append(ins('players',['slug','name','eligible','excluded','sheet_colour','portrait','portrait_candidate','portrait_file','portrait_status','videos'],
  [[p['slug'],p['name'],p['eligible'],p['excluded'],p['sheetColour'],p['portrait'],p['portraitCandidate'],p['portraitFile'],p['portraitStatus'],p['videos']] for p in d['players']],['slug']))
L.append(ins('matches',['id','sort_order','winner','loser','score','event_type'],
  [[m['id'],m['order'],m['winner'],m['loser'],m['score'],m['eventType']] for m in d['matches']],['id']))
L.append("-- Events: status is kept as in the site data. Hunting Grounds stays DRAFT until the client confirms.")
L.append(ins('events',['id','slug','property','title','kicker','date','time','venue','entry','price_label','cta_label','booking_url','summary','image','schedule','matchups','matchups_complete','status','published_at'],
  [[e['id'],e['slug'],e['property'],e['title'],e.get('kicker'),e['date'],e['time'],e['venue'],e['entry'],e['priceLabel'],e['ctaLabel'],e['bookingUrl'],e['summary'],e['image'],e.get('schedule'),e['matchups'],e['matchupsComplete'],e['status'],e['publishedAt']] for e in d['events']],['id']))
L.append(ins('trailers',['id','title','property','src','youtube_id','poster','note'],
  [[t['id'],t['title'],t['property'] or None,t['src'],t['youtubeId'],t['poster'],t['note']] for t in d['trailers']],['id']))
L.append(ins('partners',['name','logo','url','sort_order'],[[p['name'],p['logo'],p.get('url'),i+1] for i,p in enumerate(d['partners'])],['name']))
L.append("commit;")
print("\n\n".join(L))
