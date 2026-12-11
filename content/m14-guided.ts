import type { GuidedLessonSpec } from './guided-types';

export const guidedM14 = [
  {
    lessonId: 'M14.L01', title: 'Explain a draft without approving it', topic: 'Foundry and Copilot Studio',
    lead: 'Alice asks whether PR-1042 was approved. Show how an assistant can answer and where the decision belongs.',
    steps: [
      { id: 'explain-the-draft-record', title: 'Answer from the purchase record', label: 'See what Alice can learn', eyebrow: 'Worked example', html: '<p>Alice asks, “Has PR-1042 been approved?” Her permitted read shows Draft, and a separate read shows an active supplier. The assistant can report both. Even if Alice asks it to submit, neither read establishes submission.</p>' },
      { id: 'purchase-agent-boundaries-rule', title: 'Explain facts and let the service decide', label: 'Separate assistance from authority', eyebrow: 'Explanation', html: `<p id="reads-do-not-establish-submission" tabindex="-1"><strong>Say what the records actually show.</strong> Draft and active are supported by the reads. Submitted would require evidence from the submission operation. Connecting each claim to its actual source is called grounding.</p>
<p id="use-current-threshold-policy" tabindex="-1"><strong>Use the current rules for the numbers.</strong> The service compares the validated 840 USD amount with the threshold applicable to its currency and date. Changing the case policy from 1000 USD to 800 USD changes the comparison. It still does not settle permission, supplier eligibility or the final decision. The agent can explain this deterministic check; it does not enforce it by writing the explanation.</p>` },
      { id: 'guided-practice', title: 'Check the assistant’s claim and the changed threshold', label: 'Practice placing the decision', eyebrow: 'Guided practice', html: '<p>Choose what a draft and supplier read justify. Then decide who should apply a changed threshold to the same purchase.</p>' },
    ],
    worked: { kind: 'sequence', label: 'PR-1042 / 840 USD', title: 'Trace the request to the evidence', items: [
      { label: 'Alice asks', detail: 'The agent interprets an approval question and selects permitted reads.' },
      { label: 'Read evidence', detail: 'PR-1042 is Draft and SUP-208 is active in these prepared results.' },
      { label: 'Service checks', detail: 'A proposed action would need identity, current state and applicable policy.' },
      { label: 'Recorded outcome', detail: 'Only an authorized operation establishes a change. No write here.' },
    ] },
    result: 'The assistant says PR-1042 is Draft. Being below the fictional 1000 USD threshold does not make it approved.',
    depth: { label: 'Decide which platform should own the agent', html: '<p>Evaluate Copilot Studio for a maintained maker-authored policy assistant on supported channels. Evaluate a supported Microsoft Foundry code-based path when the team needs custom orchestration and owns its code. Verify the exact runtime, identity and lifecycle requirements for either choice.</p>' },
    practice: [
      { questionId: 'M14.Q03', ruleAnchor: 'reads-do-not-establish-submission' },
      { questionId: 'M14.L01.Q02', ruleAnchor: 'use-current-threshold-policy' },
    ],
    reviews: [
      { id: 'recall-m14-l01-permit', practiceId: 'M14.Q03', correctOption: 'report-permit-draft', prompt: 'A parks assistant is asked to file a permit. It receives a draft permit and a valid applicant record, but no filing result. What can it tell the applicant?', options: [
        { id: 'assume-filed', text: 'The permit was filed because the applicant is valid.', reason: 'Applicant validity is not evidence that the filing operation ran.' },
        { id: 'report-permit-draft', text: 'The permit is in Draft and the applicant is valid; filing has not been established.', reason: 'The available evidence supports two read facts and no completion claim.' },
        { id: 'assume-denied', text: 'The permit was denied because the latest record was Draft.', reason: 'Draft does not establish a denial either.' },
      ] },
      { id: 'recall-m14-l01-expense-policy', practiceId: 'M14.L01.Q02', correctOption: 'apply-current-expense-policy', prompt: 'A travel claim was under the review limit in an old policy memo. A newer policy applies to this claim’s date and currency and would route it to review. The assistant still quotes the old memo. What should control routing?', options: [
        { id: 'use-text-revision', text: 'Let the assistant pick the memo that explains the claim best.', reason: 'Writing quality cannot determine which policy applies.' },
        { id: 'freeze-earlier-policy', text: 'Keep the earlier comparison because it was already shown to the user.', reason: 'A previous explanation does not fix the policy for the operation.' },
        { id: 'apply-current-expense-policy', text: 'Have the service use the applicable policy version and verified claim amount, and let the assistant explain the result.', reason: 'The service controls the numeric decision using the actual inputs. The explanation reports it.' },
      ] },
    ],
  },
  {
    lessonId: 'M14.L02', title: 'Find the purchase record, not just the table', topic: 'Dataverse tools in a Foundry agent',
    lead: 'Alice asks for the amount and state of PR-1042. A table description cannot tell her either value.',
    steps: [
      { id: 'follow-the-agent-record-read', title: 'Read PR-1042 under Alice’s permitted identity', label: 'See the purchase read', eyebrow: 'Worked example', html: '<p>Use the record tool to request the needed purchase fields. In the prepared result Alice sees PR-1042, 840 USD and Draft. A separate approval attempt is denied. The denied write does not erase the permitted read.</p>' },
      { id: 'agent-record-evidence-rule', title: 'Keep each result tied to its operation and row', label: 'Read the evidence correctly', eyebrow: 'Explanation', html: `<p id="report-read-and-denial-separately" tabindex="-1"><strong>A read and a write can have different permissions.</strong> A custom agent calls a Dataverse Model Context Protocol (MCP) server through its configured client. Report the returned amount and Draft state separately from the denied approval. A denial is not a business decision or a completed write.</p>
<p id="resolve-the-actual-row" tabindex="-1"><strong>A familiar label may match more than one row.</strong> If the data query returns two PR-1042 rows, keep that ambiguity visible. Resolve the intended row’s actual identity before proposing any action, then check its current state and permission.</p>` },
      { id: 'guided-practice', title: 'Report a denied action and resolve duplicate labels', label: 'Practice reading tool outcomes', eyebrow: 'Guided practice', html: '<p>Decide which facts survive a separate denial. Then handle a query that matches two purchases with the same label.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Prepared Dataverse tool turn', title: 'From Alice’s question to a bounded answer', items: [
      { label: 'Client selects a tool', detail: 'Ask for name, amount and state for PR-1042 rather than read a table description.' },
      { label: 'Server and service check access', detail: 'The environment, supported connection and effective identity constrain the call.' },
      { label: 'Two outcomes', detail: 'The permitted read shows Draft / 840 USD; the prepared approval write is denied.' },
      { label: 'Reply to Alice', detail: 'Report the observed read facts and the denied effect without inventing approval.' },
    ] },
    result: 'The prepared answer can report Draft and 840 USD for the matched record. It cannot claim an approval change.',
    depth: { label: 'Check tool shape and the actual principal', html: '<p>Use documented metadata tools for definitions and a permitted <code>read_query</code> for record data. A shared identity does not automatically carry Alice’s rights. Confirm endpoint, client, token audience and downstream permissions; keep correlation and result status, not bearer tokens, in diagnostics.</p>' },
    practice: [
      { questionId: 'M14.Q06', ruleAnchor: 'report-read-and-denial-separately' },
      { questionId: 'M14.L02.Q03', ruleAnchor: 'resolve-the-actual-row' },
    ],
    reviews: [
      { id: 'recall-m14-l02-claim', practiceId: 'M14.Q06', correctOption: 'state-read-and-denial', prompt: 'An insurance assistant reads a claim as Open but is denied when trying to assign an adjuster. What should it show?', options: [
        { id: 'state-read-and-denial', text: 'The claim read showed Open, and assigning the adjuster was denied.', reason: 'The allowed read and denied update establish separate facts.' },
        { id: 'state-claim-denied', text: 'The claim itself was denied.', reason: 'A permission denial is not a decision on the claim.' },
        { id: 'hide-open-result', text: 'Report no claim data because one tool call was denied.', reason: 'The separate permitted read still supports the Open status.' },
      ] },
      { id: 'recall-m14-l02-dock', practiceId: 'M14.L02.Q03', correctOption: 'resolve-dock-record', prompt: 'Two terminals each have a gate nicknamed Dock 4. A coordinator asks the assistant to close Dock 4 for repairs, but the read returns both rows. What should happen next?', options: [
        { id: 'close-recent-dock', text: 'Select the row listed first and proceed.', reason: 'Result order does not identify the intended terminal.' },
        { id: 'resolve-dock-record', text: 'Clarify the terminal, resolve the unique gate and evaluate the action for that record.', reason: 'The same nickname does not make the two gates interchangeable.' },
        { id: 'close-both-docks', text: 'Apply the request to both matching gates.', reason: 'The instruction named one gate and does not authorize two changes.' },
      ] },
    ],
  },
  {
    lessonId: 'M14.L03', title: 'Send a review question to the right assistant', topic: 'Agent connections and workflow handoffs',
    lead: 'Alice asks which review route applies to PR-1042. Follow what the coordinator sends and what it can report back.',
    steps: [
      { id: 'trace-the-review-handoff', title: 'Ask a policy assistant for one review recommendation', label: 'Follow the handoff', eyebrow: 'Worked example', html: '<p>The custom coordinator sends the policy question and allowed context to the published assistant. The reply recommends review for PR-1042. It does not create a draft or approve the purchase.</p>' },
      { id: 'review-agent-handoff-rule', title: 'Check the direction of the call and the meaning of the reply', label: 'Read the handoff contract', eyebrow: 'Explanation', html: `<p id="coordinator-consumes-published-agent" tabindex="-1"><strong>Start with who calls whom.</strong> When the coordinator’s code asks the published Copilot Studio agent, use the supported Copilot Studio client library and verify the target harness, identity and conversation contract. A Copilot Studio main agent calling a coded specialist is a different direction and connection.</p>
<p id="accepted-child-run-is-pending" tabindex="-1"><strong>Accepted means the work was taken, not that it finished.</strong> If a child operation returns Accepted and a run reference, show pending and retain that reference. Use the child’s documented way of getting the final result before claiming a draft was saved.</p>` },
      { id: 'guided-practice', title: 'Draw the outgoing call and interpret the child’s response', label: 'Practice following both boundaries', eyebrow: 'Guided practice', html: '<p>Pick the client path when coordinator code asks the published agent. Then decide what to show for a child run that is only accepted.</p>' },
    ],
    worked: { kind: 'sequence', label: 'PR-1042 / needsReview', title: 'Track the question, recommendation and effect separately', items: [
      { label: 'Caller', detail: 'The coordinator sends the review question with permitted context.' },
      { label: 'Published agent', detail: 'The Copilot Studio policy assistant returns its policy reasoning.' },
      { label: 'Application handoff', detail: 'Map the reply to a request reference, policy version, recommendation and evidence reference.' },
      { label: 'Optional workflow', detail: 'Reread the current request under the effective identity before any governed action.' },
    ] },
    result: 'The policy assistant recommends review. A draft remains unconfirmed until its own operation establishes the result.',
    depth: { label: 'Compare connection and automation paths', html: '<p>The documented preview connection from a standard-harness main agent uses a Microsoft 365 Agents SDK specialist messaging endpoint and supported authentication. Agent-to-agent protocol (A2A) and Dataverse MCP tools are different contracts. Verify whether the target uses a standard-harness agent flow or the separate workflow experience; do not assume direct conversion.</p>' },
    practice: [
      { questionId: 'M14.Q08', ruleAnchor: 'coordinator-consumes-published-agent' },
      { questionId: 'M14.L03.Q02', ruleAnchor: 'accepted-child-run-is-pending' },
    ],
    reviews: [
      { id: 'recall-m14-l03-benefits-agent', practiceId: 'M14.Q08', correctOption: 'consume-benefits-agent', prompt: 'An employee portal has a coded coordinator and must ask an existing published Copilot Studio benefits assistant a question. The benefits assistant does not call the portal. Which path fits?', options: [
        { id: 'expose-portal-specialist', text: 'Expose the portal as an SDK specialist for the benefits assistant to call.', reason: 'That reverses the requested direction.' },
        { id: 'call-dataverse-mcp-instead', text: 'Open a Dataverse MCP connection and send the conversation there.', reason: 'Data tools are not the published agent conversation contract.' },
        { id: 'consume-benefits-agent', text: 'Use the supported published-agent client path in the coordinator and check target compatibility.', reason: 'The coordinator is the caller; the published assistant owns the response.' },
      ] },
      { id: 'recall-m14-l03-archive-run', practiceId: 'M14.L03.Q02', correctOption: 'track-archive-run', prompt: 'An archive worker returns Accepted and run AR-28 before copying any files. What should the requesting app show?', options: [
        { id: 'track-archive-run', text: 'Show pending and keep AR-28 for the worker’s defined completion check.', reason: 'The run reference lets the app find later evidence of the actual copy.' },
        { id: 'show-archive-ready', text: 'Show Archive ready because the request was accepted.', reason: 'Acceptance is not a result that files were copied.' },
        { id: 'start-fresh-copy', text: 'Start a second run immediately because there were no completed files in the reply.', reason: 'That ignores the already accepted work and may create conflicting attempts.' },
      ] },
    ],
  },
  {
    lessonId: 'M14.L04', title: 'Answer from records Alice can read', topic: 'Work IQ, Dataverse Ask and data permissions',
    lead: 'Ask the same PR-1042 question as Alice and Ben. The mapped business context stays the same; the permitted evidence can change.',
    steps: [
      { id: 'compare-alice-and-ben-context', title: 'Keep each answer inside the caller’s access', label: 'Compare who can see what', eyebrow: 'Worked example', html: '<p>Alice’s prepared Ask response shows PR-1042 as Draft for 840 USD and its supplier as Active. Ben cannot read her row. His prepared result supplies no usable match. It does not show that the purchase is absent.</p>' },
      { id: 'caller-context-evidence-rule', title: 'Map the terms, then check who can see the evidence', label: 'Separate meaning from access', eyebrow: 'Explanation', html: `<p id="ground-ask-with-caller-evidence" tabindex="-1"><strong>Knowing what PR means does not grant a read.</strong> The <code>PurchasingContext</code> semantic model defines terms and relationships. Use Dataverse Ask under the intended caller’s access, attach available source links to the returned facts and leave approval to its own operation. A successful response is context, not a write.</p>
<p id="keep-derived-context-permission-aware" tabindex="-1"><strong>A summary can expose the same protected facts as a row.</strong> Evaluate Ben’s access independently. Do not reuse Alice’s cached answer unless the reuse path can establish that Ben is authorized to receive those facts. An empty permitted result, a denial and a service error are different outcomes.</p>` },
      { id: 'guided-practice', title: 'Ground Alice’s answer and protect the cached result', label: 'Practice permitted context', eyebrow: 'Guided practice', html: '<p>Choose what the adapter should pass along from Alice’s Ask result, then handle the same question from Ben.</p>' },
    ],
    worked: { kind: 'comparison', label: 'PR-1042 / PurchasingContext', title: 'Same question, different allowed context', reference: 'Prepared Dataverse Ask results. Neither caller changes the purchase.', rows: [
      { label: 'Semantic scope', before: 'Alice: purchase, supplier and decision relationships', after: 'Ben: same model, no change to his access' },
      { label: 'Usable evidence', before: 'Alice: 840 USD, Draft, SUP-208 Active, with available source links', after: 'Ben: no usable match under his access' },
      { label: 'Allowed answer', before: 'Describe the returned facts', after: 'Say the context could not be established; do not copy Alice’s facts' },
    ] },
    result: 'Only Alice’s prepared result supports the purchase summary. Neither answer establishes an approval or order.',
    depth: { label: 'Distinguish Ask from the specific retrieve tool', html: '<p>Dataverse Ask uses a configured environment, caller access and a named semantic model. The technical reference’s Work IQ <code>retrieve</code> example has its own preview and source limits: a Dataverse schema entry does not make Dataverse a supported source for that tool. Use a precise supported source operation for an exact value used in a business rule.</p>' },
    practice: [
      { questionId: 'M14.L04.Q01', ruleAnchor: 'ground-ask-with-caller-evidence' },
      { questionId: 'M14.L04.Q03', ruleAnchor: 'keep-derived-context-permission-aware' },
    ],
    reviews: [
      { id: 'recall-m14-l04-training-request', practiceId: 'M14.L04.Q01', correctOption: 'return-training-evidence', prompt: 'A staff assistant uses a course-request model. Its permitted result says Waitlisted, shows the fee and cites the enrollment record. The user had asked if the seat was booked. What should the adapter return?', options: [
        { id: 'mark-seat-booked', text: 'Mark the seat Booked because the record and fee were returned.', reason: 'A read of a fee and waitlist state does not establish enrollment.' },
        { id: 'return-training-evidence', text: 'Return Waitlisted and the fee with their source, and do not claim a booking.', reason: 'Those are the returned facts; only the enrollment operation can establish a booked seat.' },
        { id: 'omit-waitlist-fact', text: 'Return only the fee because a status value is always a write result.', reason: 'A read can supply the recorded state without changing it.' },
      ] },
      { id: 'recall-m14-l04-budget-cache', practiceId: 'M14.L04.Q03', correctOption: 'recheck-budget-access', prompt: 'A department head received a summary containing restricted budget figures. A contractor asks the same question and the app finds the head’s cached summary. What is the safe next step?', options: [
        { id: 'share-without-link', text: 'Show the cached answer without its link to the source.', reason: 'Removing the link does not protect the restricted numbers in the answer.' },
        { id: 'reuse-by-question', text: 'Reuse it because the question and semantic model match.', reason: 'Identical questions do not imply equal authorization.' },
        { id: 'recheck-budget-access', text: 'Evaluate what the contractor may see and only include evidence authorized for the contractor.', reason: 'The delivery of derived text must preserve the underlying access boundary.' },
      ] },
    ],
  },
  {
    lessonId: 'M14.L05', title: 'Show the reply in the right conversation', topic: 'Copilot Studio client and activity streams',
    lead: 'Alice asks about PR-1042 without submitting it. Track how the app gets a reply and what ending the chat means.',
    steps: [
      { id: 'follow-the-python-conversation', title: 'Start the conversation, then show the answer', label: 'Trace Alice’s conversation', eyebrow: 'Worked example', html: '<p>The app signs Alice in to the supported published target. The prepared startup supplies a conversation ID. The app uses that ID to ask about PR-1042 and displays the reply Draft. Ending the conversation does not change the purchase.</p>' },
      { id: 'client-conversation-evidence-rule', title: 'Continue the right chat and keep purchase state separate', label: 'Read the two kinds of state', eyebrow: 'Explanation', html: `<p id="continue-by-conversation-id" tabindex="-1"><strong>Use the reference that startup actually returned.</strong> The Python client yields activities over time. Read the startup activities, keep the conversation ID and pass it to the question. If startup gives no usable ID, show an initialization failure rather than continue an invented conversation.</p>
<p id="separate-conversation-and-business-state" tabindex="-1"><strong>Ending the chat is not finishing a purchase.</strong> Display message activity text and handle an end-of-conversation activity as chat state. Update purchase state only when its own authorized operation returns that result.</p>` },
      { id: 'guided-practice', title: 'Handle conversation startup and the end activity', label: 'Practice reading client activities', eyebrow: 'Guided practice', html: '<p>Trace the recorded conversation ID through the call, then correct a workspace that reports submission when the chat ends.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Prepared delegated client conversation', title: 'Sign in, keep the reference, distinguish the replies', items: [
      { label: 'Target and sign-in', detail: 'Check exact harness and library support, then acquire the required user token.' },
      { label: 'Start the conversation', detail: 'Read returned activities and retain their conversation ID.' },
      { label: 'Ask in that same chat', detail: 'Show the message that PR-1042 is Draft.' },
      { label: 'End the conversation', detail: 'End the chat view; leave PR-1042 as Draft.' },
    ] },
    result: 'Alice sees the reply in the intended conversation. The prepared activity stream contains no evidence of a submission.',
    depth: { label: 'Read the Python fragment and verify its runtime', html: '<p>The reference uses <code>async for</code> over startup and reply activities. The interactive Microsoft Entra sign-in and the agent’s conversation authentication settings are separate. Verify the exact supported identity, client version, harness and host. A Python reading fragment neither runs in a browser nor proves the integration works.</p>' },
    practice: [
      { questionId: 'M14.Q15', ruleAnchor: 'continue-by-conversation-id' },
      { questionId: 'M14.Q16', ruleAnchor: 'separate-conversation-and-business-state' },
    ],
    reviews: [
      { id: 'recall-m14-l05-support-chat', practiceId: 'M14.Q15', correctOption: 'use-support-conversation', prompt: 'Support-chat startup returns a greeting and then a conversation ID C-91. The user wants a follow-up in that same chat. Which client behavior preserves it?', options: [
        { id: 'ask-after-greeting', text: 'Use the greeting as the conversation reference and ask immediately.', reason: 'Message text is not a continuation identifier.' },
        { id: 'use-support-conversation', text: 'Consume startup activities to get C-91, ask with that ID and handle the returned activity types.', reason: 'The returned identity locates the established conversation; each reply activity has its own meaning.' },
        { id: 'open-fresh-chat', text: 'Start a new chat for the follow-up and copy the old greeting.', reason: 'Copying displayed text does not keep the same conversation.' },
      ] },
      { id: 'recall-m14-l05-delivery-chat', practiceId: 'M14.Q16', correctOption: 'keep-delivery-scheduled', prompt: 'A delivery chat says a pickup is Scheduled, then produces its terminal activity. No pickup service result was returned. What should the app update?', options: [
        { id: 'keep-delivery-scheduled', text: 'Close the conversation and leave the displayed pickup state Scheduled.', reason: 'The terminal activity ends the chat and provides no proof of pickup.' },
        { id: 'mark-picked-up', text: 'Mark the pickup complete because the chat ended normally.', reason: 'The chat has no authority over the pickup record.' },
        { id: 'mark-cancelled', text: 'Cancel the pickup because the assistant can no longer answer.', reason: 'The absence of further messages supplies no cancellation evidence.' },
      ] },
    ],
  },
] satisfies readonly GuidedLessonSpec[];
