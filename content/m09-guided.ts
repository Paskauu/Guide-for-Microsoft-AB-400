import type { GuidedLessonSpec } from './guided-types';

export const guidedM09 = [
  {
    lessonId: 'M09.L01',
    title: 'Stop an incomplete purchase at either door',
    topic: 'Dataverse plug-ins',
    lead: 'The buyer opens a form; the import does not. Where can you enforce the same supplier requirement for both?',
    context: 'Drafts may be incomplete. The supplier requirement applies when a purchase is being submitted, not to every edit.',
    steps: [
      { id: 'two-doors', title: 'Try both ways to submit PR-1042', label: 'Try both paths', eyebrow: 'Worked example', html: '<p>PR-1042 is a draft without a supplier. The buyer sees a warning on the form. An import skips that screen entirely and requests the same change. Put the decision where Dataverse receives both requests.</p>' },
      {
        id: 'submission-boundary-rule', title: 'Separate where the rule runs from when a save is final', label: 'Find the enforcement point', eyebrow: 'Explanation',
        html: `<p id="submission-server" tabindex="-1"><strong>Protect the purchase, not just the screen.</strong> Keep the warning for the buyer, but enforce the rule at a shared server boundary. A suitable synchronous Dataverse plug-in can reject the submission before the caller is told it succeeded.</p>
<p id="submission-durability" tabindex="-1"><strong>After the write is not necessarily after the commit.</strong> Synchronous PostOperation runs after the main operation, but can still be inside the transaction. A later synchronous failure can undo participating changes. Later asynchronous work has its own outcome.</p>`,
      },
      { id: 'guided-practice', title: 'Protect the submission and read the outcome', label: 'Practice placing the rule', eyebrow: 'Guided practice', html: '<p>Choose where the supplier rule belongs, then decide what a step finishing after the main write actually proves.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Purchase PR-1042', title: 'Two callers, one decision', items: [
      { label: 'Form or import', detail: 'Either caller asks to move PR-1042 from Draft to Submitted.' },
      { label: 'Early server check', detail: 'The effective supplier is blank. Reject either submission before saving the change.' },
      { label: 'Main write', detail: 'The proposed state change never reaches it. No submitted purchase is available for later notification.' },
    ] },
    result: 'Both callers get a supplier-required rejection. Checking PR-1042 still shows Draft.',
    depth: { label: 'Check the transaction in nested calls', html: '<p>Initial PreValidation often precedes the main transaction; a nested operation can already be inside its caller’s transaction. Use <code>IsInTransaction</code> instead of inferring it from the stage name. Use PreOperation to set derived values on the pending <code>Target</code> when appropriate, not a second write to the same row.</p>' },
    practice: [
      { questionId: 'M09.L01.Q01', ruleAnchor: 'submission-server' },
      { questionId: 'M09.L01.Q02', ruleAnchor: 'submission-durability' },
    ],
    reviews: [
      {
        id: 'recall-m09-l01-warehouse', practiceId: 'M09.L01.Q01', correctOption: 'shared-guard',
        prompt: 'A tablet blocks stock releases without a destination, but a nightly feed can release the same stock. No such release may be saved. What should change?',
        options: [
          { id: 'hold-later', text: 'Have a nightly report flag incomplete releases for reversal.', reason: 'The requirement forbids saving them in the first place; a report observes damage after the write.' },
          { id: 'shared-guard', text: 'Enforce the destination rule at the server operation shared by both callers.', reason: 'Both paths must encounter the same rule before a release can succeed.' },
          { id: 'tablet-copy', text: 'Reuse the tablet’s validation in another interactive form for feed operators.', reason: 'The feed still does not open the interactive form, so the new screen would not protect its writes.' },
        ],
      },
      {
        id: 'recall-m09-l01-reservation', practiceId: 'M09.L01.Q02', correctOption: 'wait-commit',
        prompt: 'A booking log says a room assignment was written. A later synchronous capacity check in the same transaction rejects the booking. What should the support agent verify?',
        options: [
          { id: 'trust-log', text: 'Accept the logged assignment as final, since the write preceded the rejection.', reason: 'The log identifies a point reached, not the final durability of the assignment.' },
          { id: 'reverse-first', text: 'Schedule a compensating delete before checking the booking.', reason: 'The assignment can already have rolled back. Establish the final state before proposing another change.' },
          { id: 'wait-commit', text: 'Check the transaction result and whether the assignment is actually saved.', reason: 'The assignment was part of the same transaction and can be undone by its failure.' },
        ],
      },
    ],
  },
  {
    lessonId: 'M09.L02',
    title: 'Tell a missing field from a request to empty it',
    topic: 'Plug-in execution context',
    lead: 'A note correction and a supplier removal can look equally small. Read what the caller actually sent for PR-1042.',
    context: 'The execution context describes this one call. The Target is its input, not a copy of the entire saved purchase.',
    steps: [
      { id: 'read-two-edits', title: 'Compare two small purchase edits', label: 'Compare the edits', eyebrow: 'Worked example', html: '<p>PR-1042 is a draft with supplier SUP-208. One buyer fixes its justification; another explicitly asks to remove the supplier. Read the supplied fields before deciding whether the lookup should change.</p>' },
      {
        id: 'incoming-fields-rule', title: 'Check the shape, then check field presence', label: 'Read the call envelope', eyebrow: 'Explanation',
        html: `<p id="incoming-retention" tabindex="-1"><strong>Missing is not empty.</strong> An Update carries the fields it supplies, called a partial Target. If the supplier field is missing, use the known saved value from the declared Before image. If the request supplies an explicit empty value, it proposes a clear; do not fill it with the saved supplier.</p>
<p id="incoming-shape" tabindex="-1"><strong>Know what kind of request you received.</strong> Check the message, table and parameter shape before reading attributes. The shown Update logic needs an Entity Target; another message can carry a reference instead.</p>`,
      },
      { id: 'guided-practice', title: 'Read the change and guard the handler', label: 'Practice reading Target', eyebrow: 'Guided practice', html: '<p>Decide what an omitted supplier means with a valid snapshot, then handle a message that supplies a different kind of Target.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Two requests for PR-1042', title: 'Follow the fields in the request', items: [
      { label: 'Saved row', detail: 'Supplier SUP-208 is already on the purchase.' },
      { label: 'Update: justification only', detail: 'The supplier field is absent. Keep SUP-208.' },
      { label: 'Update: supplier included and empty', detail: 'The caller proposes removing SUP-208. Check the rule before accepting that clear.' },
    ] },
    result: 'The note edit leaves SUP-208 in place. Only the second request asks to remove it; its acceptance is a separate decision.',
    depth: { label: 'Get services for one Execute call', html: '<p><code>typeof(IPluginExecutionContext)</code> describes the service requested from the host. Keep the returned context, Target, tracing service and organization service local to the invocation; the plug-in object can be reused. Trace message, stage and correlation ID as needed, and check the effective identity actually selected for data calls.</p>' },
    practice: [
      { questionId: 'M09.Q05', ruleAnchor: 'incoming-retention' },
      { questionId: 'M09.L02.Q02', ruleAnchor: 'incoming-shape' },
    ],
    reviews: [
      {
        id: 'recall-m09-l02-delivery', practiceId: 'M09.Q05', correctOption: 'read-known-route',
        prompt: 'A shipment date changes. Its Update lacks a depot field, and the configured snapshot has depot D-8. What depot should a delivery-window check use?',
        options: [
          { id: 'manual-entry', text: 'Reject until the sender repeats D-8 in the update.', reason: 'The required value is already known from the valid snapshot; repeating it is not needed for an unrelated edit.' },
          { id: 'missing-depot', text: 'Run the check for an unassigned shipment.', reason: 'The absent field does not propose clearing the saved depot.' },
          { id: 'read-known-route', text: 'Use D-8 from the snapshot.', reason: 'Only the date was supplied, so the saved depot still applies.' },
        ],
      },
      {
        id: 'recall-m09-l02-delete', practiceId: 'M09.L02.Q02', correctOption: 'separate-shapes',
        prompt: 'A ticket handler that reads the new priority from an Update is also wired to Delete. Delete supplies only a record reference. How should the handler dispatch?',
        options: [
          { id: 'separate-shapes', text: 'Run the attribute check only for the intended Update and give Delete its own handling if needed.', reason: 'The presence of a row ID on Delete does not supply an Update or its proposed priority.' },
          { id: 'retrieve-priority', text: 'Read the saved priority by reference and run the same new-priority logic.', reason: 'A saved field is not a proposed change, and a Delete has different business semantics.' },
          { id: 'build-entity', text: 'Wrap the reference in an empty Entity and treat it as a partial Update.', reason: 'Making an object with the expected type does not change which operation the caller requested.' },
        ],
      },
    ],
  },
  {
    lessonId: 'M09.L03',
    title: 'Test the purchase that would be saved',
    topic: 'Dataverse entity images',
    lead: 'A draft already has a supplier. Combine the saved row and the proposed submission before you apply the rule.',
    context: 'An image is a configured snapshot. Here the Before image contains the two facts the check needs: saved state and saved supplier.',
    steps: [
      { id: 'compose-purchase', title: 'Propose Submitted with and without a supplier clear', label: 'Build the proposed row', eyebrow: 'Worked example', html: '<p>PR-1042 starts as Draft with SUP-208. Try moving it to Submitted while leaving the supplier alone, then try doing both the move and a supplier clear. The state change is the same; the proposed rows are not.</p>' },
      {
        id: 'effective-purchase-rule', title: 'Build the resulting row, then test the right condition', label: 'Check the resulting state', eyebrow: 'Explanation',
        html: `<p id="effective-supplier" tabindex="-1"><strong>Overlay only what was sent.</strong> Use saved values from a validated image for omitted fields. An included empty supplier replaces SUP-208 in the proposed result. Do not substitute the old value simply because the incoming one is null.</p>
<p id="effective-invariant" tabindex="-1"><strong>Crossing a boundary is not the same as staying on one side.</strong> A transition check catches first entry into Submitted. If every purchase that would still be Submitted must keep a supplier, check that resulting state on relevant later edits too. That broader requirement is a resulting-state invariant.</p>`,
      },
      { id: 'guided-practice', title: 'Judge two kinds of submission rule', label: 'Practice joining old and new', eyebrow: 'Guided practice', html: '<p>Work out the supplier after a proposed clear. Then decide what must change if the same protection must cover already-submitted purchases.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Snapshot and Target for PR-1042', title: 'From known values to the decision', items: [
      { label: 'Before', detail: 'Draft with SUP-208.' },
      { label: 'Submitted, supplier omitted', detail: 'Combine the new state with saved SUP-208. The supplier requirement passes.' },
      { label: 'Submitted, supplier explicitly empty', detail: 'Replace SUP-208 with empty in the proposal. Reject the submission.' },
    ] },
    result: 'The same Draft-to-Submitted transition passes the supplier check in the first proposal and fails in the second. Passing that check does not approve the purchase.',
    depth: { label: 'Declare the image contract', html: '<p>Register the expected alias and only the columns the check reads. Validate the configuration before interpreting absent values. Choose the message and stage that support the snapshots you need; a post-image in a synchronous transaction is not a commit receipt.</p>' },
    practice: [
      { questionId: 'M09.L03.Q01', ruleAnchor: 'effective-supplier' },
      { questionId: 'M09.L03.Q03', ruleAnchor: 'effective-invariant' },
    ],
    reviews: [
      {
        id: 'recall-m09-l03-handoff', practiceId: 'M09.L03.Q01', correctOption: 'respect-clear',
        prompt: 'A hospital transfer has driver D-6. Dispatch sends Ready and explicitly clears the driver, intending to reassign it later. Ready transfers need a driver. What should the check do?',
        options: [
          { id: 'respect-clear', text: 'Reject Ready because the proposed transfer has no driver.', reason: 'The incoming driver field was supplied as empty, so the saved driver is not part of the proposed result.' },
          { id: 'restore-driver', text: 'Pass Ready with D-6 since only a nonempty driver can replace it.', reason: 'Restoring a previous value would ignore the explicit removal instruction.' },
          { id: 'split-request', text: 'Commit Ready first and leave the requested removal for a later check.', reason: 'The rule is evaluated on the proposed result of this request, not a rearranged two-save sequence.' },
        ],
      },
      {
        id: 'recall-m09-l03-release', practiceId: 'M09.L03.Q03', correctOption: 'protect-released',
        prompt: 'A textbook order was Released with a delivery address. Staff can later clear the address without changing status. Every Released order must keep a delivery address. What rule fits?',
        options: [
          { id: 'watch-status', text: 'Check only edits that send status Released.', reason: 'An address-only edit can leave the old Released status in place while violating the requirement.' },
          { id: 'protect-released', text: 'Check the resulting status and address on relevant changes, including address-only edits.', reason: 'The guarantee applies whenever the resulting order is Released, not just when it first becomes Released.' },
          { id: 'require-all', text: 'Make the address mandatory on every order including drafts.', reason: 'That also changes draft behavior; the stated rule targets only resulting Released orders.' },
        ],
      },
    ],
  },
  {
    lessonId: 'M09.L04',
    title: 'Look up a supplier’s block flag before submitting',
    topic: 'Organization service and errors',
    lead: 'PR-1042 links to SUP-208. How can the server tell whether that supplier may be used?',
    context: 'A supplier link identifies a row. The service that reads it still needs access and must return the field the rule uses.',
    steps: [
      { id: 'read-the-flag', title: 'Read just the fact that decides the submission', label: 'Follow the supplier link', eyebrow: 'Worked example', html: '<p>The purchase names SUP-208, not its block status. Read only the block flag. A known true value means the buyer needs a different supplier. If access is denied, the caller needs a different message: this submission could not be checked.</p>' },
      {
        id: 'supplier-evidence-rule', title: 'Separate row identity from usable evidence', label: 'Require evidence for the decision', eyebrow: 'Explanation',
        html: `<p id="supplier-reference" tabindex="-1"><strong>An address is not the contents.</strong> An EntityReference gives the table and row ID, not the block flag or permission to read it. Use a service under the intended identity and ask for the one required column.</p>
<p id="supplier-unknown" tabindex="-1"><strong>Unknown does not mean allowed.</strong> A denied read or missing value cannot establish false. Preserve the rule by stopping with a controlled message; diagnose the access, column or schema problem separately from a known blocked-supplier rejection.</p>`,
      },
      { id: 'guided-practice', title: 'Distinguish a reference from a checked flag', label: 'Practice reading supplier evidence', eyebrow: 'Guided practice', html: '<p>First decide what a supplier link can tell you. Then decide what to do when the read returns without the required flag.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Supplier check for PR-1042', title: 'Follow the read and the failure boundary', items: [
      { label: 'Pending write', detail: 'PR-1042 proposes SUP-208; the link supplies an ID.' },
      { label: 'Focused read', detail: 'The service returns the block flag as true.' },
      { label: 'Synchronous rejection', detail: 'Show the buyer why this supplier cannot be used. The proposed submission does not commit.' },
      { label: 'If the read fails', detail: 'Report that the supplier could not be checked; keep diagnostic evidence separate from saved data.' },
    ] },
    result: 'PR-1042 does not become Submitted. In the known block case the buyer sees a supplier rejection; in the unavailable case they see that validation could not finish.',
    depth: { label: 'Check what rollback can undo', html: '<p>A synchronous failure can undo Dataverse writes participating in its transaction. Trace records can survive, and an already committed ERP order will not be undone by that rollback. Use a correlation ID to investigate each outcome without treating a trace line as a committed row.</p>' },
    practice: [
      { questionId: 'M09.L04.Q01', ruleAnchor: 'supplier-reference' },
      { questionId: 'M09.Q11', ruleAnchor: 'supplier-unknown' },
    ],
    reviews: [
      {
        id: 'recall-m09-l04-license', practiceId: 'M09.L04.Q01', correctOption: 'read-expiry',
        prompt: 'A permit names an inspector by lookup ID. Assignment requires a current license. What evidence does that ID still leave you needing?',
        options: [
          { id: 'link-means-active', text: 'None; a populated lookup means the inspector holds a valid license.', reason: 'A relationship identifies an inspector; it does not validate a date on the related record.' },
          { id: 'read-expiry', text: 'The current license data from a permitted read of the referenced row.', reason: 'The ID tells the service which row to query, but not the license value or the caller’s access.' },
          { id: 'take-display-name', text: 'The name attached to the lookup, so it can be matched to an old roster.', reason: 'A display name is neither a reliable identity match nor evidence of current license status.' },
        ],
      },
      {
        id: 'recall-m09-l04-hold', practiceId: 'M09.Q11', correctOption: 'stop-for-status',
        prompt: 'A shipment can leave only if a restricted-goods check is known to be clear. Its item read succeeds but omits the status field. What should the dispatch step report?',
        options: [
          { id: 'default-clear', text: 'Clear for dispatch; the read succeeded without a hold flag.', reason: 'Successful retrieval of a row is not proof that the field has a false value.' },
          { id: 'declare-restricted', text: 'Item is restricted; use the same finding as a known hold.', reason: 'Holding the shipment is right, but claiming a confirmed restriction invents a fact.' },
          { id: 'stop-for-status', text: 'Status could not be established; stop dispatch and check the returned field contract.', reason: 'The rule requires positive evidence that dispatch is clear. Report uncertainty accurately and find the missing evidence.' },
        ],
      },
    ],
  },
  {
    lessonId: 'M09.L05',
    title: 'Run the submission check only for relevant edits',
    topic: 'Plug-in registration',
    lead: 'Filter a purchase Update by what it supplies, then verify what the registered step actually saw.',
    context: 'The step card controls when Dataverse can call the plug-in. It is not a statement that the purchase changed state.',
    steps: [
      { id: 'match-purchase-edits', title: 'Send two edits to the same registered step', label: 'Try the step filter', eyebrow: 'Worked example', html: '<p>Register the PR-1042 rule for purchase updates that carry the submission-state field. A buyer edits just the justification. An importer later sends Draft with a copy of the row that was already Draft. Only the importer’s payload matches the filter.</p>' },
      {
        id: 'registration-evidence-rule', title: 'Verify invocation and business logic separately', label: 'Check the step and snapshot', eyebrow: 'Explanation',
        html: `<p id="registration-filter" tabindex="-1"><strong>The filter reads the field list, not a before-and-after difference.</strong> Including the watched column can start the step even when its value is unchanged. Use the Before image and incoming values to test entry into Submitted.</p>
<p id="registration-context" tabindex="-1"><strong>Check what was actually deployed.</strong> If a trace shows an unexpected stage or no expected snapshot, compare the running step, mode and image alias/columns with the code’s assumptions. A missing image is not proof that supplier or state was empty.</p>`,
      },
      { id: 'guided-practice', title: 'Explain why the rule ran and what it received', label: 'Practice reading registration evidence', eyebrow: 'Guided practice', html: '<p>Interpret a payload that repeats the status, then use an unexpected trace to decide what configuration to inspect.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Registration for PR-1042', title: 'From deployed class to an observed check', items: [
      { label: 'Assembly and plug-in type', detail: 'Deploy the class that tests entry into Submitted.' },
      { label: 'Watched Update', detail: 'Filter the step on the submission-state field. The justification-only payload does not invoke it.' },
      { label: 'Before image', detail: 'The repeat-Draft payload invokes the step. Old and proposed states are both Draft.' },
      { label: 'Check against evidence', detail: 'Correlate the trace with the actual saved purchase instead of counting invocations as submissions.' },
    ] },
    result: 'The note edit bypasses the step. The repeat-Draft write reaches it but is not a new submission; PR-1042 stays Draft.',
    depth: { label: 'What to verify on the deployed step card', html: '<p>Check message, table, stage, mode, filters, order, execution identity and configured image. Check trace visibility and correlation before deciding a step did not run; use system-job evidence when it is asynchronous.</p>' },
    practice: [
      { questionId: 'M09.L05.Q01', ruleAnchor: 'registration-filter' },
      { questionId: 'M09.L05.Q03', ruleAnchor: 'registration-context' },
    ],
    reviews: [
      {
        id: 'recall-m09-l05-rate', practiceId: 'M09.L05.Q01', correctOption: 'compare-rate',
        prompt: 'A catalog sync includes the current tax band in every payload. A step filters on that column to prompt review when the band changes. How does it avoid false reviews?',
        options: [
          { id: 'trust-filter', text: 'Send a review on every invocation because the filter checked the old value.', reason: 'The filter only sees inclusion, so the same band can trigger the step.' },
          { id: 'compare-rate', text: 'Compare the saved and proposed tax bands before requesting review.', reason: 'The comparison establishes an actual band change; reaching the step does not.' },
          { id: 'avoid-sync', text: 'Exclude all writes from the sync identity.', reason: 'That also suppresses legitimate band changes sent by that system.' },
        ],
      },
      {
        id: 'recall-m09-l05-snapshot', practiceId: 'M09.L05.Q03', correctOption: 'inspect-live-step',
        prompt: 'After import, a compliance plug-in trace lacks the snapshot called OldBand. The saved item still has a band. What should you inspect first?',
        options: [
          { id: 'backfill-band', text: 'Backfill the band on the saved item to repair the blank input.', reason: 'The evidence shows a missing snapshot, not a blank field on the saved item.' },
          { id: 'change-contract', text: 'Make the code assume the default band when the snapshot is absent.', reason: 'This hides a possible registration mismatch and changes the compliance decision.' },
          { id: 'inspect-live-step', text: 'Inspect the deployed step and the configured image alias and columns.', reason: 'The trace and the declared image contract can locate a configuration break before any data change.' },
        ],
      },
    ],
  },
] satisfies readonly GuidedLessonSpec[];
