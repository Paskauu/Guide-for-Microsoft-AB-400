import type { GuidedLessonSpec } from './guided-types';

export const guidedM02 = [
  {
    lessonId: "M02.L01", title: "Keep an incomplete submission in Draft", topic: "Power Platform architecture and security",
    lead: "Maya can save an incomplete draft, but no caller can submit it without a justification.",
    steps: [
      { id: "see-submit-draft", title: "Keep an incomplete submission in Draft", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Maya saves PR-1042 while the justification is blank. That is allowed. She then tries to submit it; both the form and a second app must leave it in Draft. Only after Maya supplies the reason can a valid submission reach Pending approval and ask Leon to decide.</p>" },
      { id: "submit-draft-rule", title: "Name the attempt and what the caller can observe", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="submit-draft-rule-observable" tabindex="-1"><strong>Name the attempt and what the caller can observe.</strong> Rather than say “make submission reliable,” say “a submission without a justification is rejected and the request stays Draft, even from a second client.” An observable requirement tells you what action and resulting state to test.</p>
<p id="submit-draft-rule-timing" tabindex="-1"><strong>Reject the change before it becomes effective.</strong> A check that must keep PR-1042 in Draft belongs on the submission path and must finish before acceptance. This is synchronous validation. A later flow can report or repair a problem, but it cannot have prevented a save that already happened.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Write a testable requirement, then read what a coordinator can prove about an earlier save.</p>" },
    ],
    worked: { kind: "sequence", label: "PR-1042 submission", title: "When each check matters",
      items: [
        { label: "Save draft", detail: "Keep the incomplete record so Maya can finish it later." },
        { label: "Submit without a reason", detail: "The service rejects the submission; the row stays Draft." },
        { label: "Submit with a reason", detail: "The accepted submission can start the later approval work." },
      ],
    },
    result: "There is no approval request from the rejected attempt. A successful save of an incomplete draft is not a successful submission.",
    practice: [
      { questionId: "M02.L01.Q01", ruleAnchor: "submit-draft-rule-observable" },
      { questionId: "M02.L01.Q02", ruleAnchor: "submit-draft-rule-timing" },
    ],
    reviews: [
      {
        id: "recall-m02-l01-observable", practiceId: "M02.L01.Q01",
        prompt: "An expense team asks for “robust submission.” Drafts may omit receipts, but submitting an expense without a receipt must not change its status. Which acceptance test makes the rule observable?",
        correctOption: "missing-receipt", options: [
          { id: "happy-path", text: "Submit a complete expense and check the success toast.", reason: "It does not test what happens to a submission missing the receipt." },
          { id: "missing-receipt", text: "Submit without a receipt through a second client; expect rejection and verify that the expense is still Draft.", reason: "It verifies the attempted action, the outcome, and the persisted state without relying on one screen." },
          { id: "flagging", text: "Hide Submit on the expense form when the receipt is blank.", reason: "That checks one screen, not the result if another client calls submit." },
        ],
      },
      {
        id: "recall-m02-l01-timing", practiceId: "M02.L01.Q02",
        prompt: "A repair service saves an invalid part change. A nightly job notices it and reopens the ticket. What did the job accomplish?",
        correctOption: "later-recovery", options: [
          { id: "blocked-write", text: "It blocked the original change because the ticket is now open.", reason: "The original change was saved before the job ran." },
          { id: "never-ran", text: "It proved the original service call never ran.", reason: "The saved change is evidence the call did run." },
          { id: "later-recovery", text: "It recovered later; preventing the write would require a check before acceptance.", reason: "Reopening the ticket is a separate change from rejecting the original operation." },
        ],
      },
    ],
  },
  {
    lessonId: "M02.L02", title: "Show the request when Supplier is unavailable", topic: "Power Platform architecture and security",
    lead: "Open one purchase that depends on two services with different responsibilities.",
    steps: [
      { id: "see-supplier-outage", title: "Show the request when Supplier is unavailable", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Leon opens PR-1042. Dataverse returns its saved approval state. The supplier’s current details come from the purchasing system through a provider. The provider times out during this read; it never reports that the supplier is inactive.</p>" },
      { id: "supplier-outage-rule", title: "A failed fetch is not a fact about the supplier", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="supplier-outage-rule-source" tabindex="-1"><strong>A failed fetch is not a fact about the supplier.</strong> Preserve what Dataverse already returned and say which detail could not be fetched. A virtual table can present live external data without storing a local copy; when that external read fails, it tells you nothing about the supplier’s status.</p>
<p id="supplier-outage-rule-caller" tabindex="-1"><strong>Find out who made the call that was denied.</strong> Permission to read the Dataverse row does not grant permission to create an ERP order. Trace the connection and effective identity at the ERP write, then check that system’s permission for order creation.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Decide what to show during a supplier outage, then trace a denial on a different call.</p>" },
    ],
    worked: { kind: "sequence", label: "Access map", title: "Separate outcomes for separate calls",
      items: [
        { label: "Stored purchase", detail: "Read PR-1042 with the action’s Dataverse identity." },
        { label: "Live supplier", detail: "Try the provider and external system under their access contract." },
        { label: "External timeout", detail: "Show the saved request plus an unavailable supplier message." },
      ],
    },
    result: "Leon still sees the saved approval state, and the app leaves supplier activity unknown rather than writing “inactive.”",
    practice: [
      { questionId: "M02.L02.Q02", ruleAnchor: "supplier-outage-rule-source" },
      { questionId: "M02.L02.Q03", ruleAnchor: "supplier-outage-rule-caller" },
    ],
    reviews: [
      {
        id: "recall-m02-l02-source", practiceId: "M02.L02.Q02",
        prompt: "A booking page holds a saved appointment, but a live transit service cannot supply the latest bus timetable. What should the page show?",
        correctOption: "still-booked", options: [
          { id: "still-booked", text: "Show the appointment and report that live transit information is unavailable.", reason: "The timetable fetch cannot change or disprove the saved appointment." },
          { id: "cancelled", text: "Mark the appointment cancelled so users do not rely on the timetable.", reason: "An unavailable timetable says nothing about the appointment’s status." },
          { id: "hide-all", text: "Hide the appointment because both services must return before any information is trustworthy.", reason: "The saved appointment already came back from its own source." },
        ],
      },
      {
        id: "recall-m02-l02-caller", practiceId: "M02.L02.Q03",
        prompt: "A maintenance integration reads an incident from one service. A second service denies uploading the photo. Which evidence should support investigate first?",
        correctOption: "photo-caller", options: [
          { id: "incident-permission", text: "Whether the incident reader can read more incident rows.", reason: "A broader read grant in the first service will not explain a denied write in the second." },
          { id: "same-caller", text: "Whether both services have the same display name in the app.", reason: "Display labels do not identify the caller or its grants." },
          { id: "photo-caller", text: "The identity used for upload and its write permission at the photo service.", reason: "Access must be checked at the operation that actually failed." },
        ],
      },
    ],
  },
  {
    lessonId: "M02.L03", title: "Send a 1,000 purchase to a person", topic: "Power Platform architecture and security",
    lead: "Let an assistant suggest the category without letting it decide who approves.",
    steps: [
      { id: "see-approval-threshold", title: "Send a 1,000 purchase to a person", label: "Worked example", eyebrow: "Worked example",
        html: "<p>A revision pushes PR-1042 to exactly 1,000 in the currency used by the rule. The assistant suggests Office equipment. Policy says a person must review any request at 1,000 or above, so the submission service sends this request to Leon for review.</p>" },
      { id: "approval-threshold-rule", title: "Let the measured amount decide the route", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="approval-threshold-rule-policy" tabindex="-1"><strong>Let the measured amount decide the route.</strong> Compare the amount to the configured threshold in the right currency; let the agent suggest a category from text, not change the policy route. A rule that repeats the same decision on the same inputs is deterministic.</p>
<p id="approval-threshold-rule-unavailable" tabindex="-1"><strong>Say when the policy cannot be checked.</strong> If the authorized tool cannot retrieve current policy, say what is unavailable and use the defined escalation path. Do not make up a precise approval outcome from the prompt or from an earlier suggestion.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Assign the threshold and classification to the right places, then respond when policy evidence is missing.</p>" },
    ],
    worked: { kind: "sequence", label: "Policy at 1,000", title: "From description to authorized review",
      items: [
        { label: "Description", detail: "Extra equipment brings PR-1042 to 1,000." },
        { label: "Suggestion", detail: "The assistant proposes a category from Maya’s description." },
        { label: "Service decision", detail: "1,000 qualifies for human review; the assignment is not approval." },
      ],
    },
    result: "The case goes to the reviewer no matter which category the assistant suggests. The request is not approved yet.",
    practice: [
      { questionId: "M02.Q08", ruleAnchor: "approval-threshold-rule-policy" },
      { questionId: "M02.L03.Q03", ruleAnchor: "approval-threshold-rule-unavailable" },
    ],
    reviews: [
      {
        id: "recall-m02-l03-policy", practiceId: "M02.Q08",
        prompt: "A returns assistant labels free-text complaints. Every refund of at least 200 needs supervisor review. A customer writes “routine return” on a refund of exactly 200. How should the process route it?",
        correctOption: "threshold-route", options: [
          { id: "let-label-route", text: "Skip review if the assistant labels it routine.", reason: "A language category does not override the numeric threshold." },
          { id: "threshold-route", text: "Route it to a supervisor by the amount, regardless of the suggested category.", reason: "The amount meets the boundary; the free-text label can be a separate suggestion." },
          { id: "wait-for-label", text: "Require the assistant to call it high priority before testing the amount.", reason: "The approval rule can run on the confirmed amount without a generated label." },
        ],
      },
      {
        id: "recall-m02-l03-unavailable", practiceId: "M02.L03.Q03",
        prompt: "A staffing assistant loses access to the current overtime policy while a manager asks whether a shift is allowed. What should it say?",
        correctOption: "state-gap", options: [
          { id: "state-gap", text: "Say current policy could not be checked and direct the manager to the authorized review path.", reason: "The assistant has no evidence to support a definite eligibility decision." },
          { id: "estimate", text: "Approve based on the most common rule it remembers.", reason: "A remembered rule may not be the current or applicable one." },
          { id: "reject", text: "Say the shift is prohibited because the lookup failed.", reason: "Failure to read a policy is not a denial under that policy." },
        ],
      },
    ],
  },
  {
    lessonId: "M02.L04", title: "Add one budget gauge to several forms", topic: "Power Platform architecture and security",
    lead: "Start with the form people already use and check which extension fits it.",
    steps: [
      { id: "see-budget-gauge", title: "Add one budget gauge to several forms", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Purchasing wants an interactive gauge on several existing request forms, including the one for PR-1042. The built-in controls do not provide the interaction. The team checks the required host capabilities and binds one reusable gauge to each form’s amount and limit.</p>" },
      { id: "budget-gauge-rule", title: "Use one control when existing screens need the same interaction", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="budget-gauge-rule-reuse" tabindex="-1"><strong>Use one control when existing screens need the same interaction.</strong> Keep the gauge on the supported forms and bind it to each form’s data. A reusable code control for this job can use Power Apps component framework (PCF); check the required field or dataset features in the actual host.</p>
<p id="budget-gauge-rule-conversation" tabindex="-1"><strong>Verify that the interface can display what the tool returns.</strong> A successful supplier-data response proves the tool returned data, not that the chosen conversation host can render or activate the card. Check the target host’s supported protocol and run the interaction there; a working Model Context Protocol (MCP) call alone is not a UI test.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Pick a reusable form control and evaluate what a successful tool call proves in a conversation.</p>" },
    ],
    worked: { kind: "sequence", label: "Interface choices", title: "Match the extension to its surface",
      items: [
        { label: "One form event", detail: "Use a supported rule or script when only that form behavior needs to change." },
        { label: "Gauge on several forms", detail: "Use a reusable component; each form gives it the relevant values." },
        { label: "Different host", detail: "Verify that host’s own controls and interaction contract before moving the design." },
      ],
    },
    result: "Users stay on their current forms. The team maintains the gauge once rather than shipping a replacement app.",
    practice: [
      { questionId: "M02.L04.Q01", ruleAnchor: "budget-gauge-rule-reuse" },
      { questionId: "M02.L04.Q03", ruleAnchor: "budget-gauge-rule-conversation" },
    ],
    reviews: [
      {
        id: "recall-m02-l04-reuse", practiceId: "M02.L04.Q01",
        prompt: "Three supported inspection forms need the same interactive severity meter. Built-in controls do not provide it. The team wants one maintained implementation without moving inspectors to a new app. What fits?",
        correctOption: "reuse-meter", options: [
          { id: "three-scripts", text: "Copy a different script and meter into each form.", reason: "That creates three implementations to update." },
          { id: "new-app", text: "Replace the inspection app solely to add the meter.", reason: "It moves all inspectors even though a supported reusable control can work in place." },
          { id: "reuse-meter", text: "Build one supported PCF control and bind it to the severity on each form.", reason: "One component owns the interaction and each existing form supplies its data." },
        ],
      },
      {
        id: "recall-m02-l04-conversation", practiceId: "M02.L04.Q03",
        prompt: "A maintenance agent can fetch the repair estimate JSON. The designer wants a card with a Reschedule button in the chat client. What remains to be proven?",
        correctOption: "host-check", options: [
          { id: "data-proves", text: "Nothing; the successful JSON response proves the card works.", reason: "Fetching values does not render or wire up a button." },
          { id: "host-check", text: "The target chat client can render the card and handle the Reschedule action.", reason: "The data response and host interaction are separate contracts." },
          { id: "same-ui", text: "Only that another chat client can display a similar card.", reason: "A different host may support a different interaction protocol." },
        ],
      },
    ],
  },
  {
    lessonId: "M02.L05", title: "Wait for an order number before calling it placed", topic: "Power Platform architecture and security",
    lead: "Read the reply for PR-1042 without confusing acceptance with a completed purchase.",
    steps: [
      { id: "see-erp-accepted", title: "Wait for an order number before calling it placed", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Leon has approved PR-1042. Purchasing sends submission SUB-1042-A. The ERP says “accepted for processing” without an order number. The caller records a pending confirmation and keeps the original submission ID so purchasing can resolve it later.</p>" },
      { id: "erp-accepted-rule", title: "Call it pending until the order is confirmed", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="erp-accepted-rule-accepted" tabindex="-1"><strong>Call it pending until the order is confirmed.</strong> An “accepted for processing” reply acknowledges the submission, but does not prove the ERP created an order. Keep the accepted and confirmed states separate in the integration contract.</p>
<p id="erp-accepted-rule-overdue" tabindex="-1"><strong>Track the overdue submission, not the day’s total.</strong> Keep the same identifier from send to confirmation and compare its age to the agreed service window. A daily success count can rise while SUB-1042-A remains unresolved; use a per-submission correlation ID to investigate it.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Classify the ERP reply and choose the signal that exposes a late result.</p>" },
    ],
    worked: { kind: "sequence", label: "PR-1042 order handoff", title: "What the caller knows over time",
      items: [
        { label: "Leon approves", detail: "The approval decision is recorded before calling the order system." },
        { label: "ERP accepts", detail: "No confirmed order number; keep SUB-1042-A pending." },
        { label: "Service window expires", detail: "Look up the original submission; flag PR-1042 if confirmation is overdue." },
      ],
    },
    result: "Purchasing can show Leon’s decision and an unconfirmed order separately. An eventual lookup must establish whether an order exists.",
    practice: [
      { questionId: "M02.L05.Q01", ruleAnchor: "erp-accepted-rule-accepted" },
      { questionId: "M02.L05.Q02", ruleAnchor: "erp-accepted-rule-overdue" },
    ],
    reviews: [
      {
        id: "recall-m02-l05-accepted", practiceId: "M02.L05.Q01",
        prompt: "A print service takes a poster job, returns a job ID and says Queued. The event team needs to know whether there is a physical poster ready. What status is justified?",
        correctOption: "pending-print", options: [
          { id: "pending-print", text: "Queued; verify completion using the returned job ID.", reason: "The ID identifies the submission, not a completed print." },
          { id: "poster-ready", text: "Ready; taking the job means the poster now exists.", reason: "The service can queue work without printing it." },
          { id: "print-failed", text: "Failed; a ready timestamp was not in the queued response.", reason: "A pending job has not necessarily failed." },
        ],
      },
      {
        id: "recall-m02-l05-overdue", practiceId: "M02.L05.Q02",
        prompt: "Overall dispatch success is up today, but one refrigerated shipment has no carrier confirmation past its deadline. What should monitoring surface?",
        correctOption: "shipment-age", options: [
          { id: "daily-average", text: "Today’s average successful dispatch rate only.", reason: "A healthy average can hide an overdue individual shipment." },
          { id: "last-ticket", text: "The most recently completed dispatch.", reason: "That dispatch may not be the one whose confirmation is missing." },
          { id: "shipment-age", text: "The unresolved shipment ID with its time since submission and expected deadline.", reason: "That is an actionable per-shipment signal of overdue confirmation." },
        ],
      },
    ],
  },
] satisfies readonly GuidedLessonSpec[];
