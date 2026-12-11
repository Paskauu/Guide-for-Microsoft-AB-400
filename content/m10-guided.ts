import type { GuidedLessonSpec } from './guided-types';

export const guidedM10 = [
  {
    lessonId: 'M10.L01', title: 'Make Submit promise only what it delivers', topic: 'Dataverse custom APIs',
    lead: 'The buyer knows the label PR-1042. The server needs the row ID, and the buyer needs a result that means something.',
    context: 'Submission sends a purchase for consideration. It does not authorize buying anything.',
    steps: [
      { id: 'follow-the-submit-button', title: 'Follow one click from request to result', label: 'Follow the Submit click', eyebrow: 'Worked example', html: '<p>The buyer opens PR-1042 and clicks Submit. Send the row’s ID, not the text on the screen. On success the app can show Submitted and the returned submission ID; on a supplier rejection it must not show either as a successful result.</p>' },
      { id: 'submit-signature-rule', title: 'Match the request and earn the response', label: 'Read the two sides of the contract', eyebrow: 'Explanation', html: `<p id="submit-request-id" tabindex="-1"><strong>Send the identifier the operation asks for.</strong> The unbound custom action declares <code>RequestId</code> as a GUID. A friendly reference like PR-1042 is not that ID, and a field named <code>PurchaseReference</code> is not the declared key.</p>
<p id="submit-success-outputs" tabindex="-1"><strong>Do the work before reporting success.</strong> Validate the named input, run the submission, then fill <code>OutputParameters</code> with <code>State</code> (string) and <code>SubmissionId</code> (GUID). A controlled exception reports failure; assigning output keys alone does not make a submission happen.</p>` },
      { id: 'guided-practice', title: 'Match the Submit request and response', label: 'Practice the Submit contract', eyebrow: 'Guided practice', html: '<p>Correct a caller’s input, then put validation, work and response in the right order.</p>' },
    ],
    worked: { kind: 'sequence', label: 'PR-1042 submission', title: 'Request → handler → result', items: [
      { label: 'Caller', detail: 'Read the row GUID from the selected purchase and send it as RequestId.' },
      { label: 'Associated handler', detail: 'Validate the input and enforce the supplier rule as part of submission.' },
      { label: 'Result', detail: 'Return State and SubmissionId after success; return a fault if the rule rejects it.' },
    ] },
    result: 'The app shows a submission ID only on success. A supplier rejection leaves the buyer with an error, not a success message.',
    depth: { label: 'Check the custom API metadata', html: '<p><code>PluginTypeId</code> connects the custom API to its main plug-in implementation. Verify binding, parameter names and types, and privileges independently. Hiding metadata with <code>IsPrivate</code> does not grant or enforce data privileges.</p>' },
    practice: [
      { questionId: 'M10.L01.Q01', ruleAnchor: 'submit-request-id' },
      { questionId: 'M10.L01.Q02', ruleAnchor: 'submit-success-outputs' },
    ],
    reviews: [
      { id: 'recall-m10-l01-work-order', practiceId: 'M10.L01.Q01', correctOption: 'send-work-id', prompt: 'A dispatch action declares WorkOrderId as a GUID. The screen displays WO-31 and already has the selected row ID. What should the app send?', options: [
        { id: 'send-label', text: 'Send WO-31 as WorkOrderId; that is how dispatch identifies it.', reason: 'The display label is for people; it does not satisfy the GUID parameter.' },
        { id: 'send-work-id', text: 'Send the selected row’s GUID under WorkOrderId.', reason: 'That matches both the declared key and its type without guessing a row identity.' },
        { id: 'send-target', text: 'Send the selected row as Target because this action changes it.', reason: 'A state-changing action still uses its declared input; an Entity Target is not implied.' },
      ] },
      { id: 'recall-m10-l01-release', practiceId: 'M10.L01.Q02', correctOption: 'release-before-output', prompt: 'A warehouse action promises a ReleaseId. It can reject stock on hold. When should its handler set that output?', options: [
        { id: 'allocate-first', text: 'Set ReleaseId when an ID is allocated, then check the hold.', reason: 'Allocating an identifier does not complete a release. The hold can still reject it.' },
        { id: 'empty-success', text: 'Return an empty ReleaseId as normal success when the stock is on hold.', reason: 'The declared output describes a successful release; rejection should be reported through the failure contract.' },
        { id: 'release-before-output', text: 'Validate the request, complete the release, then return its ReleaseId.', reason: 'The output describes the governed operation’s result, not the attempt to start it.' },
      ] },
    ],
  },
  {
    lessonId: 'M10.L02', title: 'Announce a submission only after it happened', topic: 'Business events and subscribers',
    lead: 'The same purchase can be submitted, acknowledged by email and still have no confirmed order. Keep those facts apart.',
    context: 'The purchasing app starts the request. The submission service knows what it completed; the email and ordering systems know their own results.',
    steps: [
      { id: 'trace-the-announcement', title: 'Follow PR-1042 from click to two subscribers', label: 'Follow the announcement', eyebrow: 'Worked example', html: '<p>A click asks the service to submit PR-1042. If the supplier check rejects it, there is nothing to announce. In the successful branch, the purchase reaches Submitted. The email then succeeds, but the ordering system fails to confirm an order.</p>' },
      { id: 'business-fact-rule', title: 'Name the fact first, then track its consequences', label: 'Separate request, fact and follow-up', eyebrow: 'Explanation', html: `<p id="event-known-fact" tabindex="-1"><strong>“Please do it” is different from “it happened.”</strong> The Submit command can be refused. Publish <code>OnRequestSubmitted</code> only when the producer can truthfully say submission succeeded, using a design that respects its completion boundary.</p>
<p id="event-subscriber-result" tabindex="-1"><strong>Check each follow-up separately.</strong> Asynchronous subscribers own their results. An email sent after submission does not establish an ERP order, and an ERP failure does not undo those two known successes. Recover the failed work under the same logical operation identity.</p>` },
      { id: 'guided-practice', title: 'Decide what to publish and what to report', label: 'Practice separating event outcomes', eyebrow: 'Guided practice', html: '<p>Review an event sent at click time, then write the incident conclusion for one successful and one failed subscriber.</p>' },
    ],
    worked: { kind: 'sequence', label: 'PR-1042 activity', title: 'One fact, two follow-ups', items: [
      { label: 'Start', detail: 'The button sends a request; no completed-submission event yet.' },
      { label: 'Submission confirmed', detail: 'Publish OnRequestSubmitted with the submission identity.' },
      { label: 'Communication', detail: 'Acknowledgment email sent.' },
      { label: 'Ordering system', detail: 'Processing fails; no order confirmed.' },
    ] },
    result: 'Report Submitted and email sent. Keep the ERP order unconfirmed and investigate that subscriber’s failure.',
    depth: { label: 'Find the event in the trigger picker', html: '<p>A notification-only custom API need not have a main-operation plug-in. For an event invoked by a plug-in, use its supported public contract. To find an unbound event in the Dataverse trigger, check the unbound selection, catalog/category and metadata read access.</p>' },
    practice: [
      { questionId: 'M10.L02.Q01', ruleAnchor: 'event-known-fact' },
      { questionId: 'M10.Q06', ruleAnchor: 'event-subscriber-result' },
    ],
    reviews: [
      { id: 'recall-m10-l02-enrollment', practiceId: 'M10.L02.Q01', correctOption: 'publish-after-enrollment', prompt: 'A class portal starts emailing access details when a learner asks to enroll. The seat check can still refuse enrollment. When can the producer announce EnrollmentConfirmed?', options: [
        { id: 'publish-after-enrollment', text: 'When enrollment has succeeded under the service’s completion contract.', reason: 'An access subscriber may act immediately, so the producer must establish the fact before announcing it.' },
        { id: 'publish-after-click', text: 'After logging the click, noting that a seat check is pending in the app.', reason: 'A note in the app does not change what EnrollmentConfirmed promises to its subscribers.' },
        { id: 'publish-after-format-check', text: 'Once the request’s name and email pass input validation.', reason: 'Valid inputs do not establish an available seat or a completed enrollment.' },
      ] },
      { id: 'recall-m10-l02-parcel', practiceId: 'M10.Q06', correctOption: 'recover-carrier', prompt: 'A parcel shipment is booked and the customer email is sent. The separate carrier pickup subscriber fails. What should the incident report and recovery target be?', options: [
        { id: 'rewind-booking', text: 'Report booking failed and repeat the booking with a new identity.', reason: 'That discards a known booking and can create duplicate work.' },
        { id: 'recover-carrier', text: 'Keep booking and email as successes; investigate pickup with the existing shipment identity.', reason: 'Pickup has its own outcome and recovery path; neither success proves it completed.' },
        { id: 'close-from-email', text: 'Close the incident because the customer saw the confirmation email.', reason: 'Email success does not resolve the outstanding pickup obligation.' },
      ] },
    ],
  },
  {
    lessonId: 'M10.L03', title: 'Rename a supplier without unblocking it', topic: 'Dataverse client contracts',
    lead: 'SUP-208’s directory entry is stale. Send just the name correction and interpret the response from the client you actually used.',
    context: 'HTTP, .NET and Python are alternative ways to make a request. You do not run all three to prove the edit.',
    steps: [
      { id: 'rename-only', title: 'Correct SUP-208 without restoring Active', label: 'Compare the supplier row', eyebrow: 'Worked example', html: '<p>The directory says SUP-208 is Active, but another buyer has since blocked it. The name should be North Supplies Ltd. Send the name and the row identity without copying the old status into the write.</p>' },
      { id: 'client-write-rule', title: 'Send the intended edit and read the expected response', label: 'Read the client contract', eyebrow: 'Explanation', html: `<p id="client-narrow-write" tabindex="-1"><strong>Write only the fields you mean to change.</strong> Send <code>ab_name</code> instead of the old whole row. A broader payload can overwrite a newer classification or start logic for attributes you did not mean to include. Access checks and any required version condition still apply.</p>
<p id="client-update-result" tabindex="-1"><strong>Do not require a returned row unless the client promises one.</strong> The documented Python <code>records.update</code> can finish without an exception and return <code>None</code>. That return value is not itself a failure. If you need the current row, use a separate supported read.</p>` },
      { id: 'guided-practice', title: 'Choose the payload and interpret a response', label: 'Practice a narrow update', eyebrow: 'Guided practice', html: '<p>Decide which fields to send. Then handle the Python method’s response without mistaking an absent returned row for a failure.</p>' },
    ],
    worked: { kind: 'comparison', label: 'Dataverse supplier', reference: 'SUP-208', title: 'Saved row after a name-only write', rows: [
      { label: 'Name', before: 'North Supply (old spelling)', after: 'North Supplies Ltd.' },
      { label: 'Classification', before: 'Blocked', after: 'Blocked' },
    ] },
    result: 'A read after the successful edit shows the corrected name and the newer Blocked classification still in place.',
    depth: { label: 'Compare three client surfaces', html: '<p>HTTP uses method, headers and a JSON payload; .NET can use a typed SDK request and an Entity with selected attributes; Python uses the records facade and that method’s result shape. All still depend on the intended environment, row identity, schema and authorization.</p>' },
    practice: [
      { questionId: 'M10.L03.Q02', ruleAnchor: 'client-narrow-write' },
      { questionId: 'M10.L03.Q01', ruleAnchor: 'client-update-result' },
    ],
    reviews: [
      { id: 'recall-m10-l03-contact', practiceId: 'M10.L03.Q02', correctOption: 'send-phone', prompt: 'Support needs to correct a contact phone number. Its cached row still says Marketing allowed, but the customer opted out this morning. What should the edit send?', options: [
        { id: 'send-cache', text: 'Send the cached contact and replace only its phone property before writing.', reason: 'The cached marketing choice could overwrite the newer opt-out even though the operator only intended a phone edit.' },
        { id: 'send-phone', text: 'Address the contact row and send only the new phone number.', reason: 'The write states the intended change without touching the saved marketing choice.' },
        { id: 'send-empty-choice', text: 'Send the phone and an empty marketing choice to signal no change.', reason: 'An explicit empty value can be a change instruction. Omit the unrelated field.' },
      ] },
      { id: 'recall-m10-l03-address', practiceId: 'M10.L03.Q01', correctOption: 'read-for-display', prompt: 'A Python tool updates a delivery address; records.update returns None without raising. The screen must show the current formatted address. What next?', options: [
        { id: 'read-for-display', text: 'Interpret the update under its documented contract; retrieve the row for the displayed address.', reason: 'The update does not return the current record. A read is appropriate for the separate display requirement.' },
        { id: 'resend-until-row', text: 'Repeat the update until a populated row is returned.', reason: 'The method does not promise a row, and resending the write can repeat side effects.' },
        { id: 'show-input-as-verified', text: 'Display the submitted string as the stored formatted address.', reason: 'The input is not evidence of server-side formatting or the current value.' },
      ] },
    ],
  },
  {
    lessonId: 'M10.L04', title: 'Decide which supplier changes must save together', topic: 'Transactions and concurrency',
    lead: 'Three supplier changes arrive together. What can you report after the middle item fails?',
    context: 'These examples use supported Dataverse writes. A separate order in the ERP is not one of the participating operations.',
    steps: [
      { id: 'follow-three-imports', title: 'Watch the import stop on supplier two', label: 'Follow the failed import', eyebrow: 'Worked example', html: '<p>Three changes arrive as one import. Write one succeeds, write two is invalid, and stop-on-error prevents write three. Compare independent writes with a supported group whose purpose is to save all three or none.</p>' },
      { id: 'save-together-rule', title: 'A shared request is not necessarily a shared transaction', label: 'Find the transaction boundary', eyebrow: 'Explanation', html: `<p id="import-independent-results" tabindex="-1"><strong>Account for every item.</strong> An ordinary <code>ExecuteMultiple</code> batch can leave item one saved when item two fails and item three is not attempted. Keep the results separate rather than retrying all three without checking what already succeeded.</p>
<p id="import-atomic-scope" tabindex="-1"><strong>Undo only what belongs to the group.</strong> A supported <code>ExecuteTransaction</code> group rolls back participating Dataverse writes on failure. A separately placed ERP order is outside that boundary and needs its own evidence and recovery decision.</p>` },
      { id: 'guided-practice', title: 'Read the results of two different groups', label: 'Practice reporting import outcomes', eyebrow: 'Guided practice', html: '<p>Decide what to retain from an independent batch, then identify what is outside an all-or-nothing group.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Three incoming supplier changes', title: 'At the failure of item two', items: [
      { label: 'Independent writes', detail: 'First saved; second failed; third not attempted.' },
      { label: 'One supported atomic group', detail: 'The first write rolls back after the second fails. No supplier changes from this group are saved.' },
      { label: 'Separate ERP write', detail: 'A remote order that already committed remains outside Dataverse’s rollback.' },
    ] },
    result: 'For the independent batch, the first edit is still visible. In the all-or-nothing case none of the three edits is visible after failure.',
    depth: { label: 'Resolve a version conflict before retrying', html: '<p>If two editors read V1 and one saves V2, the other’s exact <code>If-Match</code> against V1 can fail. Reread and decide whether to merge, review or abandon the edit. A wildcard checks existence, not unchanged version. A version conflict is not a capacity fault to sleep through.</p>' },
    practice: [
      { questionId: 'M10.Q09', ruleAnchor: 'import-independent-results' },
      { questionId: 'M10.L04.Q01', ruleAnchor: 'import-atomic-scope' },
    ],
    reviews: [
      { id: 'recall-m10-l04-inventory', practiceId: 'M10.Q09', correctOption: 'separate-inventory', prompt: 'An independent warehouse batch applies a bin rename. The next barcode edit fails, so a third relocation never runs. How should support resume?', options: [
        { id: 'restart-batch', text: 'Run all three operations again because the batch stopped.', reason: 'Stop-on-error does not undo the successful rename; replaying it blindly may repeat its effects.' },
        { id: 'skip-failure', text: 'Run only the relocation and mark the barcode complete.', reason: 'The failed barcode edit is still a separate unresolved intention.' },
        { id: 'separate-inventory', text: 'Keep the rename’s success, address the failed barcode edit and record the relocation as unattempted.', reason: 'Each item has a different outcome and can require its own recovery.' },
      ] },
      { id: 'recall-m10-l04-label', practiceId: 'M10.L04.Q01', correctOption: 'carrier-separate', prompt: 'A shipment’s Dataverse transaction rolls back. Before that, a separate carrier call confirmed a paid label. What should the operator do about the label?', options: [
        { id: 'carrier-separate', text: 'Retain the carrier confirmation and handle any void or reuse under the carrier’s contract.', reason: 'The confirmed charge and label are outside the Dataverse transaction; they require separate reconciliation.' },
        { id: 'assume-void', text: 'Assume the label was voided because the related shipment was not saved.', reason: 'The rollback covers participating Dataverse writes only, not the carrier action.' },
        { id: 'buy-replacement', text: 'Buy a new label immediately as part of retrying the shipment transaction.', reason: 'That risks adding a second charge before resolving the known first label.' },
      ] },
    ],
  },
  {
    lessonId: 'M10.L05', title: 'Read the result behind an accepted request', topic: 'Dataverse background operations',
    lead: 'A consolidation starts in the background. The tracker opens successfully. Neither statement says the consolidation worked.',
    context: 'The walkthrough uses the Dataverse background custom API preview. The operation ID identifies work; it is not a completed result.',
    steps: [
      { id: 'read-consolidation-tracker', title: 'Follow the tracker for PR-1042', label: 'Follow the tracking address', eyebrow: 'Worked example', html: '<p>The app asks to consolidate PR-1042 and gets Accepted. It shows Pending and saves the tracking address. The next tracker read succeeds, but the operation itself has stopped with an access-denied error.</p>' },
      { id: 'read-terminal-rule', title: 'Keep acceptance, monitoring and outcome separate', label: 'Read the terminal result', eyebrow: 'Explanation', html: `<p id="monitor-terminal-result" tabindex="-1"><strong>Opening the tracker is not completing the job.</strong> HTTP 200 proves the read succeeded. <em>Completed / Failed</em> says the operation stopped in failure. Read its specific error; do not treat the HTTP result or the word Completed as business success.</p>
<p id="monitor-returned-address" tabindex="-1"><strong>Use the tracking address the service gave you.</strong> Save the operation identity and use the returned <code>Location</code> monitor URL. A separately documented table-row resource has its own address and access requirements; do not substitute a guessed one.</p>` },
      { id: 'guided-practice', title: 'Inspect an operation without inventing a result', label: 'Practice reading monitor evidence', eyebrow: 'Guided practice', html: '<p>Write the outcome from a successful monitor read, then choose where the client should check after acceptance.</p>' },
    ],
    worked: { kind: 'sequence', label: 'PR-1042 consolidation monitor', title: 'Two HTTP replies, one business failure', items: [
      { label: 'Accepted (202)', detail: 'Save operation ID and Location. Display Pending.' },
      { label: 'Monitor opened (200)', detail: 'The returned address responds with Completed / Failed.' },
      { label: 'Check the error', detail: 'Access was denied. Send that evidence to the owner; no consolidation output to display.' },
    ] },
    result: 'The app moves from Pending to Failed. It shows the access failure and does not mark PR-1042 consolidated.',
    depth: { label: 'Limits of the background contract', html: '<p>The preview applies to supported custom API operations and does not lift the documented two-minute plug-in limit. A completion message can drive asynchronous follow-up; it cannot retroactively veto work that already finished.</p>' },
    practice: [
      { questionId: 'M10.Q14', ruleAnchor: 'monitor-terminal-result' },
      { questionId: 'M10.L05.Q02', ruleAnchor: 'monitor-returned-address' },
    ],
    reviews: [
      { id: 'recall-m10-l05-export', practiceId: 'M10.Q14', correctOption: 'no-export', prompt: 'A background audit export tracker returns 200, Completed / Failed and “output storage unavailable.” What should the report page say?', options: [
        { id: 'link-export', text: 'Export ready, because the tracker returned a successful response.', reason: 'The 200 describes retrieving the tracker, not producing an export.' },
        { id: 'no-export', text: 'Export failed; retain the storage error and do not show a download.', reason: 'The terminal failure and its error describe the job; no output is confirmed.' },
        { id: 'stay-queued', text: 'Keep it Pending until a later poll returns a download link.', reason: 'Completed / Failed is terminal. Polling will not fix the storage fault for that operation.' },
      ] },
      { id: 'recall-m10-l05-refresh', practiceId: 'M10.L05.Q02', correctOption: 'use-received-location', prompt: 'A nightly refresh gets 202. Its client guesses a tracker path from the ID and receives 404 even though it saved the returned Location. What should support check?', options: [
        { id: 'assume-lost', text: 'Declare that accepted work was lost and immediately submit another refresh.', reason: 'A guess returning 404 does not establish failure of the identified operation.' },
        { id: 'change-id', text: 'Generate a new ID that matches the guessed resource format.', reason: 'The operation ID comes from the service; changing it loses the association with existing work.' },
        { id: 'use-received-location', text: 'Read the monitor with the returned Location and required access, then interpret its status.', reason: 'The response gave the supported follow-up address; its actual status is the needed evidence.' },
      ] },
    ],
  },
] satisfies readonly GuidedLessonSpec[];
