import type { GuidedLessonSpec } from './guided-types';

export const guidedM16 = [
  {
    lessonId: 'M16.L01', title: 'Who reviews exactly 1000 USD?', topic: 'Purchase capstone architecture',
    lead: 'Send the right revision to the right reviewer. Then check what would prove approval and what would prove an order.',
    context: 'This capstone uses a different rule from the M05 exercise: only totals above 1000 USD go to a manager, and both routes need a decision.',
    steps: [
      { id: 'compare-capstone-approval-routes', title: 'Route the purchase at the limit without approving it', label: 'See who reviews the purchase', eyebrow: 'Worked example', html: '<p>A sample purchase totals exactly 1000 USD. The buyer reviews it because the manager sees only amounts above 1000 USD. If the policy instead included the limit, the same amount would go to the manager. In either case the purchase stays unapproved until the authorized decision is recorded.</p>' },
      { id: 'capstone-approval-evidence-rule', title: 'Choose the route, record the decision, then verify the order', label: 'Follow each business decision', eyebrow: 'Explanation', html: `<p id="route-the-current-revision" tabindex="-1"><strong>Compare the current amount, not the old approval.</strong> In this case <code>total &gt; 1000</code> is false at equality, so exactly 1000 USD goes to the buyer. The same validated amount and policy give the same route, a deterministic rule. An older decision does not carry over after the purchase changes.</p>
<p id="establish-an-authorized-decision" tabindex="-1"><strong>Only the valid decision can set Approved.</strong> The receiving service checks the current revision, supplier, state and reviewer authority before recording the result. An agent may summarize why it went to Leon but cannot establish approval. Even a valid decision only establishes the obligation to order; the ERP confirms its own effect.</p>` },
      { id: 'guided-practice', title: 'Route a revised purchase and identify who can approve', label: 'Practice the purchase boundary', eyebrow: 'Guided practice', html: '<p>Predict the reviewer after a change to exactly 1000 USD, then identify the evidence that would make the purchase Approved.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Capstone purchase and order evidence', title: 'From the current total to a confirmed effect', items: [
      { label: 'Three totals', detail: 'PR-1042 r3: 600 + 240 = 840 USD; r4: 600 + 480 = 1080 USD; separate sample: exactly 1000 USD.' },
      { label: 'Route the revision', detail: 'r3 and the equality sample go to the buyer; r4 goes to the manager. None is approved by this comparison.' },
      { label: 'Record the decision', detail: 'An authorized approval of r3 can establish integration intention S-1042-R3, not approval of r4.' },
      { label: 'Check ERP', detail: 'The receiving order system must confirm the effect for that intention.' },
    ] },
    result: 'Exactly 1000 USD goes to the buyer. The new revision needs its own authorized decision, and approval alone is not an ERP order.',
    depth: { label: 'Compare placement and data authority', html: '<p>Keep drafts and early feedback in the app, enforce shared invariants at the receiving service and let integration work reconcile ERP results. Dataverse can hold the purchase, lines, decision and integration intention; the ERP remains authoritative for the external order. A single handler does not create a shared transaction. See <a href="#lesson/M16.L01/placement-critique">the placement comparison</a> for alternatives.</p>' },
    practice: [
      { questionId: 'M16.L01.Q01', ruleAnchor: 'route-the-current-revision' },
      { questionId: 'M16.L01.Q03', ruleAnchor: 'establish-an-authorized-decision' },
    ],
    reviews: [
      { id: 'recall-m16-l01-expedited-freight', practiceId: 'M16.L01.Q01', correctOption: 'reroute-freight-revision', prompt: 'An operations manager approved expedited freight at 27 kg. The package is revised to exactly 25 kg, and the policy sends only weights above 25 kg to the manager. Every revised shipment needs a decision. Who should review it?', options: [
        { id: 'keep-manager-decision', text: 'Keep the manager approval because it already covers a heavier shipment.', reason: 'A decision for the earlier revision does not authorize a changed shipment.' },
        { id: 'reroute-freight-revision', text: 'Send the revised shipment to the ordinary reviewer for a new decision.', reason: 'Exactly 25 kg is not above the limit and the current revision still needs review.' },
        { id: 'approve-at-limit', text: 'Skip authorization because equality is not on the manager route.', reason: 'The rule routes work; it does not approve it.' },
      ] },
      { id: 'recall-m16-l01-scholarship', practiceId: 'M16.L01.Q03', correctOption: 'record-scholarship-decision', prompt: 'An assistant checks scholarship paperwork and says a candidate appears eligible. The amount falls inside the ordinary panel’s limit. What evidence can move the application to Awarded?', options: [
        { id: 'use-assistant-recommendation', text: 'Use the assistant’s recommendation as the award decision.', reason: 'The summary explains possible eligibility, not the authorized effect.' },
        { id: 'use-amount-limit', text: 'Use the amount check as proof the panel awarded it.', reason: 'The comparison selects a review route rather than recording a decision.' },
        { id: 'record-scholarship-decision', text: 'Require the governed operation to record the panel’s authorized decision for the current application.', reason: 'The receiving service must validate the applicable state and authority before changing status.' },
      ] },
    ],
  },
  {
    lessonId: 'M16.L02', title: 'Keep the draft separate from the decision', topic: 'Capstone interface and agent design',
    lead: 'Maya saves a missing line. Show what saved, what Leon can review, and why a multi-panel workspace is more than a form control.',
    steps: [
      { id: 'trace-maya-and-leon-workspaces', title: 'Save Maya’s draft without adding a review item for Leon', label: 'See the two workspaces', eyebrow: 'Worked example', html: '<p>Maya adds a missing line and saves the draft. Her screen can acknowledge the save, but Leon still has nothing to approve. Keep the request out of his review queue until the submission service confirms the state that makes it eligible.</p>' },
      { id: 'purchase-workspace-state-rule', title: 'Show the state the service returned and choose what the interface owns', label: 'Design truthful interface state', eyebrow: 'Explanation', html: `<p id="display-only-confirmed-workflow-state" tabindex="-1"><strong>Show the strongest state the service actually established.</strong> Saved Draft is not Submitted. If the service returns Accepted with a reference, show pending and offer its supported status path. Do not move the purchase to review or resubmit just because the final reply has not arrived.</p>
<p id="design-the-complete-workspace" tabindex="-1"><strong>Design the whole job users do, not just the inputs.</strong> Trace keyboard navigation, editable lines, document access, status and errors for Maya and Leon. A Power Apps code app can fit this supported custom workspace. It still needs supported data/service calls, host enablement and entitlement, target bindings and a receiving service that enforces permission.</p>` },
      { id: 'guided-practice', title: 'Choose a truthful pending state and review the complete app', label: 'Practice the interface design', eyebrow: 'Guided practice', html: '<p>Handle the service’s Accepted reply, then decide what the design needs beyond a choice of client framework.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Maya and Leon / purchase workspace', title: 'Connect what the screen shows to the service that owns it', items: [
      { label: 'Requester journey', detail: 'Maya navigates lines by keyboard, edits the missing line and sees Draft saved.' },
      { label: 'App and supported bindings', detail: 'The custom workspace calls supported data services with reviewed target connections and settings.' },
      { label: 'Receiving service', detail: 'Submission and decision are separate authorized operations; Accepted may still mean pending.' },
      { label: 'Reviewer journey', detail: 'Leon sees eligible work only when the authoritative state supports review.' },
    ] },
    result: 'The line is saved for Maya. That save neither puts work in Leon’s queue nor records a decision.',
    depth: { label: 'Compare a reusable control, an app and an agent', html: '<p>A Power Apps component framework (PCF) control can fit a reusable line total within a supported host. A code app can fit the complete workspace in the <a href="#lesson/M16.L02/code-app-design">D1.2.06 design review</a>. An agent can explain the justification, but its client-to-tool call is separate from conversation integration and backend decision authority.</p>' },
    practice: [
      { questionId: 'M16.L02.Q02', ruleAnchor: 'display-only-confirmed-workflow-state' },
      { questionId: 'M16.L02.Q01', ruleAnchor: 'design-the-complete-workspace' },
    ],
    reviews: [
      { id: 'recall-m16-l02-permit-status', practiceId: 'M16.L02.Q02', correctOption: 'show-permit-pending', prompt: 'A permit service returns Accepted with reference P-44 while it still validates the filing. An inspector should only see confirmed filings. What should the app do?', options: [
        { id: 'show-filing-complete', text: 'Put the permit in the inspector’s queue immediately.', reason: 'Acceptance does not prove the filing reached the eligible state.' },
        { id: 'send-permit-again', text: 'Retry as a new filing until one response says confirmed.', reason: 'That ignores the accepted operation and risks duplicates.' },
        { id: 'show-permit-pending', text: 'Show pending with P-44, follow the supported status path and wait for eligible state before queuing it.', reason: 'Each screen reflects what the receiving service established for this filing.' },
      ] },
      { id: 'recall-m16-l02-lab-workspace', practiceId: 'M16.L02.Q01', correctOption: 'design-lab-boundaries', prompt: 'A lab needs a hosted workspace for keyboard-controlled sample entry, results and restricted documents. Its supported standard form cannot meet that journey. What must a code-app proposal include?', options: [
        { id: 'design-lab-boundaries', text: 'Describe the user flows, supported service contracts and bindings, host requirements and who may perform each operation.', reason: 'The full design must connect the interface to governed services in the actual host and target.' },
        { id: 'pick-component-library', text: 'Specify the component library and leave data access decisions to implementation.', reason: 'A library cannot establish host compatibility, service permissions or target bindings.' },
        { id: 'use-app-owner-access', text: 'Let all users run every operation as the app owner.', reason: 'Owning the app is not authorization for every user to access or change every record.' },
      ] },
    ],
  },
  {
    lessonId: 'M16.L03', title: 'Find the order after the reply goes missing', topic: 'Capstone logic and integration incidents',
    lead: 'An order request times out. Check the receiver before trying again, then trace two deliveries back to the same approved revision.',
    steps: [
      { id: 'follow-the-missing-order-reply', title: 'Look up the original order before another attempt', label: 'Trace the receiver evidence', eyebrow: 'Worked example', html: '<p>In the first sample an order reply is lost. Looking up the original reference finds one committed order. Preserve that result instead of sending a fresh order. The incident ledger shows what can happen if a retry uses a new key for the same intention.</p>' },
      { id: 'capstone-incident-reconciliation-rule', title: 'Join the attempts and inspect the boundary that failed', label: 'Diagnose using the recorded evidence', eyebrow: 'Explanation', html: `<p id="join-attempts-to-the-same-intention" tabindex="-1"><strong>Trace what each attempt was trying to do.</strong> A1 and A2 share approved intention <code>S-1042-R3</code> but use different receiver keys. The two ERP orders support a retry that bypassed receiver duplicate recognition, not proof of duplicate plug-in registration. Reconcile the recognized intention and preserve confirmed effects before considering another write.</p>
<p id="align-the-response-contract" tabindex="-1"><strong>Read the reply that actually arrived.</strong> If the service now returns <code>decisionResult</code> but the connector still expects <code>state</code>, accepted authentication does not fix parsing. Compare the deployed operation and declared response shape, align the connector and caller deliberately, then check both success and failure replies.</p>` },
      { id: 'guided-practice', title: 'Explain the duplicate and diagnose a separate parsing error', label: 'Practice distinguishing two incidents', eyebrow: 'Guided practice', html: '<p>Use the keys to explain the two orders. Then diagnose a caller that reaches the backend but no longer understands its reply.</p>' },
    ],
    worked: { kind: 'sequence', label: 'PR-1042 incident ledger', title: 'Two attempts for r3, a different obligation for r4', items: [
      { label: 'r3 approved', detail: '840 USD, expected one recognized ERP intention: S-1042-R3.' },
      { label: 'A1 / first key', detail: 'Receiver commits ERP-778; the caller loses the reply.' },
      { label: 'A2 / fresh key', detail: 'The same intention produces ERP-779 instead of matching the prior commitment.' },
      { label: 'r4 pending', detail: '1080 USD and a separate manager decision D9 with its own denial evidence. Do not count it as another attempt for r3.' },
    ] },
    result: 'The receiver has two orders for r3 after the fresh-key retry. Reconcile those confirmed effects separately from the pending r4 decision.',
    depth: { label: 'Choose recovery based on the actual failure', html: '<p>On a stale row version (ETag), reread and resolve the intended change. A capacity response may justify a bounded wait; a privilege denial needs access diagnosis. A synchronization checkpoint must not advance beyond durably processed work. Read the <a href="#lesson/M16.L03/repeat-conflict-background">technical recovery comparison</a> before treating these outcomes as retries of the same kind.</p>' },
    practice: [
      { questionId: 'M16.L03.Q01', ruleAnchor: 'join-attempts-to-the-same-intention' },
      { questionId: 'M16.L03.Q03', ruleAnchor: 'align-the-response-contract' },
    ],
    reviews: [
      { id: 'recall-m16-l03-invoice-credit', practiceId: 'M16.L03.Q01', correctOption: 'join-credit-intention', prompt: 'One invoice credit timed out. A retry used a different operation key. The receiver now shows two credits linked to the same approved adjustment. Which explanation is supported?', options: [
        { id: 'blame-two-adjustments', text: 'Two legitimate adjustments were approved.', reason: 'The ledger links both effects to one approved adjustment.' },
        { id: 'join-credit-intention', text: 'The retry changed how the receiver identified the same intended credit, allowing a duplicate.', reason: 'The intent is shared, while the receiver keys and committed credits differ.' },
        { id: 'blame-screen-refresh', text: 'The app only displayed one credit twice.', reason: 'Two receiver records establish two effects, not just duplicated UI.' },
      ] },
      { id: 'recall-m16-l03-manifest-field', practiceId: 'M16.L03.Q03', correctOption: 'align-manifest-contract', prompt: 'A manifest service still permits the caller but now sends packageCount instead of count. The connector parser fails. What should the integration owner change?', options: [
        { id: 'enlarge-manifest-role', text: 'Give the caller a higher role and keep the parser.', reason: 'The service already accepted the call; the returned shape is the evidence of failure.' },
        { id: 'cast-manifest-field', text: 'Cast the reply to the old type and fill count with zero.', reason: 'A type assertion cannot restore the field, and zero would invent business data.' },
        { id: 'align-manifest-contract', text: 'Compare the deployed and declared shapes, then align the mapping and verify success and error replies.', reason: 'The boundary must describe and consume the reply the service actually sends.' },
      ] },
    ],
  },
  {
    lessonId: 'M16.L04', title: 'Count confirmed orders, not button presses', topic: 'Capstone monitoring, access and release readiness',
    lead: 'Maya clicks twice and the ERP confirms one order. Use the right signals to find approved work that is actually overdue.',
    steps: [
      { id: 'trace-the-order-alert-snapshot', title: 'Count one order, then find the missing confirmation', label: 'See what the records prove', eyebrow: 'Worked example', html: '<p>Maya clicks Submit twice. Keep two browser observations but count one order from the receiving system’s confirmation. In the separate 10:15 UTC snapshot, look for an authorized approval more than ten minutes old with no order confirmation.</p>' },
      { id: 'capstone-signal-and-recovery-rule', title: 'Count overdue obligations and scope recovery access', label: 'Define an alert and its responder', eyebrow: 'Explanation', html: `<p id="calculate-overdue-confirmations" tabindex="-1"><strong>Start the clock at approval of the applicable revision.</strong> At 10:15, PR-2044 r1 has waited 14 minutes without confirmation, so it is overdue. Pending r4 never started this clock; the five-minute wait and the already confirmed order also do not qualify. Use fresh observations from the purchase service and ERP; this alert is a case rule, not a product default.</p>
<p id="separate-support-and-recovery-access" tabindex="-1"><strong>Seeing an incident and changing it require different rights.</strong> Give support enough protected diagnostic evidence to identify the affected intention. Give only authorized operators the receiving operations needed for recovery. Have the assigned responder reconcile order state before retrying.</p>` },
      { id: 'guided-practice', title: 'Select what is overdue and give support only the access it needs', label: 'Practice the alert and access rules', eyebrow: 'Guided practice', html: '<p>Compare the approved and pending revisions against the time window. Then distinguish permission to view the incident from permission to act.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Prepared alert snapshot at 10:15 UTC', title: 'Check the four records against the alert rule', items: [
      { label: 'PR-1042 r3', detail: 'Approved 10:00; ERP confirmed 10:02. No missing confirmation.' },
      { label: 'PR-2044 r1', detail: 'Approved 10:01; no confirmation. Fourteen minutes, so alert on this intention.' },
      { label: 'PR-1042 r4', detail: 'Pending manager approval. No authorized approval to start the clock.' },
      { label: 'PR-3055 r2', detail: 'Approved 10:10; no confirmation. Five minutes, below this window.' },
    ] },
    result: 'One confirmed order in the click example; one overdue obligation, PR-2044 r1, in the snapshot. Assign its runbook owner to reconcile it.',
    depth: { label: 'Read release evidence separately from telemetry', html: '<p>Telemetry records selected observations and can fail to arrive even when work succeeds. Check collection health, approved fields and freshness. In <a href="#lesson/M16.L04/release-verdict">the release verdict</a>, P1400’s successful import is no excuse for the resolved Test endpoint or unreviewed active override in Production.</p>' },
    practice: [
      { questionId: 'M16.Q11', ruleAnchor: 'calculate-overdue-confirmations' },
      { questionId: 'M16.L04.Q02', ruleAnchor: 'separate-support-and-recovery-access' },
    ],
    reviews: [
      { id: 'recall-m16-l04-dispatch-window', practiceId: 'M16.Q11', correctOption: 'alert-approved-dispatch', prompt: 'At 10:00, a dispatch is overdue only if approved more than ten minutes ago and still unconfirmed. D-1 was approved at 09:48 without confirmation; D-2 at 09:52 without confirmation; D-3 has been awaiting approval since 09:40. What should the alert include?', options: [
        { id: 'alert-every-open-dispatch', text: 'All three because none is confirmed.', reason: 'The rule also requires authorized approval and enough elapsed time.' },
        { id: 'alert-approved-dispatch', text: 'Only D-1: it was approved 12 minutes ago and has no confirmation.', reason: 'D-2 is eight minutes old and D-3 has not started its approval clock.' },
        { id: 'alert-oldest-entry', text: 'Only D-3 because it appeared earliest in the queue.', reason: 'Time waiting for approval is not time waiting for confirmed dispatch after approval.' },
      ] },
      { id: 'recall-m16-l04-payroll-support', practiceId: 'M16.L04.Q02', correctOption: 'scope-payroll-recovery', prompt: 'The payroll help desk needs remittance status and timing. Only a small finance team may reconcile and repeat an approved payment. How should they be given access?', options: [
        { id: 'share-finance-role', text: 'Give everyone the finance recovery role to simplify incident ownership.', reason: 'Reading status does not require authority to repeat payments.' },
        { id: 'hide-all-payment-evidence', text: 'Hide all status evidence from help desk staff and let them infer it from tickets.', reason: 'That prevents the permitted diagnostic work without establishing a safer way to do it.' },
        { id: 'scope-payroll-recovery', text: 'Grant scoped diagnostic reads to the help desk and separate, authorized recovery actions to finance.', reason: 'Each role gets the operations it needs, with access to sensitive data constrained.' },
      ] },
    ],
  },
  {
    lessonId: 'M16.L05', title: 'Turn the latest mistake into one study task', topic: 'Capstone review and exam preparation',
    lead: 'A perfect result with hints is useful history. A later mistake shows what to try again in a different case.',
    steps: [
      { id: 'turn-a-finished-result-into-review', title: 'Choose what to study from finished evidence', label: 'See how the study task was chosen', eyebrow: 'Worked example', html: '<p>A learner gets 4 of 4 with hints on named operations, then 2 of 4 in a finished check without hints. They assumed that naming a reservation makes it happen. Their next task is to explain how stock actually gets reserved, then contrast it with a message that only announces a reservation.</p>' },
      { id: 'capstone-transfer-review-rule', title: 'Find the misconception and test it in a new case', label: 'Turn evidence into a review plan', eyebrow: 'Explanation', html: `<p id="study-from-the-latest-finished-result" tabindex="-1"><strong>Use the newest finished result for that topic, not the highest score.</strong> In the separate Work IQ history from the worked example, H6 shows a precise mistake: seeing Dataverse in a schema does not make it a supported source for the specific <code>retrieve</code> tool. Keep assisted H4 in history and leave active A7 out of the current score. Try a new case using the supported business-context versus specific-tool distinction.</p>
<p id="implement-the-promised-command" tabindex="-1"><strong>Naming a reservation does not reserve stock.</strong> A command that promises to validate and reserve needs a real receiving implementation, permissions, inputs, state changes and a result. A notification can announce a fact the producer already established. If its subscriber later fails, that subscriber’s work is unresolved; it does not undo the original fact.</p>` },
      { id: 'guided-practice', title: 'Choose your next review task', label: 'Practice picking a useful revisit', eyebrow: 'Guided practice', html: '<p>Use the latest finished Work IQ result to choose a targeted revisit, then explain what a stock-reservation command must actually do.</p><p>Whether or not you answer here, open <a href="#progress">Progress &amp; review</a>, choose one missed concept from a finished attempt and predict the result in a new case. If you have no attempt yet, write down one boundary you want to explain from memory. No check is required to finish reading the course.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Separate prepared Work IQ history', title: 'Keep the history and choose one useful next case', items: [
      { label: 'H4 finished with help', detail: '3/3 with two hints. Keep it as evidence of assisted reasoning.' },
      { label: 'H6 finished without hints', detail: '1/3; this is the latest finished Work IQ result and exposes the retrieve-source mistake.' },
      { label: 'A7 is still active', detail: 'Its draft answers do not replace H6.' },
      { label: 'Try a changed case', detail: 'Choose a supported path for a particular Dataverse question instead of inferring tool support from a schema name.' },
    ] },
    result: 'The learner has a next step for each misconception: contrast command and event, and check the exact Work IQ tool and source before generalizing.',
    depth: { label: 'Open the sources and make a bounded readiness judgment', html: '<p>Use the <a href="#lesson/M16.L05/readiness-and-sources">capstone study-source checklist</a> and the <a href="https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ab-400">official AB-400 study guide</a>. For each topic keep one decision you can explain, one new case and one gap. Prepared reasoning and course completion do not guarantee exam or production readiness.</p>' },
    practice: [
      { questionId: 'M16.L05.Q01', ruleAnchor: 'study-from-the-latest-finished-result' },
      { questionId: 'M16.L05.Q03', ruleAnchor: 'implement-the-promised-command' },
    ],
    reviews: [
      { id: 'recall-m16-l05-connector-study', practiceId: 'M16.L05.Q01', correctOption: 'practice-exact-gateway-case', prompt: 'On connector hosting, Ari got 5/5 with hints Monday. A finished 2/5 on Tuesday shows Ari assumes that support for a gateway means the gateway supports connector custom code. Wednesday’s attempt is still open. What should Ari review?', options: [
        { id: 'use-best-connector-score', text: 'Use Monday as the current result and skip hosting because 5/5 is higher.', reason: 'The older assisted result does not address the specific newer mistake.' },
        { id: 'practice-exact-gateway-case', text: 'Use Tuesday’s finished result and test the exact gateway and code support in a new case; keep Monday in history.', reason: 'The current evidence points to a host-specific distinction, and Wednesday is unfinished.' },
        { id: 'count-wednesday-draft', text: 'Replace Tuesday with the open attempt as soon as a draft answer looks correct.', reason: 'Draft answers are not a finished result for the topic.' },
      ] },
      { id: 'recall-m16-l05-dock-window', practiceId: 'M16.L05.Q03', correctOption: 'implement-dock-booking', prompt: 'A new operation promises to validate and reserve a free loading slot before it returns Booked. The team already has DockSlotBooked, a notification sent after someone else reserves one. What still needs to exist?', options: [
        { id: 'rename-notification', text: 'Rename the existing notification BookDockSlot and keep its implementation unchanged.', reason: 'The name cannot perform the promised state change.' },
        { id: 'use-analytics-subscriber', text: 'Rely on the analytics subscriber to infer a reservation once it sees the event.', reason: 'Receiving or counting an announcement does not create an authorized slot reservation.' },
        { id: 'implement-dock-booking', text: 'Implement the governed booking operation with validation, permission, the state change and a defined result.', reason: 'The command owns the reservation. A later event can report the resulting fact.' },
      ] },
    ],
  },
] satisfies readonly GuidedLessonSpec[];
