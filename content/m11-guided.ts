import type { GuidedLessonSpec } from './guided-types';

export const guidedM11 = [
  {
    lessonId: 'M11.L01', title: 'Reject the zero quantity now, combine orders later', topic: 'Azure Function workloads',
    lead: 'A purchase line needs an immediate decision. Combining approved purchases can take minutes. Give each job the right place to run.',
    context: 'JOB-305 is the durable identity of later work, not the ID of an ERP order.',
    steps: [
      { id: 'split-the-purchase-work', title: 'Handle a zero-quantity line and a slow consolidation', label: 'Split the two jobs', eyebrow: 'Worked example', html: '<p>PR-1042 has a line with quantity zero. Stop that save. Once the corrected purchase is approved, it can be combined with others in the ordering system. Do not make that slower step part of saving a purchase line.</p>' },
      { id: 'handoff-before-accept-rule', title: 'Decide immediately what cannot wait', label: 'Plan the handoff', eyebrow: 'Explanation', html: `<p id="workload-immediate-check" tabindex="-1"><strong>Enforce the rule before invalid data can be saved.</strong> Check positive quantity in the authoritative Dataverse write. A later Function can process approved purchases, but running that Function cannot make an invalid earlier save acceptable.</p>
<p id="workload-durable-job" tabindex="-1"><strong>Keep the work before telling the caller it is queued.</strong> Persist or durably queue JOB-305, then return acceptance and a protected status reference. The worker reports completion only once it has the agreed ERP result.</p>` },
      { id: 'guided-practice', title: 'Choose what must finish before responding', label: 'Practice planning a handoff', eyebrow: 'Guided practice', html: '<p>Place the quantity check, then choose which evidence lets the app report that the consolidation request was accepted.</p>' },
    ],
    worked: { kind: 'sequence', label: 'PR-1042 and JOB-305', title: 'From line validation to queued work', items: [
      { label: 'Dataverse save', detail: 'Quantity 0: reject. No invalid line is saved.' },
      { label: 'After correction and approval', detail: 'Save a consolidation job durably before sending back JOB-305.' },
      { label: 'Worker attempt', detail: 'Process the retained job and track its outcome; no ERP completion until confirmed.' },
    ] },
    result: 'The bad line never enters the purchase. The app can show JOB-305 as accepted while consolidation remains pending.',
    depth: { label: 'Plan for interruption even on a long-running host', html: '<p>A configured execution timeout does not remove redeployments, restarts or external timeouts. Track attempts under one job identity. Protect status access and retain enough information to resume or reconcile the work.</p>' },
    practice: [
      { questionId: 'M11.L01.Q01', ruleAnchor: 'workload-immediate-check' },
      { questionId: 'M11.Q01', ruleAnchor: 'workload-durable-job' },
    ],
    reviews: [
      { id: 'recall-m11-l01-stock', practiceId: 'M11.L01.Q01', correctOption: 'reject-negative-first', prompt: 'An inventory transfer cannot remove more stock than is available. A weekly reporting rollup may finish later. Where should the two checks run?', options: [
        { id: 'repair-after', text: 'Accept every transfer and let the reporting job identify negative stock.', reason: 'The reporting delay allows a forbidden transfer to become visible and affect other work.' },
        { id: 'reject-negative-first', text: 'Enforce stock availability at the transfer write; track the rollup as separate later work.', reason: 'The stock condition protects each save. The reporting result does not have to exist when that save returns.' },
        { id: 'finish-report-before-save', text: 'Wait for the weekly rollup before accepting each transfer.', reason: 'That adds a wait unrelated to enforcing current stock at the write boundary.' },
      ] },
      { id: 'recall-m11-l01-render', practiceId: 'M11.Q01', correctOption: 'retain-render-work', prompt: 'A rendering service returns 202 after starting an in-memory task. A restart loses the task and the caller has no status link. What contract would fix this?', options: [
        { id: 'keep-in-memory', text: 'Keep the in-memory task but return its process ID.', reason: 'A process ID cannot recover a task lost on restart and is not a durable operation identity.' },
        { id: 'predict-done', text: 'Return the expected output URL and mark the rendering complete.', reason: 'A predicted URL does not prove that a file was produced.' },
        { id: 'retain-render-work', text: 'Durably record the render request, issue an authorized status reference, and mark success only on a confirmed output.', reason: 'The recorded job survives failure after acceptance, while completion is based on what the worker actually produced.' },
      ] },
    ],
  },
  {
    lessonId: 'M11.L02', title: 'Start at approval and check later for a lost reply', topic: 'Function triggers and recovery',
    lead: 'The approval arrives at 14:20. The next daily scan runs at 06:00 UTC. Let them do different work for the same event.',
    context: 'Both paths can see EVT-305. Waiting for confirmation means the order may already exist; it does not mean “send again.”',
    steps: [
      { id: 'follow-two-triggers', title: 'Follow EVT-305 from approval to the next morning', label: 'Follow approval and scan', eyebrow: 'Worked example', html: '<p>PR-1042 is approved at 14:20. Its event starts ordering that afternoon. The ordering system does not reply, so leave EVT-305 waiting for confirmation. The next morning the scan checks the existing operation instead of placing another order.</p>' },
      { id: 'shared-event-claim-rule', title: 'Give different starters one record of work', label: 'Check the shared event record', eyebrow: 'Explanation', html: `<p id="trigger-known-event" tabindex="-1"><strong>A second delivery is not a second approval.</strong> Look up the same event ID in durable storage. Reuse confirmed results, use the agreed recovery policy for unfinished work and reconcile a missing reply before risking another order.</p>
<p id="trigger-shared-claim" tabindex="-1"><strong>Cooperate across entry points.</strong> A timer storage lock coordinates its own scheduled executions, not approval events or manual recovery. Give all workers a shared durable claim and outcome policy for the logical operation.</p>` },
      { id: 'guided-practice', title: 'Keep the approval worker and scan from doing the same work', label: 'Practice duplicate handling', eyebrow: 'Guided practice', html: '<p>Handle a second delivery first. Then decide what keeps the event worker and the timer from racing on the same recorded operation.</p>' },
    ],
    worked: { kind: 'sequence', label: 'EVT-305 on two schedules', title: 'Immediate start, scheduled recovery', items: [
      { label: '14:20 — approval event', detail: 'Start processing the approved purchase without waiting for tomorrow.' },
      { label: 'No reply', detail: 'Record PendingConfirmation under EVT-305.' },
      { label: '06:00 UTC — daily scan', detail: 'Claim the unresolved record and check the ERP for an existing result.' },
      { label: 'Outcome located', detail: 'Record the existing order confirmation; do not submit another order.' },
    ] },
    result: 'The event starts the work promptly. The scan closes the unresolved confirmation using the same event identity, without producing a second order.',
    depth: { label: 'Check who owns redelivery for each trigger', html: '<p>HTTP retries follow the caller contract. Timer schedules and explicit retry policies are different settings. Queue Storage, Service Bus and retained streams have different visibility, settlement or checkpoint rules; do not assume every failure goes to a poison queue.</p>' },
    practice: [
      { questionId: 'M11.L02.Q02', ruleAnchor: 'trigger-known-event' },
      { questionId: 'M11.L02.Q03', ruleAnchor: 'trigger-shared-claim' },
    ],
    reviews: [
      { id: 'recall-m11-l02-receipt', practiceId: 'M11.L02.Q02', correctOption: 'recover-existing-receipt', prompt: 'A refund event returns after its first worker crashed. The ledger shows the payment provider may have issued the refund but no receipt is saved. What should the next worker do?', options: [
        { id: 'drop-from-seen', text: 'Discard it because the event ID already appears in the ledger.', reason: 'An entry proves the operation is known, not that the refund is confirmed.' },
        { id: 'refund-again', text: 'Create a fresh refund ID and send it before the message lease expires.', reason: 'A second identity may cause a second refund with no link to the uncertain first one.' },
        { id: 'recover-existing-receipt', text: 'Use the existing refund event and reconcile its provider outcome before repeating the effect.', reason: 'The logical identity connects the repeat delivery to the outstanding confirmation.' },
      ] },
      { id: 'recall-m11-l02-reminder', practiceId: 'M11.L02.Q03', correctOption: 'claim-reminder', prompt: 'An event worker and a scheduled sweep can both send the same appointment reminder. The timer has one active host. What else prevents both pathways from sending it?', options: [
        { id: 'claim-reminder', text: 'Coordinate both pathways through a durable claim and outcome policy keyed to the reminder.', reason: 'Both starters must agree which logical work is owned and whether it already succeeded.' },
        { id: 'timer-only-lease', text: 'Use only the timer host lease to serialize reminder sends.', reason: 'The lease does not arbitrate an independent event handler.' },
        { id: 'in-memory-flag', text: 'Set an in-memory flag in each worker after it sends a reminder.', reason: 'Separate workers can both send before their local flag changes, and a restart loses it.' },
      ] },
    ],
  },
  {
    lessonId: 'M11.L03', title: 'Give the Function access to its own Dataverse work', topic: 'Function managed identity',
    lead: 'A Function can read PR-1042 and write a result, but it cannot change the approval. Follow the request into Dataverse to see why.',
    context: 'In this direction the Function calls Dataverse. It is not using the identity of the person who opened the purchase app.',
    steps: [
      { id: 'follow-the-function-call', title: 'Read a purchase without taking over its approval', label: 'Follow the incoming call', eyebrow: 'Worked example', html: '<p>The deployed Function needs to read PR-1042 and write the integration result. Those operations work. Dataverse refuses an attempt to change the approval decision. Keep the identity scoped to the work it actually owns.</p>' },
      { id: 'function-access-rule', title: 'Separate where the token is accepted from what the caller can do', label: 'Find the failing access check', eyebrow: 'Explanation', html: `<p id="function-operation-access" tabindex="-1"><strong>Permission for one operation does not grant another.</strong> A successful read does not authorize an approval write. Check the Function’s Dataverse application user, role, row scope and whether changing approvals belongs in this workload at all.</p>
<p id="function-token-destination" tabindex="-1"><strong>Get a credential for the resource you are calling.</strong> The token audience must be the actual Dataverse organization resource. A valid Storage token does not get you to a Dataverse privilege check; fix the destination mismatch first.</p>` },
      { id: 'guided-practice', title: 'Tell a wrong token from a denied write', label: 'Practice locating access failures', eyebrow: 'Guided practice', html: '<p>Find the decision point when a read works but an approval write fails, then distinguish it from sending a token for a different service.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Azure Function → Dataverse', title: 'Follow identity to the data operation', items: [
      { label: 'Function identity', detail: 'Request a token for the target Dataverse organization.' },
      { label: 'Application user', detail: 'Dataverse maps the workload identity in that environment.' },
      { label: 'Read and record result', detail: 'The applicable roles allow reading PR-1042 and saving integration results.' },
      { label: 'Change approval', detail: 'Denied. Approval is outside this identity’s job.' },
    ] },
    result: 'The integration result is recorded and the purchase approval remains untouched. There is no reason to widen the Function’s approval privileges.',
    depth: { label: 'Check the deployed credential, not the developer’s session', html: '<p>Identify which managed identity the deployed Function selects. Verify the application user in the target environment, then test the exact Dataverse operation and row scope. Azure management access is not a Dataverse data role.</p>' },
    practice: [
      { questionId: 'M11.Q08', ruleAnchor: 'function-operation-access' },
      { questionId: 'M11.Q07', ruleAnchor: 'function-token-destination' },
    ],
    reviews: [
      { id: 'recall-m11-l03-archive', practiceId: 'M11.Q08', correctOption: 'keep-archive-scope', prompt: 'An archive Function can read cases and write export logs, but Dataverse denies deleting a case. The Function’s contract is export only. What should change?', options: [
        { id: 'add-delete-role', text: 'Grant the broad Delete privilege because read access already proves the identity is trusted.', reason: 'A read grant is not authorization to delete, and deletion is outside the export responsibility.' },
        { id: 'keep-archive-scope', text: 'Remove the attempted delete and verify the application user only has the needed export permissions.', reason: 'The denial is for a different operation from the authorized read and log write. Do not fix it by expanding scope.' },
        { id: 'switch-to-operator', text: 'Run the Function under an operator who can delete cases.', reason: 'That bypasses the workload’s intended role instead of correcting the unintended operation.' },
      ] },
      { id: 'recall-m11-l03-environment', practiceId: 'M11.Q07', correctOption: 'request-production-token', prompt: 'A deployment still requests a token for the test Dataverse organization while calling production. Production already has the correct application user. What comes first?', options: [
        { id: 'add-production-roles', text: 'Add broader roles to the production application user and keep the test token.', reason: 'Roles cannot make a token intended for another resource valid here.' },
        { id: 'use-test-request', text: 'Point the write back at test to match the token and count it as a production success.', reason: 'A successful test write says nothing about the intended production operation.' },
        { id: 'request-production-token', text: 'Request a token for the production organization, then verify the intended operation’s privileges.', reason: 'The resource must first accept the intended credential; data authorization is a separate check.' },
      ] },
    ],
  },
  {
    lessonId: 'M11.L04', title: 'Follow the plug-in’s credential out to Azure', topic: 'Dataverse plug-in managed identity',
    lead: 'A plug-in cannot get a credential to read an address in Key Vault. Check which trust it is using before changing vault permissions.',
    context: 'Here Dataverse calls Azure, the reverse of the Function’s incoming call. Token exchange and the vault’s data decision are separate.',
    steps: [
      { id: 'follow-the-outbound-call', title: 'Find where the Key Vault request stopped', label: 'Follow the outgoing call', eyebrow: 'Worked example', html: '<p>A plug-in wants the ordering-system address from Key Vault. Its trust settings were copied from the wrong environment, so it never obtains a vault token. Changing permissions on the vault cannot repair a request that failed before reaching it.</p>' },
      { id: 'plugin-outbound-trust-rule', title: 'Match the deployed trust before checking the vault grant', label: 'Separate trust and resource access', eyebrow: 'Explanation', html: `<p id="plugin-federation-match" tabindex="-1"><strong>Match the deployed component, not the template it came from.</strong> When no federated record matches, compare issuer, exchange audience, subject, managed identity record version and the exact deployed certificate-derived values for this environment.</p>
<p id="plugin-vault-grant" tabindex="-1"><strong>A token is not permission to read a secret.</strong> Once token acquisition works, a denied Key Vault read belongs to a later boundary. Check the resource, the identity it sees, the requested operation and the applicable grant.</p>` },
      { id: 'guided-practice', title: 'Choose which boundary to investigate', label: 'Practice tracing an outbound call', eyebrow: 'Guided practice', html: '<p>Start with the failed trust match. Then consider a different failure in which the plug-in already has a token.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Dataverse plug-in → Key Vault', title: 'Sign, match trust, then ask for the value', items: [
      { label: 'Deployed component', detail: 'Its signed assembly is associated with the intended version 2 identity record.' },
      { label: 'Token exchange', detail: 'Copied test settings do not match this environment. Credential acquisition stops here.' },
      { label: 'After fixing the trust', detail: 'Request a Key Vault token and test the vault read under the actual resource grant.' },
    ] },
    result: 'No vault read occurs while token acquisition fails. Matching the deployed trust makes the read possible to attempt, not automatically authorized.',
    depth: { label: 'Read the exchange and resource audience separately', html: '<p>In the documented public-cloud setup, <code>api://AzureADTokenExchange</code> is for federation. <code>https://vault.azure.net/.default</code> is for acquiring the resource token. Use the matching values for the deployed cloud and do not log tokens.</p>' },
    practice: [
      { questionId: 'M11.Q11', ruleAnchor: 'plugin-federation-match' },
      { questionId: 'M11.L04.Q03', ruleAnchor: 'plugin-vault-grant' },
    ],
    reviews: [
      { id: 'recall-m11-l04-signing', practiceId: 'M11.Q11', correctOption: 'match-new-certificate', prompt: 'A plug-in is signed with a rotated certificate and now fails federation before any Azure request. The vault role did not change. What evidence should the deployment review start with?', options: [
        { id: 'widen-resource-grant', text: 'Broaden the vault role for the existing managed identity.', reason: 'A grant at the vault is not evaluated when the plug-in has not obtained a credential.' },
        { id: 'match-new-certificate', text: 'Compare the deployed certificate-derived subject inputs and identity association with the configured trust, issuer and exchange audience.', reason: 'A signing change can alter the asserted component identity. Check the exact runtime values, not a previous deployment’s subject.' },
        { id: 'replace-with-vault-scope', text: 'Set the federation audience to the vault token scope.', reason: 'That scope is used for acquiring a resource token, not as the federation exchange audience.' },
      ] },
      { id: 'recall-m11-l04-operation-grant', practiceId: 'M11.L04.Q03', correctOption: 'check-secret-grant', prompt: 'The plug-in obtains a vault token after redeployment. The vault accepts the token but refuses a read in a newly configured vault. What should the operator compare?', options: [
        { id: 'retry-federation', text: 'Rebuild the federation subject and request more tokens until the read succeeds.', reason: 'The successful exchange has already answered the trust question; repetition cannot supply a missing vault grant.' },
        { id: 'report-config-loaded', text: 'Report the configuration loaded because the token was issued.', reason: 'Token issuance does not retrieve the setting.' },
        { id: 'check-secret-grant', text: 'Compare the actual vault, represented identity and read permissions for the requested secret.', reason: 'The refusal occurred during the data operation, independently of token exchange.' },
      ] },
    ],
  },
  {
    lessonId: 'M11.L05', title: 'Find the existing order after a timeout', topic: 'Function diagnostics and recovery',
    lead: 'The send for EVT-305 timed out. Before placing it again, find out what happened to the first attempt.',
    context: 'An attempt ID identifies one invocation. EVT-305 identifies the same business work across attempts, lookup and recovery.',
    steps: [
      { id: 'recover-the-missing-reply', title: 'Confirm ERP-882 without placing a second order', label: 'Follow the outcome lookup', eyebrow: 'Worked example', html: '<p>The Function sends the order for PR-1042 but gets no reply. The log proves the attempt started, not that ERP failed. Use the agreed lookup for EVT-305. It finds ERP-882, which gives the operator evidence to close the outstanding confirmation.</p>' },
      { id: 'recover-uncertain-order-rule', title: 'Treat a missing reply as uncertainty', label: 'Choose lookup or safe replay', eyebrow: 'Explanation', html: `<p id="recovery-missing-reply" tabindex="-1"><strong>No reply is not no order.</strong> Keep the existing event as PendingConfirmation. Look up the remote result with its logical operation ID, or assign reconciliation when no authorized lookup can establish the outcome.</p>
<p id="recovery-deduplicated-replay" tabindex="-1"><strong>Repeat only with evidence that the receiver makes it safe.</strong> When the remote system persists deduplication by event ID and can return the prior result, follow that contract with the same ID. Record the returned or reconciled result before marking success.</p>` },
      { id: 'guided-practice', title: 'Handle an unknown result and a known retry contract', label: 'Practice recovering an order', eyebrow: 'Guided practice', html: '<p>Decide what to record on timeout, then decide what would make replay safe instead of merely possible.</p>' },
    ],
    worked: { kind: 'sequence', label: 'EVT-305 outcome ledger', title: 'Correlate the send with the confirmed order', items: [
      { label: 'Worker send', detail: 'Record the attempt for the existing EVT-305.' },
      { label: 'ERP commits, reply lost', detail: 'The worker sees a timeout, not the remote commit.' },
      { label: 'Outcome lookup', detail: 'The authorized lookup by EVT-305 returns ERP-882.' },
      { label: 'Ledger updated', detail: 'Record the order as confirmed; no second placement.' },
    ] },
    result: 'EVT-305 now has ERP-882 as its confirmed result. The timeout remains attempt history, not the business status.',
    depth: { label: 'Build an auditable recovery record', html: '<p>Correlate the logical event ID with each invocation, destination response and final evidence. Alert on confirmations older than the expected window rather than interpreting healthy invocation counts as completed orders.</p>' },
    practice: [
      { questionId: 'M11.Q13', ruleAnchor: 'recovery-missing-reply' },
      { questionId: 'M11.L05.Q02', ruleAnchor: 'recovery-deduplicated-replay' },
    ],
    reviews: [
      { id: 'recall-m11-l05-charge', practiceId: 'M11.Q13', correctOption: 'lookup-capture', prompt: 'A payment capture request timed out after sending. The provider offers a lookup by the original operation key. What should support do before attempting another capture?', options: [
        { id: 'lookup-capture', text: 'Keep the capture unconfirmed and look up the original key.', reason: 'The payment may have committed even though the worker received no result.' },
        { id: 'retry-with-fresh-key', text: 'Start another capture with a fresh key because the first response never arrived.', reason: 'A fresh key can create a second charge before the first one is reconciled.' },
        { id: 'confirm-from-send', text: 'Mark payment received because the outbound request reached the network.', reason: 'A send attempt does not show what the provider durably applied.' },
      ] },
      { id: 'recall-m11-l05-booking', practiceId: 'M11.L05.Q02', correctOption: 'same-booking-key', prompt: 'A booking gateway documents that within the current retention window it persists reservation keys and returns the original booking on repeat. Your first reply was lost. How should replay work?', options: [
        { id: 'new-key-same-room', text: 'Generate a new key; the requested room and dates will identify the same booking.', reason: 'The stated deduplication contract identifies the operation by key, not room or date.' },
        { id: 'same-booking-key', text: 'Replay as documented with the original key and record the returned booking outcome.', reason: 'The persistent key is what lets the receiver return the prior result rather than book twice.' },
        { id: 'assume-booked', text: 'Skip the replay and mark the reservation confirmed because deduplication is enabled.', reason: 'The capability does not prove either the first operation or its response succeeded.' },
      ] },
    ],
  },
] satisfies readonly GuidedLessonSpec[];
