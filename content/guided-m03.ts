import type { GuidedLessonSpec } from './guided-types';

export const guidedM03 = [
  {
    lessonId: "M03.L03", title: "The bridge can read but cannot write", topic: "Dataverse APIs and client integration",
    lead: "Separate the proof of identity from the permission for the action that fails.",
    steps: [
      { id: "see-bridge-permission", title: "The bridge can read but cannot write", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The overnight PurchasingBridge obtains proof of its identity from Microsoft Entra ID. It uses that proof to read PR-1042 in Dataverse. Creating the Integration Event returns a specific missing-Create-privilege error.</p>" },
      { id: "bridge-permission-rule", title: "Grant the app access in each environment it actually calls", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="bridge-permission-rule-mapping" tabindex="-1"><strong>Grant the app access in each environment it actually calls.</strong> An app can acquire proof for one service and still lack a user record or permissions inside the intended Dataverse environment. A valid OAuth access token is not a substitute for an authorized application user in Purchasing-Production.</p>
<p id="bridge-permission-rule-create" tabindex="-1"><strong>Check the permission for the operation that failed.</strong> A successful read followed by a specific Create denial calls for checking the bridge’s effective roles and access scope for Integration Event creation in the target environment. It does not by itself call for replacing the token or granting broad administrator access.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Trace what happens in a second environment, then act on the evidence in the bridge’s create error.</p>" },
    ],
    worked: { kind: "sequence", label: "PurchasingBridge sign-in", title: "Trace the successful read to the denied write",
      items: [
        { label: "Microsoft Entra ID", detail: "Issues access evidence for the target service." },
        { label: "Dataverse read", detail: "The bridge can read PR-1042 in the current environment." },
        { label: "Dataverse create", detail: "The same identity cannot create the Integration Event." },
      ],
    },
    result: "Signing in worked for the read; a successful read is not evidence of permission to create a log entry.",
    practice: [
      { questionId: "M03.L03.Q02", ruleAnchor: "bridge-permission-rule-mapping" },
      { questionId: "M03.Q09", ruleAnchor: "bridge-permission-rule-create" },
    ],
    reviews: [
      {
        id: "recall-m03-l03-mapping", practiceId: "M03.L03.Q02",
        prompt: "An overnight library import works in a test Dataverse environment. It gets a valid token for the production target, but the production environment has no authorized application user for it. What must be in place?",
        correctOption: "target-user", options: [
          { id: "test-copy", text: "The test role alone, because it follows the app everywhere.", reason: "A Dataverse role assignment in one environment is not an authorization grant in another." },
          { id: "target-user", text: "An application user for this app in production with the permissions the import needs.", reason: "Token issuance identifies the app; the target environment still grants access to operations." },
          { id: "owner-session", text: "A permanently signed-in library manager instead of an application identity.", reason: "That substitutes a human context rather than authorizing the intended unattended actor." },
        ],
      },
      {
        id: "recall-m03-l03-create", practiceId: "M03.Q09",
        prompt: "A telemetry job reads a device record but is explicitly denied Create on its heartbeat-log table. What is the next targeted check?",
        correctOption: "log-create", options: [
          { id: "rotate-first", text: "Rotate its credential before looking at the denial.", reason: "The successful read and specific privilege error do not indicate a rejected credential." },
          { id: "broaden-read", text: "Increase its Read scope on devices.", reason: "Read on a device is not Create on a log table." },
          { id: "log-create", text: "Check the job’s effective Create privilege and scope for heartbeat logs in that environment.", reason: "This investigates the action and table named by the service." },
        ],
      },
    ],
  },
  {
    lessonId: "M03.L04", title: "Get the same purchase from different programs", topic: "Dataverse APIs and client integration",
    lead: "Match the client to the host while asking for the same row and the same two values.",
    steps: [
      { id: "see-two-values", title: "Get the same purchase from different programs", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The purchasing dashboard needs the saved name and amount for PR-1042: Office equipment and 840. Use an authorized client to name the row and ask for only those two values. These are different ways to make the same read, not three steps in one request.</p>" },
      { id: "two-values-rule", title: "Treat a missing amount as unknown, not zero", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="two-values-rule-missing" tabindex="-1"><strong>Treat a missing amount as unknown, not zero.</strong> Before approval, make sure the money value was requested and actually returned. In the C# example a null <code>Money?</code> from <code>GetAttributeValue</code> is not a zero-valued amount and must not silently satisfy a required input.</p>
<p id="two-values-rule-host" tabindex="-1"><strong>Choose a client for the program that will run it.</strong> A separate scheduled worker can use a supported Python SDK installation. Dataverse plug-ins run in the supported .NET server extension model; similar operations do not make a Python worker deployable as a plug-in.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Interpret a missing value in C#, then pick a runtime for a worker and a plug-in.</p>" },
    ],
    worked: { kind: "sequence", label: "Client choices", title: "Three ways to ask for the two values",
      items: [
        { label: "HTTP", detail: "Use the collection URL, row ID, and $select with ab_name and ab_total." },
        { label: "C#", detail: "Use the table logical name, row GUID, and a ColumnSet containing those two columns." },
        { label: "External Python worker", detail: "In a supported installation, use records.retrieve with the logical name, row ID, and the two-column selection." },
      ],
    },
    result: "The same saved version returns the same business values, although each client represents the result differently.",
    practice: [
      { questionId: "M03.L04.Q01", ruleAnchor: "two-values-rule-missing" },
      { questionId: "M03.L04.Q03", ruleAnchor: "two-values-rule-host" },
    ],
    reviews: [
      {
        id: "recall-m03-l04-missing", practiceId: "M03.L04.Q01",
        prompt: "A C# stock transfer reads a required Money replacement cost as null. A zero cost is valid only when explicitly stored. Can this transfer be priced at zero?",
        correctOption: "confirm-cost", options: [
          { id: "default-zero", text: "Yes; null and a zero amount have the same meaning.", reason: "No returned amount is not a known zero." },
          { id: "confirm-cost", text: "No; confirm the field was requested and has a value before using it.", reason: "Until you have a returned amount, you cannot assume a valid stored zero." },
          { id: "display-name", text: "Yes, if the item’s display name was retrieved.", reason: "A returned name gives no evidence about the cost." },
        ],
      },
      {
        id: "recall-m03-l04-host", practiceId: "M03.L04.Q03",
        prompt: "A team uses Python to send approved jobs overnight. Its new requirement is to reject an invalid change synchronously inside a Dataverse write. Where should it place the new extension?",
        correctOption: "server-dotnet", options: [
          { id: "server-dotnet", text: "Use a supported .NET plug-in for the write; keep the Python integration in its external host.", reason: "The scheduled worker and server extension have different execution contracts." },
          { id: "python-plugin", text: "Deploy the existing Python worker as a Dataverse plug-in.", reason: "Sharing an operation does not make that runtime supported inside Dataverse." },
          { id: "daily-reject", text: "Make the Python scheduler run once more after a write.", reason: "Later polling cannot reject a change before the write completes." },
        ],
      },
    ],
  },
  {
    lessonId: "M03.L05", title: "Wait for the read; verify the write", topic: "Dataverse APIs and client integration",
    lead: "Compare a request that can safely run again with an order that may already exist.",
    steps: [
      { id: "see-unknown-order", title: "Wait for the read; verify the write", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The bridge reads approved purchases and gets 429 with an eight-second wait instruction. The time and attempt budgets allow the wait, so it waits and gets the purchases on its next try. Later, the bridge sends an approved order and the reply times out.</p>" },
      { id: "unknown-order-rule", title: "Wait as instructed only if there is room for another try", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="unknown-order-rule-budget" tabindex="-1"><strong>Wait as instructed only if there is room for another try.</strong> For this safe read, use the service’s eight-second delay and check the attempt and elapsed-time budgets before retrying. <code>Retry-After</code> is timing guidance, not permission to exceed the caller’s limits.</p>
<p id="unknown-order-rule-reconcile" tabindex="-1"><strong>Find out what happened before repeating a write.</strong> A missing reply does not prove the ERP failed to create the order. Look it up by the original submission identity, or use the receiver’s agreed duplicate-prevention contract. If neither can resolve the outcome, escalate it instead of blindly creating again.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Pick the retry policy for the busy read and the next step for an order with no reply.</p>" },
    ],
    worked: { kind: "sequence", label: "Two failure paths", title: "What the next attempt might do",
      items: [
        { label: "Dataverse read", detail: "429 and Retry-After: 8; wait if another attempt fits both limits." },
        { label: "Repeat the read", detail: "No new order is created by listing approved purchases." },
        { label: "ERP write", detail: "The order might already exist; reconcile the original submission before resending." },
      ],
    },
    result: "The read can finish after a bounded retry; the order remains unconfirmed until the original submission is resolved.",
    practice: [
      { questionId: "M03.Q13", ruleAnchor: "unknown-order-rule-budget" },
      { questionId: "M03.Q14", ruleAnchor: "unknown-order-rule-reconcile" },
    ],
    reviews: [
      {
        id: "recall-m03-l05-budget", practiceId: "M03.Q13",
        prompt: "A service denies a read with Retry-After: 12. There are only five seconds left in the job’s elapsed-time budget. What should the downloader do?",
        correctOption: "end-budget", options: [
          { id: "short-delay", text: "Retry in five seconds because that fits the job budget.", reason: "That ignores the service’s requested wait." },
          { id: "end-budget", text: "Stop under the current budget and surface or defer the incomplete read.", reason: "Another attempt cannot fit both the service wait and the job limit." },
          { id: "twelve-more", text: "Make twelve additional attempts.", reason: "The header describes a delay, not the permitted number of requests." },
        ],
      },
      {
        id: "recall-m03-l05-reconcile", practiceId: "M03.Q14",
        prompt: "A label-purchase API times out after receiving a shipment. A duplicate label would be charged again. The receiver offers lookup by the original reference. What should the sender do?",
        correctOption: "look-up-ref", options: [
          { id: "new-ref", text: "Resend with a new reference so the request definitely runs.", reason: "A new reference may create a second billable label." },
          { id: "assume-cancel", text: "Assume the timeout cancelled the purchase.", reason: "The receiver may have committed before the reply was lost." },
          { id: "look-up-ref", text: "Look up the original reference and reconcile before deciding whether to resubmit.", reason: "The lookup can establish whether the first attempt already created the label." },
        ],
      },
    ],
  },
] satisfies readonly GuidedLessonSpec[];
