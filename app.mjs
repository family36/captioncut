import {clock,parse,inspect,fit,srt} from './audit.mjs'
const $=s=>document.querySelector(s),v=$('video'),src=$('#src'),el=(tag,t)=>{let a=document.createElement(tag);a.textContent=t;return a}
let undo,rows,cap,speed
function render(){
 const {cues,errors}=parse(src.value),video=v.duration||Infinity
 cap=+$('#cap').value;speed=+$('#speed').value
 const invalid=cap<1||speed<1
 rows=inspect(cues,cap,speed,video)
 $('#save').disabled=$('#repair').disabled=!!errors.length||!rows.length||invalid
 $('#undo').disabled=undo==null
 $('#summary').textContent=rows.length+' cues  /  '+rows.filter(r=>r.issues.length).length+' flagged'
 $('#notice').textContent=[invalid?'Choose positive limits.':'',errors.length?'Cannot parse '+errors.length+' block(s): '+errors[0]:'',video<Infinity&&video>cap?'Video exceeds cap by '+(video-cap).toFixed(2)+'s.':''].filter(Boolean).join(' ')
 const list=$('#list'),track=$('#track')
 list.replaceChildren();track.replaceChildren()
 const extent=rows.reduce((a,b)=>Math.max(a,b.end),1)
 for(const r of rows){
  const row=el('div',''),seek=el('button',clock(r.start)),bar=el('button',''),badge=el('small',r.rate.toFixed(1)+' cps · '+(r.issues.join(' / ')||'OK'))
  row.className='row';if(r.issues.length)badge.className=bar.className='bad'
  bar.title=seek.textContent+' '+r.text
  bar.style.left=r.start/extent*100+'%';bar.style.width=(r.end-r.start)/extent*100+'%'
  bar.onclick=seek.onclick=()=>{if(v.src)v.currentTime=r.start;row.scrollIntoView({block:'nearest'});row.animate([{background:'#415252'},{background:'transparent'}],600)}
  track.append(bar);row.append(seek,' ',badge,el('p',r.text));list.append(row)
 }
}
$('#movie').onchange=e=>{const f=e.target.files[0];if(!f)return;if(v.src)URL.revokeObjectURL(v.src);v.src=URL.createObjectURL(f);v.hidden=false;v.onloadedmetadata=render}
function load(t,n){src.value=t;$('#name').textContent=n;undo=null;render()}
$('#file').onchange=async e=>{const f=e.target.files[0];if(f)load(await f.text(),f.name)}
$('#repair').onclick=()=>{
 const next=srt(fit(rows,Math.min(cap,v.duration||Infinity),speed))
 if(next!==src.value){undo=src.value;src.value=next;render()}
}
$('#undo').onclick=()=>load(undo,$('#name').textContent)
$('#save').onclick=()=>{const a=el('a','');a.href=URL.createObjectURL(new Blob([srt(rows)]));a.download='reviewed.srt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
document.oninput=e=>{if(e.target===src)undo=null;render()}
$('#sample').onclick=()=>load('1\n00:00:00,200 --> 00:00:01,100\nYour demo has ninety seconds to tell a story.\n\n2\n00:00:04,000 --> 00:00:08,500\nThe captions tell another one.\n\n3\n00:00:07,200 --> 00:00:10,000\nWatch the overlap disappear.\n\n4\n00:01:27,000 --> 00:01:31,000\nReady for the deadline.','EXAMPLE · SRT')
$('#sample').click()
