import type { Section } from './types';
import type { GuidedLessonSpec } from './guided-types';

export const pilotLessonId = 'M03.L01';
const pilotRuleId = 'update-rule';
const pilotPracticeId = 'guided-practice';
const pilotRecord = {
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

// These IDs identify saved checks. Keep their meaning stable and out of the assessment banks.
const pilotQuestions = [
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

// Stable IDs identify saved reviews; this order breaks ties between practice checks.
const pilotReviews = [
  {
    id: 'recall-omitted-fields',
    practiceId: 'guided-update-omission',
    prompt: 'On sample request PR-2308, Erin sends a PATCH with only the new amount. The delivery date is already set and the request is Approved. What stays the same?',
    correctOption: 'keep-date-and-approval',
    options: [
      { id: 'approval-resets', text: 'The delivery date stays, but approval resets to Pending.', reason: 'Changing only the amount does not reset approval in this example. The omitted delivery date and approval keep their stored values.' },
      { id: 'clear-date-and-approval', text: 'Both the delivery date and approval are cleared.', reason: 'Leaving fields out of this PATCH does not clear them. The delivery date and approval keep their stored values.' },
      { id: 'keep-date-and-approval', text: 'Both the delivery date and approval stay the same.', reason: 'Only the amount was sent. The omitted delivery date and approval keep their stored values.' },
    ],
  },
  {
    id: 'recall-no-content',
    practiceId: 'guided-update-no-content',
    prompt: 'On sample request PR-2417, Nia updates the shipping address. Dataverse replies 204 No Content. What can Nia tell her colleague?',
    correctOption: 'address-saved',
    options: [
      { id: 'address-saved', text: 'The address update succeeded; there is no response body.', reason: '204 confirms the update without returning a body. It does not report a purchase approval.' },
      { id: 'address-not-saved', text: 'The address did not save because no record came back.', reason: 'The lack of a response body is expected with 204. The address update succeeded.' },
      { id: 'purchase-approved', text: 'The purchase was approved when the address changed.', reason: '204 reports the success of the update, not a purchase approval decision.' },
    ],
  },
] as const;

export const guidedM03L01 = {
  lessonId: pilotLessonId,
  title: 'Update one',
  accent: 'Dataverse field',
  topic: 'Dataverse',
  lead: 'Maya needs to fix a title on a purchase request. See how to keep its amount and approval status unchanged.',
  steps: pilotSteps,
  worked: {
    kind: 'comparison', reference: pilotRecord.id, label: 'Purchase request', title: 'Maya’s request',
    rows: [
      { label: 'Title', before: pilotRecord.before, after: pilotRecord.after },
      { label: 'Amount', before: pilotRecord.amount, after: pilotRecord.amount },
      { label: 'Approval', before: pilotRecord.approval, after: pilotRecord.approval },
    ],
  },
  result: 'Dataverse saves the new title on the same record. The amount and approval status stay as they were.',
  context: 'A record is one saved item. Here, it is Maya’s purchase request.',
  depth: {
    label: 'Read the PATCH request',
    html: `<p>In the creation example, <code>ab_name</code> was <strong>${pilotRecord.id}</strong>. For this update exercise, the existing row is already set up with “${pilotRecord.before}” as its title. The request reference stays ${pilotRecord.id}, and the row ID stays the same. This PATCH changes only the title; no other field changes in this example.</p>
<p>Here is the same change in HTTP, the rules a client and a service use to exchange messages. The body uses JSON, a text format for named values. The authorization header is omitted from this reading example.</p>
<pre tabindex="0" aria-label="Example Dataverse update request"><code>PATCH /api/data/v9.2/ab_purchaserequests(11111111-1111-1111-1111-111111111111)
If-Match: *
Content-Type: application/json

${JSON.stringify({ ab_name: pilotRecord.after })}</code></pre>
<p>Leaving out a field is different from sending <code>null</code>, which can clear an optional field. Rules or automation in a real environment may change additional data.</p>
<p><code>If-Match: *</code> prevents Dataverse from creating a missing row. It does not check a specific version; for that, use the row’s exact ETag where optimistic concurrency is supported.</p>
<a href="https://learn.microsoft.com/en-us/power-apps/developer/data-platform/webapi/update-delete-table-rows" target="_blank" rel="noreferrer">Microsoft Learn: Update and delete table rows</a>`,
  },
  practice: pilotQuestions,
  reviews: pilotReviews,
} satisfies GuidedLessonSpec;
