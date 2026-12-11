import type { GuidedLessonSpec } from './guided-types';

export const guidedM12 = [
  {
    lessonId: 'M12.L01', title: 'Send the approval notice without promising an order', topic: 'Dataverse event publishing',
    lead: 'PR-1042 is Approved and EVT-305 was sent. Trace the two records to see what the delivery job can prove.',
    context: 'The event carries execution context to a receiver. It is not a full saved purchase or an order receipt.',
    steps: [
      { id: 'follow-approval-publication', title: 'Follow the approved purchase across four boundaries', label: 'Trace the approval notice', eyebrow: 'Worked example', html: '<p>Dataverse saves PR-1042 as Approved. The background delivery job shows that EVT-305 reached the integration receiver. The ordering system has not confirmed an order. Those observations belong in different status fields.</p>' },
      { id: 'approval-publication-rule', title: 'Confirm the change and connect it to a receiver', label: 'Plan when and where to publish', eyebrow: 'Explanation', html: `<p id="publication-approval-change" tabindex="-1"><strong>Another save of Approved is not another approval.</strong> A filter on the approval column checks whether it was supplied. To announce a new approval, compare the authoritative previous and resulting values or use an explicit operation that establishes the transition.</p>
<p id="publication-step-wiring" tabindex="-1"><strong>A destination does not decide when to send.</strong> The service endpoint defines the receiver contract. A registered step or explicit publisher still needs to tie the actual message, table, stage and intended purchase operation to that endpoint.</p>` },
      { id: 'guided-practice', title: 'Keep repeated saves from creating new notices', label: 'Practice wiring a publication', eyebrow: 'Guided practice', html: '<p>Test a save that resends Approved, then trace an endpoint that has been registered but has no publisher attached to the intended operation.</p>' },
    ],
    worked: { kind: 'sequence', label: 'PR-1042 / EVT-305', title: 'Check the evidence at each boundary', items: [
      { label: 'Purchase commit', detail: 'Read PR-1042 as Approved after the write.' },
      { label: 'Publication job', detail: 'The configured publisher delivers EVT-305 to its receiver.' },
      { label: 'Receiver retention', detail: 'Check the receiver’s own record to see whether it retained the work.' },
      { label: 'ERP confirmation', detail: 'No confirmed order yet; keep the order outcome open.' },
    ] },
    result: 'The approval is saved and the notice is sent. The delivery receipt is not evidence of an ERP order.',
    depth: { label: 'Read the explicit notification call', html: '<p>An Azure-aware plug-in can call the notification service with an EntityReference to the registered <code>serviceendpoint</code> and the current execution context. Verify the endpoint contract and keep other side effects safe if publication is retried.</p>' },
    practice: [
      { questionId: 'M12.L01.Q02', ruleAnchor: 'publication-approval-change' },
      { questionId: 'M12.Q02', ruleAnchor: 'publication-step-wiring' },
    ],
    reviews: [
      { id: 'recall-m12-l01-return', practiceId: 'M12.L01.Q02', correctOption: 'require-return-transition', prompt: 'A return already marked Received is edited to fix its notes. The client includes Received again and starts the notification step. How should it avoid a second ReturnReceived event?', options: [
        { id: 'emit-on-inclusion', text: 'Publish whenever the status column is included and equals Received.', reason: 'The repeat payload meets that test even though there was no new receipt.' },
        { id: 'require-return-transition', text: 'Compare the saved and resulting status and publish only for the intended entry into Received.', reason: 'The event describes a transition; a filter only decides whether to inspect the write.' },
        { id: 'dedup-by-date', text: 'Allow one notice per day so a same-day edit won’t send it again.', reason: 'A note edited tomorrow could still emit a false receipt, and the rule would not identify a real transition.' },
      ] },
      { id: 'recall-m12-l01-route', practiceId: 'M12.Q02', correctOption: 'wire-dispatch', prompt: 'A dispatch receiver is registered in Dataverse, but no message is sent when a shipment is released. No step or publisher handles the release. What is the missing connection?', options: [
        { id: 'rename-endpoint', text: 'Rename the endpoint to match the shipment table.', reason: 'An endpoint name does not associate an operation with the endpoint.' },
        { id: 'restart-receiver', text: 'Restart the receiver so it can discover the release events.', reason: 'The source never published those events, so receiver availability is not the missing link.' },
        { id: 'wire-dispatch', text: 'Set up the matching release publisher or step and point it to the registered endpoint.', reason: 'The sender must select which operation and context to send; the endpoint only defines where and under what contract.' },
      ] },
    ],
  },
  {
    lessonId: 'M12.L02', title: 'Let audit move while ordering is offline', topic: 'Integration receiver contracts',
    lead: 'Both teams need the PR-1042 notice. Give each team a copy and its own progress instead of letting the faster worker take the only message.',
    context: 'Retention keeps the notice available. It does not prove that the consumer applied the business work.',
    steps: [
      { id: 'fan-out-the-notice', title: 'Deliver the same notice to two independent teams', label: 'Follow the two delivery paths', eyebrow: 'Worked example', html: '<p>Dataverse sends the PR-1042 notice. Audit is online and ERP is down. Use a delivery contract that retains separate work for each; audit should not have to wait and the ordering team should not lose its copy.</p>' },
      { id: 'receiver-progress-rule', title: 'Give each team its own copy and handle repeated delivery', label: 'Choose the receiving contract', eyebrow: 'Explanation', html: `<p id="receiver-independent-copies" tabindex="-1"><strong>Divide copies, not just workers.</strong> Two competing workers on one queue share a work list; they do not each get every item. A Service Bus topic with independent subscriptions lets audit settle its own copy while the ordering copy stays retained.</p>
<p id="receiver-settlement-replay" tabindex="-1"><strong>Saving the result and acknowledging delivery are not one act.</strong> A peek-lock worker can create an order and crash before completing the message. The next delivery must check the same operation’s outcome or use durable deduplication before repeating the effect.</p>` },
      { id: 'guided-practice', title: 'Choose the topology and handle a crash', label: 'Practice receiver decisions', eyebrow: 'Guided practice', html: '<p>Pick independent receiving paths for audit and ERP. Then handle a crash that happens after the ERP write but before message completion.</p>' },
    ],
    worked: { kind: 'sequence', label: 'PR-1042 topic delivery', title: 'One notice, independent progress', items: [
      { label: 'Publish', detail: 'Send EVT-305 to a topic once for both receiving paths.' },
      { label: 'Audit subscription', detail: 'Audit records its copy and completes its own delivery.' },
      { label: 'ERP subscription', detail: 'ERP is offline. Its copy remains available under the configured retention contract.' },
      { label: 'Order confirmation', detail: 'Not yet confirmed. Check ERP separately, even once it receives the message.' },
    ] },
    result: 'Audit advances while the ERP copy waits. Neither audit’s progress nor a successful publish confirms an order.',
    depth: { label: 'Compare HTTP delivery and stream progress', html: '<p>A webhook receives an HTTP POST and must enforce its authentication and request contract. Event Hubs is a retained partitioned stream: consumers track partition positions, not settlement of independent work messages. Pick retention and recovery by the actual receiver contract.</p>' },
    practice: [
      { questionId: 'M12.Q04', ruleAnchor: 'receiver-independent-copies' },
      { questionId: 'M12.L02.Q02', ruleAnchor: 'receiver-settlement-replay' },
    ],
    reviews: [
      { id: 'recall-m12-l02-recall-notice', practiceId: 'M12.Q04', correctOption: 'retain-both-copies', prompt: 'A safety notice must reach both field operations and compliance. Field operations may be offline for hours. Which design preserves both teams’ work?', options: [
        { id: 'one-competing-queue', text: 'Use one queue with both teams as competing consumers.', reason: 'Once one team completes the notice, that queue does not keep a second copy for the other team.' },
        { id: 'one-direct-call', text: 'Send one request to field operations and assume it will forward the notice even when offline.', reason: 'That design does not establish an independent retained path for compliance.' },
        { id: 'retain-both-copies', text: 'Deliver through a topic with a retained subscription for each team.', reason: 'Each team can read and settle its own copy without waiting for the other.' },
      ] },
      { id: 'recall-m12-l02-refund', practiceId: 'M12.L02.Q02', correctOption: 'match-refund-result', prompt: 'A refund worker loses its message lock after the payment service accepts the refund. The message is delivered again. What should the new worker do before requesting another refund?', options: [
        { id: 'match-refund-result', text: 'Check the durable refund outcome for the same operation, or replay only under the provider’s deduplication contract.', reason: 'The lost lock allows redelivery even though the remote effect may already be durable.' },
        { id: 'fresh-refund', text: 'Send a fresh refund request because the first delivery did not complete.', reason: 'Message completion is not a refund receipt. A fresh identity can issue a second refund.' },
        { id: 'treat-delivery-as-receipt', text: 'Close the payment record because a broker delivery proves the account was credited.', reason: 'The broker tracks a message, not the customer’s payment outcome.' },
      ] },
    ],
  },
  {
    lessonId: 'M12.L03', title: 'Apply the removal before moving the checkpoint', topic: 'Dataverse change tracking',
    lead: 'The first page renamed SUP-208, but the second page’s removal did not save. Which boundary can the worker hand back to the next run?',
    context: 'DELTA-A and DELTA-B are labels for service-provided links. The checkpoint in this copy means applied, not merely fetched.',
    steps: [
      { id: 'finish-the-change-pages', title: 'Restart a Supplier sync with a removal still pending', label: 'Follow the interrupted sync', eyebrow: 'Worked example', html: '<p>The reporting copy starts at DELTA-A. Page one changes SUP-208’s name. Page two supplies a removal for S-GUID-207 and the next delta link. The worker reads both but stops before saving the removal. The old supplier is still present in the copy.</p>' },
      { id: 'sync-safe-boundary-rule', title: 'Record only progress you can recover', label: 'Check the safe resume point', eyebrow: 'Explanation', html: `<p id="sync-apply-before-checkpoint" tabindex="-1"><strong>Having the next link is not having applied the run.</strong> Keep the last safe committed checkpoint, or use the recorded safe continuation policy. Reapply unfinished work safely and commit the next delta link only after meeting the promised durable boundary.</p>
<p id="sync-removal-evidence" tabindex="-1"><strong>Missing from one page is not deleted.</strong> An explicit deletion marker identifies a removed source row; then apply the destination policy. A normal page that does not show that row is not evidence to remove it.</p>` },
      { id: 'guided-practice', title: 'Recover without skipping changes or inventing deletions', label: 'Practice tracking progress', eyebrow: 'Guided practice', html: '<p>Pick the restart boundary after the interruption. Then distinguish a returned deletion marker from a row that simply did not appear on a page.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Supplier mirror', title: 'Keep DELTA-A while work remains', items: [
      { label: 'DELTA-A', detail: 'Last durably applied progress for this Supplier scope.' },
      { label: 'Page one applied', detail: 'SUP-208 now has its new name; follow the continuation returned by the service.' },
      { label: 'Page two read, not applied', detail: 'S-GUID-207 is still visible in the copy. DELTA-B must not replace DELTA-A yet.' },
      { label: 'Restart and finish', detail: 'Reapply safely from the committed boundary, remove S-GUID-207, then save the next delta link.' },
    ] },
    result: 'After recovery the copy shows the new name and no longer shows S-GUID-207. The stored delta link now describes work actually applied.',
    depth: { label: 'Distinguish continuation, staging and completion', html: '<p>Follow service links as returned. A fetch marker can represent durable staging only if staged changes remain recoverable and application has separate, reliable progress. If history has expired, reinitialize the complete scope and reconcile removals rather than manufacture a newer token.</p>' },
    practice: [
      { questionId: 'M12.Q07', ruleAnchor: 'sync-apply-before-checkpoint' },
      { questionId: 'M12.Q08', ruleAnchor: 'sync-removal-evidence' },
    ],
    reviews: [
      { id: 'recall-m12-l03-library-index', practiceId: 'M12.Q07', correctOption: 'resume-index', prompt: 'A library search mirror applies a title correction, then restarts before it applies the page containing withdrawn books. The next marker was received but not committed. How should it resume?', options: [
        { id: 'start-at-fetched-marker', text: 'Use the received next marker because it covers both pages.', reason: 'The next marker would skip the withdrawals the destination never applied.' },
        { id: 'resume-index', text: 'Use the last safe checkpoint or an explicitly recorded safe continuation and replay unfinished work safely.', reason: 'The stored progress is evidence of completion. Reapplying already-saved updates must not cause damage.' },
        { id: 'reset-index', text: 'Delete the mirror before checking whether the changes are still available.', reason: 'That destroys valid data unnecessarily; the documented safe restart is still available.' },
      ] },
      { id: 'recall-m12-l03-vehicle', practiceId: 'M12.Q08', correctOption: 'interpret-retirement', prompt: 'A fleet replica does not see Van 4 on page one but later receives a deletion marker for that vehicle ID. The replica policy keeps retired vehicles inactive for history. What should it do?', options: [
        { id: 'hard-delete-after-page-one', text: 'Remove Van 4 on page one, since the page is an authoritative list.', reason: 'A page can omit valid rows that appear on other pages. Absence there is not a removal notice.' },
        { id: 'ignore-delete', text: 'Keep Van 4 active because the deletion marker does not contain the full vehicle row.', reason: 'Deletion markers identify the source row without needing all of its previous fields.' },
        { id: 'interpret-retirement', text: 'Use the explicit marker to find Van 4 and mark its retained record inactive.', reason: 'The marker supplies deletion evidence; inactive retention follows the destination’s policy.' },
      ] },
    ],
  },
  {
    lessonId: 'M12.L04', title: 'Find the supplier by number before deciding to create it', topic: 'Dataverse alternate keys and upsert',
    lead: 'ERP knows SUP-208, not the row GUID. Address the existing row without sending the new name as its identity.',
    context: 'This example uses a standard Dataverse Supplier table with an active key on the agreed unique external number.',
    steps: [
      { id: 'match-the-supplier-number', title: 'Match SUP-208, create SUP-209, then repeat one write', label: 'Follow the supplier number', eyebrow: 'Worked example', html: '<p>ERP sends SUP-208 and the name Fictional North Supplies. Match on supplier number, then write the name. SUP-209 has no match, so a request for that number creates a row. Repeating SUP-208 still reaches the original row but may trigger another notification.</p>' },
      { id: 'supplier-key-and-effect-rule', title: 'Separate the row you address from the effects you repeat', label: 'Distinguish key, data and effect', eyebrow: 'Explanation', html: `<p id="upsert-identity-values" tabindex="-1"><strong>Use one value to find the row and another to edit it.</strong> Put <code>prm_externalnumber</code> in <code>KeyAttributes</code>, matching the active alternate key. Put <code>prm_name</code> in the ordinary attributes as a value to write.</p>
<p id="upsert-repeat-effects" tabindex="-1"><strong>One supplier row can still produce two notifications.</strong> A repeated upsert resolves the same row under the valid key. It does not deduplicate external effects. Give those effects a stable operation identity and a replay policy, such as a durable event ledger.</p>` },
      { id: 'guided-practice', title: 'Build the upsert without promising duplicate-free effects', label: 'Practice addressing and replaying', eyebrow: 'Guided practice', html: '<p>Identify where the supplier number and name go, then decide what still needs protection when ERP repeats the request.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Standard Supplier table', title: 'Find the row, then apply the values', items: [
      { label: 'SUP-208 exists', detail: 'Address S-GUID-208 by its active supplier-number key. Set Fictional North Supplies; RecordCreated is false.' },
      { label: 'SUP-209 is new', detail: 'The number has no match. A new row is created and RecordCreated is true.' },
      { label: 'SUP-208 repeats', detail: 'The same row is selected. Check separately whether a notification repeats.' },
    ] },
    result: 'There is one row for each supplier number. The upsert result identifies its branch and row; it does not prove a notification ran only once.',
    depth: { label: 'Verify key activation and the table contract', html: '<p>Check the alternate key is Active after import. Resolve missing identities or duplicates under the agreed source contract; numbers reused across companies need the appropriate uniqueness scope. Elastic tables have a different upsert dispatch contract; do not extrapolate this standard-table result.</p>' },
    practice: [
      { questionId: 'M12.L04.Q02', ruleAnchor: 'upsert-identity-values' },
      { questionId: 'M12.Q12', ruleAnchor: 'upsert-repeat-effects' },
    ],
    reviews: [
      { id: 'recall-m12-l04-catalog-key', practiceId: 'M12.L04.Q02', correctOption: 'use-sku-for-match', prompt: 'A product import knows an item’s unique SKU but not its Dataverse GUID. There is an active alternate key on SKU. It needs to correct the product title. How should it build the target?', options: [
        { id: 'match-title', text: 'Use the new title as the key and put SKU in the ordinary fields.', reason: 'The active key matches SKU, and the new title is not the identity of the existing row.' },
        { id: 'use-sku-for-match', text: 'Supply SKU in the key collection and title in the normal attributes.', reason: 'That matches the declared identity while keeping the requested edit separate.' },
        { id: 'generate-product-id', text: 'Generate a new row GUID for the title correction.', reason: 'A generated ID does not find the intended row and can cause a duplicate or a conflict.' },
      ] },
      { id: 'recall-m12-l04-renewal-letter', practiceId: 'M12.Q12', correctOption: 'track-letter-effect', prompt: 'A renewal feed upserts the same membership row twice by its active key. Each update can mail a letter. How can the system avoid mailing twice for the same renewal while allowing next year’s letter?', options: [
        { id: 'disable-after-first-letter', text: 'Mark the member as never needing any more renewal letters after the first send.', reason: 'Member identity spans multiple distinct renewals; permanent suppression loses legitimate letters.' },
        { id: 'trust-one-member', text: 'Rely on the alternate key because there is only one membership row.', reason: 'Both updates can still trigger the mail operation against the same row.' },
        { id: 'track-letter-effect', text: 'Track the logical renewal and the letter’s durable outcome independently of member identity.', reason: 'The same renewal can reuse its prior outcome, while a different renewal gets its own identity.' },
      ] },
    ],
  },
  {
    lessonId: 'M12.L05', title: 'Sync the supplier name without undoing the buyer’s edit', topic: 'Synchronization conflicts and recovery',
    lead: 'A single ERP payload contains a new legal name and an old purchase reason. Apply just the portion ERP owns.',
    context: 'Field ownership says who may change a value. Delivery order alone does not confer that right.',
    steps: [
      { id: 'apply-the-owned-fields', title: 'Separate ERP’s legal name from the buyer’s purchase reason', label: 'Compare the two owned fields', eyebrow: 'Worked example', html: '<p>ERP sends a newer name for SUP-208 and includes an old reason for PR-1042. The buyer already changed the reason to replace a failed pump. Map the new supplier name without writing the old reason back to the purchase.</p>' },
      { id: 'sync-ownership-conflict-rule', title: 'Limit the write and rethink it if the row changed', label: 'Review ownership and conflicts', eyebrow: 'Explanation', html: `<p id="sync-owned-field-map" tabindex="-1"><strong>Write what the source owns, not every value it sent.</strong> Map the legal name owned by ERP; leave the buyer’s justification to its own rule. A later delivery can contain older data and need not update every table it mentions.</p>
<p id="sync-conflict-reread" tabindex="-1"><strong>If the version check fails, your starting point changed.</strong> Reread the current row before any new conditional write. Apply the agreed ownership and version policy; an exact ETag or row-version condition detected a conflict, but did not choose the winning change.</p>` },
      { id: 'guided-practice', title: 'Map a mixed payload and handle a changed row', label: 'Practice conflict decisions', eyebrow: 'Guided practice', html: '<p>Choose what to write from the delayed payload. Then decide what is safe after another writer changes the row you read.</p>' },
    ],
    worked: { kind: 'comparison', label: 'Dataverse records', reference: 'SUP-208 / PR-1042', title: 'After applying only the ERP-owned field', rows: [
      { label: 'Supplier legal name', before: 'North Supply Co.', after: 'North Supplies Ltd.' },
      { label: 'Buyer’s purchase reason', before: 'Replace failed pump', after: 'Replace failed pump' },
    ] },
    result: 'The new legal name is visible on SUP-208. The buyer’s latest reason remains on PR-1042 despite the stale reason in the incoming payload.',
    depth: { label: 'Do not trade one marker for another', html: '<p>The event ID identifies repeated delivery; the agreed ERP source version orders owned-field state; an opaque Dataverse ETag detects concurrent edits through conditional equality; a checkpoint records consumer progress. Saving a Supplier checkpoint still does not confirm an unrelated ERP order.</p>' },
    practice: [
      { questionId: 'M12.L05.Q01', ruleAnchor: 'sync-owned-field-map' },
      { questionId: 'M12.Q14', ruleAnchor: 'sync-conflict-reread' },
    ],
    reviews: [
      { id: 'recall-m12-l05-inventory-owner', practiceId: 'M12.L05.Q01', correctOption: 'map-owned-count', prompt: 'A depot feed owns on-hand quantity. It sends a new count plus last week’s local shelving note, which staff have since changed. What should the mapper do?', options: [
        { id: 'map-owned-count', text: 'Update the count only, preserving the depot staff’s current note.', reason: 'The feed owns the quantity, not the local shelving instructions.' },
        { id: 'latest-arrival-wins', text: 'Apply both fields because the feed arrived after the staff edit.', reason: 'Later arrival does not make the note newer or give the feed ownership of it.' },
        { id: 'reject-whole-feed', text: 'Reject the count until staff agree to restore their older note.', reason: 'The owned count can be mapped without negotiating an unrelated change.' },
      ] },
      { id: 'recall-m12-l05-pricing-conflict', practiceId: 'M12.Q14', correctOption: 'reevaluate-current-price', prompt: 'A price-feed update uses an exact ETag and fails: another worker may already have applied a later approved price. What should the feed worker do?', options: [
        { id: 'remove-price-condition', text: 'Retry with the wildcard so the request updates any existing row.', reason: 'Existence does not establish that the original price is still the right value to apply.' },
        { id: 'reevaluate-current-price', text: 'Reread current price and source version, apply the ownership and ordering policy, then condition any necessary write on the new row version.', reason: 'The mismatch invalidates the earlier view, and the policy determines whether the original update should still proceed.' },
        { id: 'retry-old-tag', text: 'Back off and keep sending the same ETag until the service accepts it.', reason: 'A version conflict is not transient throttling. Waiting does not make stale data current.' },
      ] },
    ],
  },
] satisfies readonly GuidedLessonSpec[];
