const stamp=/^(\d{1,3}:)?([0-5]?\d):([0-5]\d)[,.](\d{3})$/
function seconds(s){
 const m=s.match(stamp)
 return m?Number(m[1]?.slice(0,-1)||0)*3600+Number(m[2])*60+Number(m[3])+Number(m[4])/1000:NaN
}
export function clock(t){
 const ms=Math.round(t*1000), pad=n=>String(n).padStart(2,'0')
 return pad(Math.floor(ms/3600000))+':'+pad(Math.floor(ms/60000)%60)+':'+pad(Math.floor(ms/1000)%60)+','+String(ms%1000).padStart(3,'0')
}
export function parse(input){
 const cues=[],errors=[]
 for(const part of input.replace(/\r/g,'').trim().split(/\n[ \t]*\n+/)){
  if(/^(WEBVTT|NOTE|STYLE|REGION)(\s|$)/.test(part)||!part)continue
  const lines=part.split('\n')
  if(!lines[0].includes('-->')&&lines[1]?.includes('-->'))lines.shift()
  const [a,b]=lines.shift().trim().split(/\s*-->\s*/),start=seconds(a),end=seconds((b||'').split(/\s/)[0])
  if(!(end>start)||!lines.join('').trim()){ errors.push(part.slice(0,52));continue }
  cues.push({start,end,text:lines.join('\n')})
 }
 return {cues:cues.sort((a,b)=>a.start-b.start),errors}
}
const count=t=>Array.from(t.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim()).length
export function inspect(cues,limit,speed,video=Infinity){
 let last=0
 return cues.map(c=>{
  const rate=count(c.text)/(c.end-c.start),issues=[]
  if(c.start<last)issues.push('Overlap')
  if(count(c.text)*1000>speed*Math.round((c.end-c.start)*1000))issues.push('Too fast')
  if(c.end>limit)issues.push('Over cap')
  if(c.end>video)issues.push('Past video')
  last=Math.max(last,c.end)
  return {...c,rate,issues}
 })
}
export function fit(cues,cap,speed){
 return cues.map((c,i)=>{
  const until=Math.min(Math.floor(cap*1000+1e-8)/1000,cues[i+1]?.start??cap)
  if(until<=c.start)return {...c}
  return {...c,end:Math.min(until,Math.max(c.end,c.start+Math.ceil(1000*count(c.text)/speed)/1000))}
 })
}
export function srt(cues){
 return cues.map((c,i)=>[i+1,clock(c.start)+' --> '+clock(c.end),c.text].join('\n')).join('\n\n')+'\n'
}
