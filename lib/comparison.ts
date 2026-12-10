export type ComparisonReview={
 mode:string;supported:boolean;passed:boolean;
 cases:{total:number;threshold:number;expected:boolean;actual:boolean;pass:boolean}[];
 issue:{line:number;column:number;message:string;why:string}|null;
};
/** A deliberately bounded grammar. Never eval/compile or execute submitted text. */
export function checkComparison(expression:string):ComparisonReview{
 const mode='Prepared expression criteria; no submitted JavaScript execution';
 const match=expression.length<=120?expression.match(/^[ \t]*total[ \t]*(>=|>|<=|<|===|!==)[ \t]*threshold[ \t]*;?[ \t]*$/):null;
 if(!match)return {mode,supported:false,passed:false,cases:[],issue:{line:1,column:Math.max(1,expression.search(/[^\w\s]/)+1),message:'This expression is outside the prepared activity grammar.',why:'Use total, one comparison operator, and threshold in that order. This activity accepts only >, >=, <, <=, === or !==, with an optional final semicolon and a 120-character limit. It does not judge the validity of other JavaScript.'}};
 const operator=match[1];
 const compare=(a:number,b:number)=>{switch(operator){case '>':return a>b;case '>=':return a>=b;case '<':return a<b;case '<=':return a<=b;case '===':return a===b;default:return a!==b;}};
 const cases=[999,1000,1001].map(total=>{const threshold=1000,expected=total>=threshold,actual=compare(total,threshold);return {total,threshold,expected,actual,pass:expected===actual};});
 const passed=cases.every(c=>c.pass);
 return {mode,supported:true,passed,cases,issue:passed?null:{line:1,column:expression.indexOf(operator)+1,message:'The comparison does not match every prepared case. Check the case equal to the threshold as well as the cases below and above it.',why:'The fictional exercise policy requires human approval when the amount reaches the threshold. The operator changes which numeric cases return true. Inspect the failing rows before changing it; this feedback does not describe a Dataverse or Microsoft runtime result.'}};
}
