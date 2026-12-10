import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import type {Module} from '../content/types.ts';
import {lessons,moduleQuestions,lessonQuestions,enrichments} from '../content/module-registry.ts';
const questions=[...moduleQuestions,...lessonQuestions];
const catalog:{modules:Module[];coverage:{id:string}[]}=JSON.parse(readFileSync(new URL('../content/catalog.json',import.meta.url),'utf8'));
const primaryOrigins=new Set(['https://learn.microsoft.com','https://react.dev','https://www.typescriptlang.org']);
// These additional exact primary references were reopened during content review.
// A GitHub origin alone does not establish that an arbitrary repository is official.
const additionalPrimarySources=new Set([
 'https://github.com/microsoft/PowerPlatform-DataverseClient-Python',
 'https://modelcontextprotocol.io/specification/2025-06-18/server/tools',
 'https://modelcontextprotocol.io/specification/2026-07-28/server/tools',
 'https://raw.githubusercontent.com/microsoft/Agents/main/samples/python/copilotstudio-client/README.md',
 'https://raw.githubusercontent.com/microsoft/Agents/main/samples/python/copilotstudio-client/src/main.py',
]);
const primarySource=(source:{url:string})=>primaryOrigins.has(new URL(source.url).origin)||additionalPrimarySources.has(source.url);
test('draft files cannot promote content outside the explicitly reviewed release list',()=>{
 const released:string[]=JSON.parse(readFileSync(new URL('../content/released-modules.json',import.meta.url),'utf8'));
 assert.deepEqual([...new Set(lessons.map(l=>l.moduleId))],released);
 assert.ok(questions.every(q=>released.includes(q.moduleId)));
 assert.ok(released.every(id=>catalog.modules.some(m=>m.id===id)));
});
test('released content preserves the canonical 16-module 80-lesson curriculum and internal coverage identifiers',()=>{
 assert.equal(catalog.modules.length,16);assert.equal(catalog.modules.flatMap((m)=>m.lessons).length,80);assert.equal(catalog.coverage.length,88);
 const planned=new Set(catalog.modules.flatMap((m)=>m.lessons.map((l)=>l.id)));
 const objectives=new Set(catalog.coverage.map((c)=>c.id));
 assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length);
 for(const l of lessons){assert.ok(planned.has(l.id),`Unplanned lesson ID ${l.id}`);const canonical=catalog.modules.flatMap(m=>m.lessons).find(p=>p.id===l.id)!;assert.equal(l.title,canonical.title,l.id);assert.equal(l.minutes,canonical.minutes,l.id);assert.equal(l.moduleId,l.id.slice(0,3));assert.equal(l.sections.reduce((s,x)=>s+x.minutes,0),l.minutes);assert.equal(new Set(l.sections.map(x=>x.id)).size,l.sections.length);for(const id of l.objectives)assert.ok(objectives.has(id),id);}
 for(const id of new Set(lessons.map(l=>l.moduleId))){assert.equal(lessons.filter(l=>l.moduleId===id).length,5);assert.equal(moduleQuestions.filter(q=>q.moduleId===id).length,16);}
 for(const id of ['M01','M02','M03','M04'])for(let n=1;n<=5;n++)assert.ok(lessons.some(l=>l.id===`${id}.L${String(n).padStart(2,'0')}`));
});
test('all original questions retain complete explanations, prepared hints and exact published review targets',()=>{
 assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
 for(const q of questions){assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(o=>o.id)).size,4,q.id);assert.equal(new Set(q.options.map(o=>o.text)).size,4,q.id);assert.equal(q.options.filter(o=>o.id===q.correctOption).length,1,q.id);assert.equal(q.hints.length,2);assert.equal(q.provenance,'Original practice question');assert.ok(q.sources.length);assert.ok(q.sources.every(primarySource));assert.ok(q.options.every(o=>o.explanation.length>=60),q.id);const l=lessons.find(l=>l.id===q.review.lessonId);assert.ok(l,`${q.id} lesson`);assert.ok(l!.sections.some(s=>s.id===q.review.sectionId),`${q.id} section`);assert.equal(l!.moduleId,q.moduleId);for(const id of q.objectives)assert.ok(catalog.coverage.some((c)=>c.id===id),id);}
});
test('lesson checks explicitly assess their lesson and stay separate from the module and mock pool',()=>{
 const moduleIds=new Set(moduleQuestions.map(q=>q.id));
 for(const q of moduleQuestions)assert.ok(!q.assessment||q.assessment==='module',q.id);
 for(const l of lessons){
  const own=lessonQuestions.filter(q=>q.lessonId===l.id);assert.equal(own.length,3,l.id);
  for(const q of own){assert.equal(q.assessment,'lesson',q.id);assert.equal(q.review.lessonId,l.id,q.id);assert.equal(q.moduleId,l.moduleId,q.id);assert.equal(moduleIds.has(q.id),false,q.id);for(const objective of q.objectives)assert.ok(l.objectives.includes(objective),`${q.id}: objective outside its lesson ${objective}`);}
 }
 assert.ok(lessonQuestions.every(q=>lessons.some(l=>l.id===q.lessonId)));
});

test('the current bank gives each stable progress topic one consistent label across assessment modes',()=>{
 const labels=new Map<string,string>();
 for(const question of questions){
  if(labels.has(question.topicId))assert.equal(question.topic,labels.get(question.topicId),`${question.id}: inconsistent label for ${question.topicId}`);
  else labels.set(question.topicId,question.topic);
 }
});
test('available lessons contain substantive teaching and inert HTML (structural check, not a pedagogical review)',()=>{
 for(const l of lessons){const html=l.sections.map(s=>s.html).join(' ');const words=html.replace(/<[^>]*>/g,' ').split(/\s+/).filter(Boolean).length;assert.ok(words>=700,`${l.id} only ${words} words`);assert.ok(!/<script\b|<[^>]+\bon\w+\s*=|<[^>]+(?:href|src)\s*=\s*["']\s*javascript:/i.test(html),l.id);assert.ok(l.sources.length>=2);assert.match(l.reviewedAt,/^\d{4}-\d{2}-\d{2}$/);assert.equal(l.status,'available');assert.ok(l.sources.every(primarySource),l.id);}
});
test('figures and prepared practices have real section targets and explain their states',()=>{
 assert.equal(new Set(enrichments.map(e=>e.lessonId)).size,enrichments.length);
 const ids=new Set<string>();
 for(const e of enrichments){
  const lesson=lessons.find(l=>l.id===e.lessonId);assert.ok(lesson,e.lessonId);
  for(const f of e.figures){assert.ok(!ids.has(f.id),f.id);ids.add(f.id);assert.ok(lesson.sections.some(s=>s.id===f.sectionId),f.id);assert.ok(f.caption.length>20&&f.takeaway.length>20,f.id);const nodes=new Set(f.nodes.map(n=>n.id));assert.equal(nodes.size,f.nodes.length,f.id);assert.ok(f.nodes.every(n=>n.label&&n.detail),f.id);for(const edge of f.edges??[])assert.ok(nodes.has(edge.from)&&nodes.has(edge.to)&&edge.label,f.id);}
  for(const p of e.practices??[]){assert.ok(!ids.has(p.id),p.id);ids.add(p.id);assert.ok(lesson.sections.some(s=>s.id===p.sectionId),p.id);assert.equal(p.kind,'trace',p.id);assert.ok(p.objective&&p.initial&&p.conclusion,p.id);assert.ok(p.steps.length>=2,p.id);assert.ok(p.steps.every(s=>s.title&&s.action&&s.state&&s.explanation),p.id);}
 }
});
