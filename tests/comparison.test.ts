import test from 'node:test';
import assert from 'node:assert/strict';
import {checkComparison} from '../lib/comparison.ts';
test('prepared comparison criteria identify the equality failure and the exact operator location',()=>{
 const review=checkComparison('total > threshold');
 assert.equal(review.supported,true);assert.equal(review.passed,false);
 assert.deepEqual(review.cases.map(c=>c.pass),[true,false,true]);
 assert.equal(review.issue?.line,1);assert.equal(review.issue?.column,7);
 assert.match(review.issue?.message??'',/equal/i);
});
test('a correct bounded expression passes the declared cases without executing submitted code',()=>{
 const review=checkComparison('  total >= threshold;');
 assert.equal(review.passed,true);assert.equal(review.supported,true);
 assert.equal(review.cases.length,3);assert.equal(review.issue,null);
 assert.match(review.mode,/no submitted JavaScript execution/);
});
test('unsupported expressions, additional statements and oversized input are rejected before criteria evaluation',()=>{
 for(const value of ['','\ntotal >= threshold','total => threshold','total > threshold; fetch("https://example.com")','total + 1 >= threshold','total >= other','x'.repeat(121)]){
  const review=checkComparison(value);assert.equal(review.supported,false,value);assert.equal(review.passed,false,value);assert.equal(review.cases.length,0,value);assert.ok(review.issue?.message);
 }
});
