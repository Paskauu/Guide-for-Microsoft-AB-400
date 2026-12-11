import type { Section } from './types';

export const pilotLessonId = 'M03.L01';
export const pilotNextLessonId = 'M03.L02';
export const pilotRuleId = 'update-rule';
export const pilotPracticeId = 'guided-practice';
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
<p id="pilot-rule-omitted-fields" class="pilot-rule" tabindex="-1"><strong>What changes?</strong> Send the fields you want to change. In this example, a field you leave out keeps its stored value.</p>
<p><strong>PATCH</strong> is the method that asks Dataverse to update part of a record. The method tells the service what to do; the address points to the record and the body lists the values to change.</p>
<p id="pilot-rule-no-content" tabindex="-1">A successful update can return <strong>204 No Content</strong>: the update succeeded and the response has no body. It does not mean a manager approved the purchase. Maya’s request is still pending.</p>`,
  },
  {
    id: pilotPracticeId,
    title: 'Practice the update',
    label: 'Practice the update',
    eyebrow: 'Guided practice',
    minutes: 0,
    html: '<p>Try two decisions about updates. Check each choice when you’re ready, or move on without answering.</p>',
  },
] as const satisfies readonly (Section & { label: string; eyebrow: string })[];

export const pilotStepHref = (sectionId: string) => `#lesson/${pilotLessonId}/${sectionId}`;

// These IDs identify saved checks. Keep their meaning stable and out of the assessment banks.
export const pilotQuestions = [
  {
    id: 'guided-update-omission',
    prompt: 'Maya sends only the corrected title. What happens to the amount and approval status of PR-1042?',
    ruleAnchor: 'pilot-rule-omitted-fields',
    correctOption: 'keep-omitted',
    options: [
      { id: 'reset-omitted', text: 'Both fields reset to their defaults.', reason: 'PATCH is a partial update, not a replacement. The omitted amount and approval keep their stored values.' },
      { id: 'keep-omitted', text: 'Both fields keep their stored values.', reason: 'PATCH applies the title change only. The omitted amount and approval keep their stored values.' },
      { id: 'approve-on-save', text: 'The amount stays at $840 and approval changes to Approved.', reason: 'Fixing a title is not an approval decision. The omitted amount and approval keep their stored values.' },
    ],
  },
  {
    id: 'guided-update-no-content',
    prompt: 'On a different request, Luis sends a PATCH with a new delivery date. Dataverse returns 204 No Content. What can he conclude?',
    ruleAnchor: 'pilot-rule-no-content',
    correctOption: 'updated-no-body',
    options: [
      { id: 'manager-approved', text: 'The manager approved the purchase.', reason: 'The response reports a successful update with no response body, not a manager’s decision about the purchase.' },
      { id: 'nothing-saved', text: 'No update was saved because the response was empty.', reason: 'An empty response body is expected with 204. The update succeeded.' },
      { id: 'updated-no-body', text: 'The update succeeded, and the response has no body.', reason: 'The update succeeded and there is no response body. That does not tell Luis anything about purchase approval.' },
    ],
  },
] as const;
