import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePayload,formatClock,searchSections,shouldPauseOnRouteChange,parseStudyRoute,purchaseDecision} from '../lib/learning.ts';
import type {Lesson,LessonEnrichment} from '../content/types.ts';

const lessonDefaults = {
 minutes:5,outcome:'Review this test lesson.',status:'available',objectives:[],sources:[],reviewedAt:'2026-11-16',version:1,
} satisfies Omit<Lesson,'id'|'moduleId'|'title'|'sections'>;
test('JSON syntax is actually parsed and reports a location when available',()=>{
 const r=validatePayload('{\n"title": "Laptop",\n"total": 50,\n}');
 assert.equal(r.valid,false);assert.equal(r.mode,'JSON parsing + prepared criteria');assert.ok(r.issues[0].message.length>10);
});
test('valid syntax does not mean the contract was met; zero total is valid',()=>{
 const bad=validatePayload('{"title":"Laptop","total":"50","supplierCode":"SUP-208"}');
 assert.equal(bad.valid,false);assert.equal(bad.issues[0].path,'total');
 assert.equal(validatePayload('{"title":"Laptop","total":0,"supplierCode":"SUP-208"}').valid,true);
 assert.equal(validatePayload('null').valid,false);
});
test('negative clock shows elapsed overtime without stopping',()=>{
 assert.equal(formatClock(-65000),'-01:05');assert.equal(formatClock(6000000),'100:00');assert.equal(formatClock(0),'00:00');
});
test('search includes body text and links to the exact section',()=>{
 const lesson:Lesson={...lessonDefaults,id:'M03.L01',moduleId:'M03',title:'HTTP',sections:[{id:'syntax',title:'Reading JSON',html:'<p>Separate authentication from authorization.</p>',minutes:5}]};
 const results=searchSections([lesson],'authorization');
 assert.equal(results[0].sectionId,'syntax');assert.ok(results[0].snippet.includes('authorization'));
 assert.equal(searchSections([lesson],'   ').length,0);
});
test('search includes authored diagram and guided-practice explanations with their owning section',()=>{
 const lesson:Lesson={...lessonDefaults,id:'M01.L03',moduleId:'M01',title:'Relationships',sections:[{id:'access',title:'Read access',html:'<p>Inspect the operation.</p>',minutes:5}]};
 const enrichment:LessonEnrichment={lessonId:lesson.id,figures:[{id:'f1',sectionId:'access',title:'Access paths',kind:'flow',nodes:[{id:'n1',label:'Read path',detail:'The scope does not reach the requested row.'}],caption:'A fictional authorization model.',takeaway:'Knowing an identifier grants no row access.'}],practices:[{id:'p1',sectionId:'access',kind:'trace',title:'Reconcile the grant',objective:'Trace a row grant.',initial:'An existing row.',steps:[{title:'Inspect',action:'Inspect the grant',state:'The grant is absent.',explanation:'Separate confidentiality from presentation.'}],conclusion:'A real authorization check is still needed.'}]};
 const figure=searchSections([lesson],'identifier',[enrichment]);
 assert.equal(figure[0].sectionId,'access');assert.ok(figure[0].snippet.includes('identifier'));
 const practice=searchSections([lesson],'confidentiality',[enrichment]);
 assert.equal(practice[0].lessonId,lesson.id);assert.equal(practice[0].sectionId,'access');
});
test('browser history exits an assessment through the same pause rule as in-app navigation',()=>{
 assert.equal(shouldPauseOnRouteChange('session','lesson/M01.L01'),true);
 assert.equal(shouldPauseOnRouteChange('session','home'),true);
 assert.equal(shouldPauseOnRouteChange('practice','session'),false);
 assert.equal(shouldPauseOnRouteChange('session','session'),false);
});
test('malformed shared hashes produce a recoverable route instead of throwing or blanking the page',()=>{
 assert.equal(parseStudyRoute('#lesson/%E0%A4%A').route,'not-found');
 assert.equal(parseStudyRoute('#unrecognized').route,'not-found');
 assert.deepEqual(parseStudyRoute('#lesson/M01.L03/ownership'),{route:'lesson/M01.L03/ownership',section:'ownership'});
 assert.deepEqual(parseStudyRoute(''),{route:'home',section:''});
 assert.deepEqual(parseStudyRoute('#lesson/M01.L01/'),{route:'lesson/M01.L01',section:''});
});
test('didactic threshold model accepts zero, routes equality explicitly, and rejects missing or invalid input',()=>{
 assert.equal(purchaseDecision('0','100').route,'direct');
 assert.equal(purchaseDecision('100','100').route,'approval');
 assert.equal(purchaseDecision('99.99','100').route,'direct');
 assert.equal(purchaseDecision('','100').valid,false);
 assert.equal(purchaseDecision('-1','100').valid,false);
 assert.equal(purchaseDecision('abc','100').valid,false);
});
