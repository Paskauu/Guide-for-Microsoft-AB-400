import type { GuidedLessonSpec } from './guided-types';

export const guidedM13 = [
  {
    lessonId: 'M13.L01', title: 'Look up one supplier', topic: 'Custom connector contracts',
    lead: 'A buyer enters SUP-208. Find what the read can show and what still needs a working service.',
    context: 'This is a prepared read, not a purchase approval or a call to a live supplier system.',
    steps: [
      { id: 'follow-the-supplier-read', title: 'Turn a supplier code into a status', label: 'Read the supplier example', eyebrow: 'Worked example', html: '<p>The buyer chooses GetSupplier and enters SUP-208. The prepared reply gives the same code and the status active. A missing supplier should get a not-found result instead of a blank active supplier.</p>' },
      { id: 'supplier-contract-rule', title: 'Separate the promised reply from the working service', label: 'Read the connector contract', eyebrow: 'Explanation', html: `<p id="optional-supplier-name" tabindex="-1"><strong>A field can be described without being required.</strong> The successful reply needs <code>supplierId</code> and <code>status</code>. If those are valid, an omitted <code>displayName</code> is allowed. OpenAPI records these expectations, including what goes in the address and what comes back.</p>
<p id="align-deployed-supplier-route" tabindex="-1"><strong>A saved description does not move a service.</strong> If the Azure Function adapter changes its public path, align the approved definition with the deployed address and reply, then verify the connector request under its intended connection. An import tests the description, not the deployed service or access.</p>` },
      { id: 'guided-practice', title: 'Read a partial reply and a changed route', label: 'Practice contract reading', eyebrow: 'Guided practice', html: '<p>First read the successful reply without a name. Then decide what to verify after the Function changes its public route.</p>' },
    ],
    worked: { kind: 'sequence', label: 'GetSupplier / SUP-208', title: 'From a definition to a service result', items: [
      { label: 'Reviewed definition', detail: 'Keep the approved file and revision from the service owner, Azure export or repository.' },
      { label: 'Connector operation', detail: 'GET fills SUP-208 into /api/suppliers/{supplierId} on the described host.' },
      { label: 'Connection', detail: 'The deployed service checks its own caller identity and permission.' },
      { label: 'Expected reply', detail: '200 reports SUP-208 as active; a missing supplier returns 404.' },
    ] },
    result: 'The prepared lookup returns SUP-208 as active. It changes no purchase state.',
    depth: { label: 'Check the fixture and adapter boundary', html: '<p>The technical lesson includes the full OpenAPI 2.0 fixture on a nonworking domain. Check the import path’s supported format and size. A Function or API front door must expose the matching public route and may translate ERP fields such as <code>vendor_code</code>.</p>' },
    practice: [
      { questionId: 'M13.L01.Q01', ruleAnchor: 'optional-supplier-name' },
      { questionId: 'M13.L01.Q02', ruleAnchor: 'align-deployed-supplier-route' },
    ],
    reviews: [
      { id: 'recall-m13-l01-meter', practiceId: 'M13.L01.Q01', correctOption: 'read-meter', prompt: 'A meter response requires meterId and reading. It describes a location nickname but does not require it. A 200 reply has both required fields and no nickname. What can the app conclude?', options: [
        { id: 'reject-meter', text: 'Reject the reply because all described fields must be present.', reason: 'The contract distinguishes described fields from the required list.' },
        { id: 'read-meter', text: 'The missing nickname is allowed; still check the required values.', reason: 'The reply supplies both required fields. Omitting an optional nickname does not waive the checks on them.' },
        { id: 'invent-meter', text: 'Fill the missing nickname and treat it as returned evidence.', reason: 'The service made no location claim; the app should not invent one.' },
      ] },
      { id: 'recall-m13-l01-locker', practiceId: 'M13.L01.Q02', correctOption: 'match-locker-route', prompt: 'Locker status calls return not found after an API front door moves from /lockers/{id} to /v2/lockers/{id}. The old definition still imports. What should the team verify?', options: [
        { id: 'change-label', text: 'Change the maker-facing action label to include v2.', reason: 'The label does not change the request path.' },
        { id: 'trust-import', text: 'Treat the successful import as proof and mark the lockers missing.', reason: 'Import did not call the new route; a bad route can mimic a missing locker.' },
        { id: 'match-locker-route', text: 'Align the definition with the deployed route and check real requests and replies under the intended connection.', reason: 'This checks that the saved contract and running service agree, using the caller that needs the lookup.' },
      ] },
    ],
  },
  {
    lessonId: 'M13.L02', title: 'Use the right sign-in for the supplier lookup', topic: 'Connector authentication and metadata',
    lead: 'Alice can sign in and still get a rejection. Follow what the supplier system checks before it shows SUP-208.',
    steps: [
      { id: 'follow-alice-supplier-sign-in', title: 'Try the supplier read with two connections', label: 'See the sign-in outcomes', eyebrow: 'Worked example', html: '<p>Alice enters SUP-208. Her first proof of sign-in is for another service, so the supplier system rejects it. With the right connection and supplier-read permission, she sees active. The separate submission is still denied.</p>' },
      { id: 'supplier-access-rule', title: 'Check who can call, then check what they can do', label: 'Separate sign-in from permission', eyebrow: 'Explanation', html: `<p id="token-for-supplier-resource" tabindex="-1"><strong>Proof meant for one service is not proof for another.</strong> In this OAuth connection, first check which service the token names as its intended recipient (its audience). When the backend accepts the proof of identity, it still checks whether that caller can read or submit. That second check is authorization.</p>
<p id="recheck-supplier-on-write" tabindex="-1"><strong>A choice shown yesterday is not permission to submit today.</strong> The supplier list helps Alice pick a code. At submission the service must recheck current supplier status, caller permission and purchase rules. A supplier can go on hold after the list was shown.</p>` },
      { id: 'guided-practice', title: 'Diagnose the rejected lookup and a stale choice', label: 'Practice connector access checks', eyebrow: 'Guided practice', html: '<p>Locate the boundary that rejects a token for the wrong service. Then decide what to check when a listed supplier goes on hold.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Alice / SUP-208', title: 'Trace input, identity and permission', items: [
      { label: 'Shown to the maker', detail: 'The friendly supplier name helps Alice choose; the value sent is SUP-208.' },
      { label: 'Wrong recipient', detail: 'A valid token for a different service fails here.' },
      { label: 'Accepted identity', detail: 'The matching connection lets the backend check Alice’s supplier-read access.' },
      { label: 'Different operation', detail: 'Read returns active; submission has its own access and business checks.' },
    ] },
    result: 'Alice sees active only through the allowed read. No purchase is submitted.',
    depth: { label: 'Read the maker-facing metadata', html: '<p>Keep the wire parameter <code>supplierId</code>. Use <code>x-ms-summary</code> and a description to explain the expected code, and let <code>x-ms-dynamic-values</code> show names while sending codes. Visibility, a default, and the choice list grant no backend permission.</p>' },
    practice: [
      { questionId: 'M13.L02.Q01', ruleAnchor: 'token-for-supplier-resource' },
      { questionId: 'M13.L02.Q03', ruleAnchor: 'recheck-supplier-on-write' },
    ],
    reviews: [
      { id: 'recall-m13-l02-timesheet', practiceId: 'M13.L02.Q01', correctOption: 'check-timesheet-audience', prompt: 'A payroll connector can open the staff directory, but its first timesheet call uses a directory token and is rejected. Which check distinguishes this from a missing timesheet role?', options: [
        { id: 'check-timesheet-audience', text: 'Verify which service the token is for and what the timesheet API accepts.', reason: 'The correct recipient must be established before interpreting the call as an operation-permission decision.' },
        { id: 'grant-timesheet-role', text: 'Ask for a wider timesheet role before checking the token.', reason: 'A broader role does not make a directory token valid for this service.' },
        { id: 'reuse-directory', text: 'Reuse the token because the directory accepted the same worker.', reason: 'Acceptance by one resource does not establish acceptance by another.' },
      ] },
      { id: 'recall-m13-l02-loading-bay', practiceId: 'M13.L02.Q03', correctOption: 'check-bay-now', prompt: 'A dispatcher picks an available loading bay. Before the truck booking is saved, maintenance closes the bay. What should the booking service do?', options: [
        { id: 'trust-bay-list', text: 'Book the bay because it appeared in the dispatcher’s choice list.', reason: 'The list reflects the earlier read, not availability at write time.' },
        { id: 'check-bay-now', text: 'Check current availability and caller permission before accepting the booking.', reason: 'Only the write path can evaluate the current state and enforce the booking rule.' },
        { id: 'hide-bay-label', text: 'Hide the bay label in the app and let the write proceed.', reason: 'Changing presentation does not protect bookings from stale values or other callers.' },
      ] },
    ],
  },
  {
    lessonId: 'M13.L03', title: 'Send the lookup to the new supplier address', topic: 'Connector policy scope',
    lead: 'Keep the buyer’s GetSupplier action. Change the address and version that reach the supplier system.',
    steps: [
      { id: 'trace-the-supplier-request', title: 'Move the supplier request without changing the action', label: 'Compare the two requests', eyebrow: 'Worked example', html: '<p>The buyer still picks GetSupplier and types SUP-208. The host is the same, but the request must use the new vendor path and carry the new version value before the backend handles it.</p>' },
      { id: 'supplier-request-policy-rule', title: 'Change the outgoing value and constrain the change', label: 'Choose a request policy', eyebrow: 'Explanation', html: `<p id="replace-request-version" tabindex="-1"><strong>Replace the old value before the service reads it.</strong> Set the header on Request, not Response. Choose override to replace <code>training-v1</code> with <code>training-v2</code>; skip could keep the old value and append could produce two values. A connector policy is a configured change to the message.</p>
<p id="scope-supplier-policy" tabindex="-1"><strong>Keep the supplier rule on the supplier action.</strong> This Route Request template changes a relative path on the same host. Scope it to GetSupplier, then check both that read and SubmitPurchaseRequest. A passing read would not catch a write accidentally sent to the vendor path.</p>` },
      { id: 'guided-practice', title: 'Replace an old version and protect the submission route', label: 'Practice request changes', eyebrow: 'Guided practice', html: '<p>Choose what happens when a version header already exists. Then fix the scope of a route policy that also affects submission.</p>' },
    ],
    worked: { kind: 'comparison', label: 'GetSupplier on erp.example.invalid', title: 'Same operation, different outgoing request', reference: 'Prepared request trace; verify saved template behavior on the target host.', rows: [
      { label: 'GET path', before: '/api/suppliers/SUP-208', after: '/erp/v2/vendors/SUP-208' },
      { label: 'X-ERP-Version', before: 'training-v1 in the variation', after: 'training-v2 only' },
      { label: 'SubmitPurchaseRequest', before: 'Purchase path', after: 'Same purchase path' },
    ] },
    result: 'In the prepared trace, only the supplier lookup uses the new path and version. The submission path stays unchanged.',
    depth: { label: 'Check ordering and when a template is not enough', html: '<p>If one policy reads a header another sets, verify the actual execution order. A documented template may handle a path or header while a branching mapping such as <code>A</code> → active, <code>H</code> → hold and explicit failure for unknown values may need code.</p>' },
    practice: [
      { questionId: 'M13.L03.Q01', ruleAnchor: 'replace-request-version' },
      { questionId: 'M13.Q09', ruleAnchor: 'scope-supplier-policy' },
    ],
    reviews: [
      { id: 'recall-m13-l03-warehouse-region', practiceId: 'M13.L03.Q01', correctOption: 'replace-region', prompt: 'A warehouse API accepts one request header for region. The old East value is already present, but the reviewed read must send West only. How should the connector change it?', options: [
        { id: 'append-region', text: 'Append West to the request header.', reason: 'That can send both regions rather than the single value required.' },
        { id: 'replace-region', text: 'Override the header on the outgoing request for that read.', reason: 'The replacement must happen before the service routes the call.' },
        { id: 'rewrite-reply', text: 'Correct the header on the response.', reason: 'That cannot change what the service saw when it handled the request.' },
      ] },
      { id: 'recall-m13-l03-tracking-path', practiceId: 'M13.Q09', correctOption: 'limit-tracking-route', prompt: 'A tracking lookup moves to a new path. The tracking check passes, but the cancellation call now goes to the tracking path too. What is the targeted correction?', options: [
        { id: 'limit-tracking-route', text: 'Apply the route policy only to tracking and verify both tracking and cancellation paths.', reason: 'The scope is the demonstrated defect; the adjacent write is the useful regression check.' },
        { id: 'use-route-for-all', text: 'Keep one route for all operations so both use the same host.', reason: 'A shared host does not make a read route valid for a cancellation.' },
        { id: 'repeat-tracking', text: 'Repeat the tracking check with more sample IDs.', reason: 'More passing reads would not show what happens to cancellation.' },
      ] },
    ],
  },
  {
    lessonId: 'M13.L04', title: 'Keep an invalid code distinct from a missing supplier', topic: 'Azure Function adapters and connector code',
    lead: 'Try BAD, SUP-209 and SUP-208. Each result tells the caller something different.',
    steps: [
      { id: 'read-the-three-supplier-replies', title: 'Follow three replies for one lookup', label: 'See validation and lookup', eyebrow: 'Worked example', html: '<p>BAD fails the code check before any lookup. SUP-209 has the right shape but is absent. SUP-208 is found; its source value A becomes active for the buyer. Do not use a successful blank reply for a failed read.</p>' },
      { id: 'supplier-adapter-rule', title: 'Check the input and branch on the reply', label: 'Separate validation, lookup and mapping', eyebrow: 'Explanation', html: `<p id="validate-before-supplier-lookup" tabindex="-1"><strong>A bad code and a missing row are different results.</strong> A Function adapter checks the route input first and returns 400 for BAD. A valid SUP-209 reaches lookup and gets 404. A found supplier returns 200 with the declared JSON fields.</p>
<p id="map-only-successful-replies" tabindex="-1"><strong>Do not read a denial as a supplier record.</strong> The connector script forwards the request, checks the HTTP outcome and returns the failed reply as a failure. Only the successful branch reads <code>vendor_code</code> and <code>lifecycle</code> and returns the mapped fields.</p>` },
      { id: 'guided-practice', title: 'Keep errors meaningful in either host', label: 'Practice the reply branches', eyebrow: 'Guided practice', html: '<p>Choose replies for malformed and absent suppliers. Then explain why the connector does not try to parse a supplier after a denial.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Prepared supplier read and response trace', title: 'Choose a branch before mapping', items: [
      { label: 'Validate in the adapter', detail: 'BAD → 400 before lookup; SUP-209 → 404 after lookup.' },
      { label: 'Check outcome in connector code', detail: 'The example script handles GetSupplier and does not map a failed response.' },
      { label: 'Map a successful body', detail: 'SUP-208 and A become supplierId SUP-208 and status active; H maps to hold.' },
      { label: 'Handle unknown values', detail: 'Return the explicit upstream-data failure rather than assume active.' },
    ] },
    result: 'Only the found, successfully mapped record is shown as active. An invalid input, missing row and denial remain distinguishable.',
    depth: { label: 'Compare the two code contracts', html: '<p>An Azure Function has its own trigger and deployment. Connector C# uses <code>Script : ScriptBase</code>, the <code>ExecuteAsync</code> entry point and <code>Context.SendAsync</code> to forward here. An awaited result is still subject to the actual host limits; the technical reader retains the dated timeout notes.</p>' },
    practice: [
      { questionId: 'M13.L04.Q03', ruleAnchor: 'validate-before-supplier-lookup' },
      { questionId: 'M13.L04.Q02', ruleAnchor: 'map-only-successful-replies' },
    ],
    reviews: [
      { id: 'recall-m13-l04-parcel', practiceId: 'M13.L04.Q03', correctOption: 'separate-parcel-errors', prompt: 'An adapter requires an eight-digit parcel code. One caller sends letters; another sends eight digits for a parcel absent from the fixture. Its contract distinguishes 400 and 404. What should it return?', options: [
        { id: 'one-missing-result', text: 'Return 404 for both because neither finds a parcel.', reason: 'The first input is outside the contract and should not reach the lookup.' },
        { id: 'blank-parcels', text: 'Return 200 and an empty parcel object for each.', reason: 'An empty success hides whether the caller supplied a usable code or the record is missing.' },
        { id: 'separate-parcel-errors', text: 'Return 400 before lookup for the letters and 404 after lookup for the absent parcel.', reason: 'The two stages have different evidence and different declared errors.' },
      ] },
      { id: 'recall-m13-l04-room-denial', practiceId: 'M13.L04.Q02', correctOption: 'preserve-room-denial', prompt: 'A booking connector normally maps a successful room payload to an availability card. The service returns access denied with an error body. What should the mapping do?', options: [
        { id: 'parse-room-anyway', text: 'Parse the error as room data and use default availability.', reason: 'A denial supplies no availability facts.' },
        { id: 'preserve-room-denial', text: 'Keep the denial in the error path and skip the success mapping.', reason: 'The caller needs a truthful permission outcome, not a fabricated room card.' },
        { id: 'show-room-missing', text: 'Convert the denial into room not found.', reason: 'The service did not establish whether the room exists.' },
      ] },
    ],
  },
  {
    lessonId: 'M13.L05', title: 'Read supplier status without creating a draft', topic: 'Model Context Protocol tools',
    lead: 'Alice wants to know whether SUP-208 is active. Follow the tool that can answer and the checks on a separate write.',
    steps: [
      { id: 'follow-the-permitted-tool-read', title: 'Answer the supplier question without writing', label: 'Follow the permitted read', eyebrow: 'Worked example', html: '<p>Alice asks whether SUP-208 is active. The assistant reads the permitted result and answers active. It can discover the draft-preparation action, but Alice is denied if she calls it without the required permission.</p>' },
      { id: 'supplier-tool-permission-rule', title: 'Separate the list of tools from permission to act', label: 'Check tool and write authority', eyebrow: 'Explanation', html: `<p id="tool-list-is-not-access" tabindex="-1"><strong>Seeing an action is not being allowed to run it.</strong> The client discovers <code>readSupplier</code> and <code>preparePurchaseForHumanReview</code> through Model Context Protocol (MCP). The server validates each call’s input shape, and the service checks the caller and the specific operation.</p>
<p id="verify-draft-confirmation" tabindex="-1"><strong>A proposed YES is not evidence that a person said yes.</strong> In this case, draft creation needs actual confirmation for the request, actor and current version. The governed write path checks the confirmation’s scope and expiry in addition to normal permission. A model-written Boolean cannot supply that evidence.</p>` },
      { id: 'guided-practice', title: 'Interpret a denied write and check confirmation', label: 'Practice tool authority', eyebrow: 'Guided practice', html: '<p>Explain why the draft tool can appear but deny Alice. Then decide what a write service would need instead of a model-supplied confirmation flag.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Alice’s tool call', title: 'Follow the proposed call to its recorded effect', items: [
      { label: 'Intention', detail: 'Alice asks for the supplier’s current status, not a draft.' },
      { label: 'Client and server', detail: 'The client proposes readSupplier for SUP-208; the server validates the named input.' },
      { label: 'Service authority', detail: 'The read is permitted. A draft is a separate operation requiring permission and, here, actual confirmation.' },
      { label: 'Result', detail: 'Report active and leave PR-1042 unchanged.' },
    ] },
    result: 'Alice has supplier evidence for her question. Discovering the draft tool neither creates a draft nor authorizes one.',
    depth: { label: 'Inspect the exact tool contract', html: '<p>The technical schema requires a <code>supplierId</code> string and forbids extra fields. For current Dataverse tools distinguish the documented metadata and data search operations. Importing a custom connector does not by itself expose an MCP server or define its tool mapping.</p>' },
    practice: [
      { questionId: 'M13.L05.Q02', ruleAnchor: 'tool-list-is-not-access' },
      { questionId: 'M13.Q15', ruleAnchor: 'verify-draft-confirmation' },
    ],
    reviews: [
      { id: 'recall-m13-l05-inventory-freeze', practiceId: 'M13.L05.Q02', correctOption: 'expect-freeze-denial', prompt: 'A stock assistant lists both readStock and freezeBin. An observer can read a bin but receives a denial when trying to freeze it. Which conclusion fits?', options: [
        { id: 'expect-freeze-denial', text: 'Discovery and the allowed read do not grant authority to freeze the bin.', reason: 'The write is subject to its own server and backend permission checks.' },
        { id: 'treat-list-as-grant', text: 'The listing grants the permission, so the service should accept the freeze.', reason: 'A tool description advertises a contract, not a caller-specific grant.' },
        { id: 'treat-read-as-freeze', text: 'The read is close enough to a freeze to report the bin as frozen.', reason: 'The only successful operation was a read.' },
      ] },
      { id: 'recall-m13-l05-courier-address', practiceId: 'M13.Q15', correctOption: 'renew-address-confirmation', prompt: 'A customer confirmed a delivery change. The address was edited afterward and the model still sends confirmed: true. What should the courier change service require?', options: [
        { id: 'trust-chat-summary', text: 'Accept the flag if the model can summarize the conversation.', reason: 'A summary does not bind a human confirmation to the edited operation.' },
        { id: 'renew-address-confirmation', text: 'Require a verified confirmation for the current address version and caller, along with ordinary permissions.', reason: 'Confirmation for the previous effect does not authorize a different one.' },
        { id: 'transfer-confirmation', text: 'Reuse the old confirmation because the delivery number stayed the same.', reason: 'The same delivery reference does not mean the intended change stayed the same.' },
      ] },
    ],
  },
] satisfies readonly GuidedLessonSpec[];
