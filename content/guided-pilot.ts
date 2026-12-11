import type { Section } from './types';

export const pilotLessonId = 'M03.L01';
export const pilotNextLessonId = 'M03.L02';
export const pilotRuleId = 'update-rule';
export const pilotTitle = 'Update one Dataverse field';
export const pilotRecord = {
  id: 'PR-1042',
  before: 'Office equipmnt',
  after: 'Office equipment',
  amount: '$840',
  approval: 'Pending',
};

// The guided introduction shares the existing lesson's time budget.
export const pilotSteps = [
  {
    id: 'see-the-change',
    title: 'See what Maya changes',
    label: 'See the change',
    eyebrow: 'Worked example',
    minutes: 0,
    html: `<p>In this separately prepared update exercise, Maya spots a typo in purchase request ${pilotRecord.id}. She sends the corrected title, “${pilotRecord.after}”, and leaves the amount and approval status out of the request.</p>`,
  },
  {
    id: pilotRuleId,
    title: 'Send only the fields you want to change',
    label: 'Learn the update rule',
    eyebrow: 'The update rule',
    minutes: 0,
    html: `<p>Maya tells Dataverse to change the title on one record. The instruction says nothing about the amount or approval.</p>
<p class="pilot-rule"><strong>What changes?</strong> Send the fields you want to change. In this example, a field you leave out keeps its stored value.</p>
<p><strong>PATCH</strong> is the method that asks Dataverse to update part of a record. The method tells the service what to do; the address points to the record and the body lists the values to change.</p>
<p>A successful update can return <strong>204 No Content</strong>: the update succeeded and the response has no body. It does not mean a manager approved the purchase. Maya’s request is still pending.</p>`,
  },
] as const satisfies readonly (Section & { label: string; eyebrow: string })[];

export const pilotStepHref = (sectionId: string) => `#lesson/${pilotLessonId}/${sectionId}`;
