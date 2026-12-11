import type { Lesson,LessonEnrichment } from "../content/types";
import type { GuidedLesson } from "../content/guided-types";
export function parseStudyRoute(hash:string){
 let route:string;try{route=decodeURIComponent(hash.replace(/^#/,'' )).replace(/\/+$/,'')||'home';}catch{return {route:'not-found',section:''};}
 if(!/^(home|path|practice|progress|session|exercise)$/.test(route)&&!/^((lesson|module|result)\/[^/]+)(\/[^/]+)?$/.test(route)&&!/^review\/[^/]+$/.test(route))return {route:'not-found',section:''};
 return {route,section:route.split('/')[2]||''};
}
export function purchaseDecision(totalInput:string,thresholdInput:string):{valid:boolean;route:'approval'|'direct'|null;explanation:string}{
 const total=Number(totalInput),threshold=Number(thresholdInput);
 if(!totalInput.trim()||!thresholdInput.trim()||!Number.isFinite(total)||!Number.isFinite(threshold)||total<0||threshold<0)return {valid:false,route:null,explanation:'Enter a finite amount and threshold, both zero or greater. A missing amount is not treated as zero.'};
 return total>=threshold?{valid:true,route:'approval',explanation:`${total} is greater than or equal to ${threshold}. This fictional policy routes the request for a human approval decision; it does not automatically approve it.`}:{valid:true,route:'direct',explanation:`${total} is below ${threshold}. This fictional policy uses the standard purchasing route. Other validation and authorization requirements still apply.`};
}
export function shouldPauseOnRouteChange(previous: string, next: string) {
  return previous === "session" && next !== "session";
}
export function formatClock(ms: number) {
  const sec = Math.floor(Math.abs(ms) / 1000);
  return `${ms < 0 ? "-" : ""}${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
}
export function plainText(html: string) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
export function searchSections(lessons: Lesson[], term: string, enrichments: LessonEnrichment[] = [], guides?: ReadonlyMap<string, GuidedLesson>) {
  const words = term.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const legacy = lessons
    .flatMap((l) =>
      l.sections.flatMap((s) => {
        const enrichment=enrichments.find(e=>e.lessonId===l.id);
        const resources=[...(enrichment?.figures.filter(f=>f.sectionId===s.id).flatMap(f=>[f.title,f.caption,f.takeaway,...f.nodes.flatMap(n=>[n.label,n.detail]),...f.edges?.map(e=>e.label)??[]])??[]),...(enrichment?.practices?.filter(p=>p.sectionId===s.id).flatMap(p=>[p.title,p.objective,p.initial,p.conclusion,...p.steps.flatMap(t=>[t.title,t.action,t.state,t.explanation])])??[])];
        const text = plainText([s.html,...resources].join(' ')),
          hay = `${l.title} ${s.title} ${text}`.toLowerCase();
        if (!words.every((w) => hay.includes(w))) return [];
        const at = Math.max(0, text.toLowerCase().indexOf(words[0]) - 60);
        return [
          {
            lessonId: l.id,
            moduleId: l.moduleId,
            lesson: l.title,
            sectionId: s.id,
            title: s.title,
            snippet: `${at ? "…" : ""}${text.slice(at, at + 190)}…`,
            score: words.filter((w) => s.title.toLowerCase().includes(w))
              .length,
          },
        ];
      }),
    )
    .sort((a, b) => b.score - a.score)
    .slice(0, 30);
  if (!guides) return legacy;

  const guided = lessons.flatMap(lesson => (guides.get(lesson.id)?.steps ?? []).flatMap(step => {
    const title = step.title.toLowerCase();
    if (!words.every(word => title.includes(word)) || lesson.sections.some(section => section.id === step.id)) return [];
    return [{
      lessonId: lesson.id,
      moduleId: lesson.moduleId,
      lesson: lesson.title,
      sectionId: step.id,
      title: step.title,
      snippet: `${plainText(step.html).slice(0, 190)}…`,
      score: words.length,
    }];
  }));
  const phrase = words.join(' ');
  const exactTitle = (result: { title: string }) => result.title.toLowerCase() === phrase;
  const exact = guided.filter(exactTitle);
  // Repeated exact titles must all remain reachable, even beyond the usual 30 results.
  if (exact.length) return legacy.some(exactTitle) ? [...legacy, ...exact] : [...exact, ...legacy];
  return [...legacy, ...guided].slice(0, 30);
}
export type PayloadIssue = {
  path: string;
  message: string;
  line?: number;
  column?: number;
};
export function validatePayload(code: string): {
  valid: boolean;
  mode: string;
  issues: PayloadIssue[];
} {
  const issues: PayloadIssue[] = [];
  let value: unknown;
  try {
    value = JSON.parse(code);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Invalid JSON";
    const p = msg.match(/position (\d+)/i),
      lc = msg.match(/line (\d+) column (\d+)/i);
    let line = lc ? Number(lc[1]) : undefined,
      column = lc ? Number(lc[2]) : undefined;
    if (p && !line) {
      const before = code.slice(0, Number(p[1]));
      line = before.split("\n").length;
      column = before.length - before.lastIndexOf("\n");
    }
    return {
      valid: false,
      mode: "JSON parsing + prepared criteria",
      issues: [{ path: "syntax", message: msg, line, column }],
    };
  }
  if (!value || typeof value !== "object" || Array.isArray(value))
    issues.push({
      path: "root",
      message:
        "The request body must be a JSON object: a set of named properties inside braces.",
    });
  else {
    const o = value as Record<string, unknown>;
    if (typeof o.title !== "string" || !o.title.trim())
      issues.push({
        path: "title",
        message:
          "The title must be a non-empty JSON string. Use double quotes around its value.",
      });
    if (typeof o.total !== "number" || !Number.isFinite(o.total) || o.total < 0)
      issues.push({
        path: "total",
        message:
          "The total must be a finite number greater than or equal to zero. A quoted number is a string and does not meet this contract.",
      });
    if (
      typeof o.supplierCode !== "string" ||
      !/^SUP-\d{3,}$/.test(o.supplierCode)
    )
      issues.push({
        path: "supplierCode",
        message:
          "This fictional contract expects a supplier code such as SUP-208, with at least three digits after SUP-.",
      });
    for (const key of Object.keys(o))
      if (!["title", "total", "supplierCode"].includes(key))
        issues.push({
          path: key,
          message:
            "This prepared contract allows only title, total, and supplierCode. Remove the extra property for this exercise.",
        });
    for (const issue of issues) {
      const at = code.indexOf(`"${issue.path}"`);
      if (at >= 0) issue.line = code.slice(0, at).split("\n").length;
    }
  }
  return {
    valid: issues.length === 0,
    mode: "JSON parsing + prepared criteria",
    issues,
  };
}
