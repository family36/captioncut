import test from 'node:test'
import assert from 'node:assert/strict'
import {parse,inspect,srt,fit,clock} from './audit.mjs'
const cue='WEBVTT\r\n\r\none\r\n00:00.000 --> 00:02.300 align:start\r\none\r\ntwo\r\n\r\n00:02.000 --> 00:04.000\r\nthree'
const {cues}=parse(cue)
test('VTT multiline to SRT roundtrip',()=>assert.deepEqual(parse(srt(cues)).cues,cues))
test('overlap and runtime',()=>assert.deepEqual(inspect(cues,3,17,3)[1].issues,['Overlap','Over cap','Past video']))
test('fit never mutates input',()=>{assert.equal(fit(cues,3,17)[0].end,2);assert.equal(cues[0].end,2.3)})
test('flags insoluble speed',()=>assert.ok(inspect(fit(cues,3,1),3,1)[0].issues.includes('Too fast')))
test('refuse invalid ranges',()=>assert.equal(parse('00:04.000 --> 00:00.000\nx').errors.length,1))
test('timestamp carry',()=>assert.equal(clock(59.9999),'00:01:00,000'))
test('exact reading limit survives a fractional start time',()=>{
 const cue={start:80.2,end:80.3,text:'ok'}
 assert.deepEqual(inspect([cue],90,20)[0].issues,[])
})
test('fractional video runtime cannot round past the last frame',()=>{
 const result=fit([{start:1,end:4,text:'end'}],3.9998,17)
 assert.equal(parse(srt(result)).cues[0].end,3.999)
})
