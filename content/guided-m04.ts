import type { GuidedLessonSpec } from './guided-types';

export const guidedM04 = [
  {
    lessonId: "M04.L01", title: "Read 840 as a number before routing", topic: "Cloud flows and Copilot Studio workflows",
    lead: "Follow the amount from trigger input to the decision on extra review.",
    steps: [
      { id: "see-numeric-total", title: "Read 840 as a number before routing", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The flow gets PR-1042 with the text “840.00”. The example calls for extra review at 1,000 USD or more. Convert the text to a number first, then compare it to the threshold. A missing amount is not the same as an amount below the threshold.</p>" },
      { id: "numeric-total-rule", title: "Compare two numbers, not a number and its display text", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="numeric-total-rule-compare" tabindex="-1"><strong>Compare two numbers, not a number and its display text.</strong> Convert the documented amount text to 840, then test whether it meets or exceeds 1,000. The flow uses <code>float</code> for the numeric conversion and <code>greaterOrEquals</code> to include the threshold itself.</p>
<p id="numeric-total-rule-required" tabindex="-1"><strong>Check that required information exists before using it.</strong> If the trigger leaves out requestId, a safe lookup may return nothing without an error. Null-safe access avoids a property-access error; it is not validation of the required request ID.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Trace the conversion and comparison, then decide how to handle a required value that is absent.</p>" },
    ],
    worked: { kind: "sequence", label: "Sample flow values", title: "How the extra-review condition evaluates",
      items: [
        { label: "Trigger value", detail: "totalText contains the string “840.00”." },
        { label: "Compose_Total", detail: "Converting valid numeric text gives the number 840." },
        { label: "Condition", detail: "840 is below 1,000; this rule does not add another review." },
      ],
    },
    result: "The extra-review condition returns false for this input. It has not approved the purchase.",
    practice: [
      { questionId: "M04.L01.Q02", ruleAnchor: "numeric-total-rule-compare" },
      { questionId: "M04.L01.Q01", ruleAnchor: "numeric-total-rule-required" },
    ],
    reviews: [
      {
        id: "recall-m04-l01-compare", practiceId: "M04.L01.Q02",
        prompt: "A freight flow receives the text “125.00” for weight. The rule sends loads of at least 125 kg for manual handling. Assuming valid input in kg, what should the flow do?",
        correctOption: "convert-and-route", options: [
          { id: "not-greater", text: "Skip manual handling because the value is not greater than 125.", reason: "The rule includes equality." },
          { id: "convert-and-route", text: "Convert the text to numeric 125 and send it for manual handling.", reason: "The numeric value equals the inclusive threshold." },
          { id: "match-string", text: "Route only when the text is exactly “125”.", reason: "The formatting of equivalent input does not decide which side of the numeric threshold it is on." },
        ],
      },
      {
        id: "recall-m04-l01-required", practiceId: "M04.L01.Q01",
        prompt: "A repair webhook omits assetId. The flow’s safe property lookup succeeds without raising an error, and assetId is mandatory. What should the flow do?",
        correctOption: "missing-input", options: [
          { id: "run-loose", text: "Continue without the asset because the lookup did not fail.", reason: "A null-safe lookup does not fulfill a required field." },
          { id: "invent-asset", text: "Substitute the most recent asset and start the repair.", reason: "A fallback value could send someone to the wrong asset." },
          { id: "missing-input", text: "Handle the missing required ID before invoking the repair action.", reason: "An absent input must be made visible rather than treated as ready to use." },
        ],
      },
    ],
  },
  {
    lessonId: "M04.L02", title: "A rejected purchase never sends an order", topic: "Cloud flows and Copilot Studio workflows",
    lead: "Read which branch actually ran before interpreting a missing ERP response.",
    steps: [
      { id: "see-approval-branches", title: "A rejected purchase never sends an order", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Leon rejects PR-1042. The flow records the rejection and the order step is skipped. Compare that with a different run: Leon approves, the order request times out, and the failure log is written successfully.</p>" },
      { id: "approval-branches-rule", title: "Read “skipped” as “this action did not run.”", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="approval-branches-rule-skipped" tabindex="-1"><strong>Read “skipped” as “this action did not run.”</strong> The approval branch determines whether the flow invokes the order system. If the rejection path skips the submission scope, there is no send from that step in this run; it does not establish an outage.</p>
<p id="approval-branches-rule-log" tabindex="-1"><strong>A successful error log is not a successful order.</strong> The failure handler can record a timeout through its run-after configuration. That proves logging worked, not that the ERP created or cancelled the order. Inspect the actual send and reconcile the unresolved result.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Interpret the skipped action on rejection and the successful error log after a timed-out submission.</p>" },
    ],
    worked: { kind: "sequence", label: "PR-1042 flow history", title: "Two paths with no confirmed order",
      items: [
        { label: "Rejected", detail: "Record rejection; no order step ran." },
        { label: "Approved, then timeout", detail: "The order request ran, but the flow did not receive confirmation." },
        { label: "Failure log succeeded", detail: "The handler captured the problem; it did not verify or undo an order." },
      ],
    },
    result: "A skipped send and a timed-out send are different evidence. Neither says an order was created.",
    practice: [
      { questionId: "M04.Q06", ruleAnchor: "approval-branches-rule-skipped" },
      { questionId: "M04.L02.Q02", ruleAnchor: "approval-branches-rule-log" },
    ],
    reviews: [
      {
        id: "recall-m04-l02-skipped", practiceId: "M04.Q06",
        prompt: "A mail-merge flow skips the send action because the recipient opted out. What can the run record establish?",
        correctOption: "no-send", options: [
          { id: "no-send", text: "The send action was not invoked in this run.", reason: "The branch deliberately bypassed the send." },
          { id: "service-down", text: "The mail service refused the outgoing message.", reason: "The flow never called the service in this path." },
          { id: "global-none", text: "No other run could have sent a message to this person.", reason: "This trace describes a single run, not all possible sends." },
        ],
      },
      {
        id: "recall-m04-l02-log", practiceId: "M04.L02.Q02",
        prompt: "A maintenance flow calls a booking service. The call times out and logging succeeds. The supervisor wants to report whether the technician is booked. What should they report?",
        correctOption: "booking-unknown", options: [
          { id: "booking-success", text: "Booked, because the last activity succeeded.", reason: "That was the log writer, not confirmation from the booking service." },
          { id: "booking-cancelled", text: "Not booked, because a timeout undoes the remote booking.", reason: "The booking may have been accepted before the timeout." },
          { id: "booking-unknown", text: "Booking unconfirmed; use the correlated request to check the booking service.", reason: "The error log documents the timeout; reconciliation establishes the actual business outcome." },
        ],
      },
    ],
  },
  {
    lessonId: "M04.L03", title: "Start the flow for approval, not a title edit", topic: "Cloud flows and Copilot Studio workflows",
    lead: "See which purchase updates count as events worth starting a run for.",
    steps: [
      { id: "see-approval-trigger", title: "Start the flow for approval, not a title edit", label: "Worked example", eyebrow: "Worked example",
        html: "<p>A title-only correction to PR-1042 does not start the submission flow. An update including the approval column with the resulting state Approved qualifies. After a send, the flow changes only Integration Status and should not trigger its own approval path.</p>" },
      { id: "approval-trigger-rule", title: "Listen for the column the approval decision actually writes", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="approval-trigger-rule-column" tabindex="-1"><strong>Listen for the column the approval decision actually writes.</strong> Put the approval column in Select columns and keep the flow’s Integration Status write out. The trigger tests column inclusion, not whether the selected value really changed; even an unchanged approval value can qualify if it was included.</p>
<p id="approval-trigger-rule-predicate" tabindex="-1"><strong>Enter just the condition that must be true.</strong> The Dataverse trigger’s Filter rows box expects a predicate, not a full API query parameter: enter <code>ab_approvalstate eq 100000001</code> for this example, without <code>$filter=</code>. Verify the value for the actual environment; the sample code is fictional.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Prevent a status-only self-trigger and correct the state predicate without changing its meaning.</p>" },
    ],
    worked: { kind: "sequence", label: "Dataverse Update events", title: "Check both the included columns and resulting state",
      items: [
        { label: "Title correction", detail: "No approval column in the update; no run starts." },
        { label: "Approval change", detail: "Approval column included and current state Approved; the event qualifies." },
        { label: "Flow writes Integration Status", detail: "No approval column in this status-only update; no new approval run." },
      ],
    },
    result: "The approval path ignores updates that omit the approval column. A qualifying event is not proof that the order has not already been sent.",
    practice: [
      { questionId: "M04.L03.Q01", ruleAnchor: "approval-trigger-rule-column" },
      { questionId: "M04.L03.Q02", ruleAnchor: "approval-trigger-rule-predicate" },
    ],
    reviews: [
      {
        id: "recall-m04-l03-column", practiceId: "M04.L03.Q01",
        prompt: "A repair flow watches updates that include Inspection State. At the end it writes only Dispatch Note. How should the maker prevent that final update from re-entering the same path?",
        correctOption: "exclude-note", options: [
          { id: "exclude-note", text: "Leave Dispatch Note out of Select columns for the inspection path.", reason: "The flow’s own update then does not include a watched column." },
          { id: "include-note", text: "Watch Dispatch Note as well and rely on Inspection State still being Passed.", reason: "The state still being Passed can let that second run through." },
          { id: "one-run", text: "Set concurrency to one and watch every column.", reason: "Serial runs can still include repeats; that does not filter the write." },
        ],
      },
      {
        id: "recall-m04-l03-predicate", practiceId: "M04.L03.Q02",
        prompt: "A ticket team moves a tested query fragment into the Dataverse trigger’s Filter rows field. Which text fits, assuming the field name and value are correct?",
        correctOption: "predicate-only", options: [
          { id: "query-fragment", text: "?$filter=triagelevel eq 2", reason: "The leading question mark and parameter name belong in a URL, not the field." },
          { id: "predicate-only", text: "triagelevel eq 2", reason: "The box takes the condition itself." },
          { id: "select-list", text: "triagelevel", reason: "A column name alone neither tests a state nor supplies the predicate." },
        ],
      },
    ],
  },
  {
    lessonId: "M04.L04", title: "Share one supplier rule between two flows", topic: "Cloud flows and Copilot Studio workflows",
    lead: "Give both callers the same answer without giving either one purchase approval.",
    steps: [
      { id: "see-one-supplier-check", title: "Share one supplier rule between two flows", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The approval path for PR-1042 and the nightly review both need a supplier check. Each passes the request ID, supplier ID and policy version to a shared flow. In this run the supplier meets policy, so both callers can receive an eligible outcome with its reason.</p>" },
      { id: "one-supplier-check-rule", title: "Tell callers when no decision could be made", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="one-supplier-check-rule-outcomes" tabindex="-1"><strong>Tell callers when no decision could be made.</strong> A supplier rejected by policy is not the same as an unreadable supplier. Return distinguishable outcomes and reasons, such as eligible, ineligible and unavailable. Those meanings are part of the child-flow contract, so callers know whether to escalate a failure or use a business decision.</p>
<p id="one-supplier-check-rule-human" tabindex="-1"><strong>Keep the required decision if an optional summary fails.</strong> When PR-1042’s original justification is available, give it to the human reviewer even if AI summarization fails. Optional generated text can make review easier, but is not a stand-in for required approval.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Design the shared reply for a failed supplier read and choose a fallback when the assistant cannot make a summary.</p>" },
    ],
    worked: { kind: "sequence", label: "Shared supplier check", title: "What callers send, and what comes back",
      items: [
        { label: "Request and nightly callers", detail: "Both send the business identifiers and the same rule version." },
        { label: "Supplier check", detail: "Read the required supplier evidence and evaluate that rule." },
        { label: "Result", detail: "Return eligible with a reason; distinguish policy denial from unavailable evidence." },
      ],
    },
    result: "Both callers can use the same eligibility rule. The human approval decision is still separate.",
    practice: [
      { questionId: "M04.L04.Q01", ruleAnchor: "one-supplier-check-rule-outcomes" },
      { questionId: "M04.L04.Q03", ruleAnchor: "one-supplier-check-rule-human" },
    ],
    reviews: [
      {
        id: "recall-m04-l04-outcomes", practiceId: "M04.L04.Q01",
        prompt: "Two warehouse flows ask one shared check whether a loading dock is eligible. The check cannot reach the dock register. How should it respond?",
        correctOption: "return-unknown", options: [
          { id: "return-no", text: "Return ineligible: false is the safest answer for both callers.", reason: "That hides an unavailable check behind a policy denial." },
          { id: "return-yes", text: "Return eligible so urgent shipments keep moving.", reason: "The flow has no evidence that the dock is eligible." },
          { id: "return-unknown", text: "Return a distinct unavailable outcome with the failure reason.", reason: "Callers can now defer or escalate without inventing a business result." },
        ],
      },
      {
        id: "recall-m04-l04-human", practiceId: "M04.L04.Q03",
        prompt: "An access-request workflow cannot generate its optional summary. The original request is readable and an authorized supervisor must decide. What should happen?",
        correctOption: "route-original", options: [
          { id: "autopass", text: "Approve the request automatically because summaries are optional.", reason: "Only the summary was optional, not the supervisor’s decision." },
          { id: "route-original", text: "Send the original request to the supervisor for review.", reason: "The evidence and human decision are still available without generated text." },
          { id: "permanent-reject", text: "Reject outright even though the contract permits review without the summary.", reason: "That turns a convenience failure into an unjustified business outcome." },
        ],
      },
    ],
  },
  {
    lessonId: "M04.L05", title: "Follow the action’s identity, not the flow owner", topic: "Cloud flows and Copilot Studio workflows",
    lead: "An operator changes; check why the same application can still write events.",
    steps: [
      { id: "see-connection-owner", title: "Follow the action’s identity, not the flow owner", label: "Worked example", eyebrow: "Worked example",
        html: "<p>A new operator takes over the purchasing flow. The Dataverse action that records PR-1042’s Integration Event still uses the PurchasingBridge connection. Dataverse evaluates the bridge’s grant in Purchasing-Test, not the new operator’s access to rows.</p>" },
      { id: "connection-owner-rule", title: "Find the connection the failing action actually uses", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="connection-owner-rule-caller" tabindex="-1"><strong>Find the connection the failing action actually uses.</strong> The owner and the Dataverse caller can be different. If the action uses a service-principal connection, investigate its mapped Dataverse application user and permissions, not the owner’s row privileges.</p>
<p id="connection-owner-rule-setup" tabindex="-1"><strong>Connect that actor to permissions in the target environment.</strong> Register the app’s identity with Dataverse as an application user in Purchasing-Test, grant just the needed read and create roles, and bind the action to the Dataverse service-principal connection. Creating the Entra application alone does not finish the path.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Identify the caller when an action is denied, then assemble the connection and permissions for Purchasing-Test.</p>" },
    ],
    worked: { kind: "sequence", label: "PurchasingBridge → Purchasing-Test", title: "Who runs the action after the ownership change",
      items: [
        { label: "Flow owner", detail: "The new operator manages the flow." },
        { label: "Dataverse connection", detail: "The action still calls as PurchasingBridge." },
        { label: "Target application user", detail: "The target environment checks this user’s Create privilege for Integration Events." },
      ],
    },
    result: "Ownership changes who manages the flow, not who that existing connection uses to write the row.",
    practice: [
      { questionId: "M04.Q15", ruleAnchor: "connection-owner-rule-caller" },
      { questionId: "M04.L05.Q02", ruleAnchor: "connection-owner-rule-setup" },
    ],
    reviews: [
      {
        id: "recall-m04-l05-caller", practiceId: "M04.Q15",
        prompt: "Ownership of a visitor flow changes, but its security-log action still uses the VisitorBridge service-principal connection. An explicit missing-Create-privilege error appears. Whose access should be checked?",
        correctOption: "bridge-role", options: [
          { id: "new-owner", text: "The new owner’s personal Create privilege.", reason: "The configured action does not use that person’s connection." },
          { id: "bridge-role", text: "VisitorBridge’s mapped application user and effective grant on the log table.", reason: "Dataverse checks the identity that made the denied write." },
          { id: "former-owner", text: "The former owner’s personal role because the flow was created under that account.", reason: "Historical ownership does not identify this action’s caller." },
        ],
      },
      {
        id: "recall-m04-l05-setup", practiceId: "M04.L05.Q02",
        prompt: "A dispatch flow should use a dedicated application to create delivery events in a new test environment. The app already exists in Entra. What else establishes the intended route?",
        correctOption: "configure-target", options: [
          { id: "configure-target", text: "Map it to an application user there, grant the needed event privileges, and use its connection in the action.", reason: "Mapping, authorization and connection binding each establish a different part of the route." },
          { id: "assign-owner", text: "Make the person who registered the application the flow owner and keep their personal connection.", reason: "That still executes under a human connection rather than the intended app." },
          { id: "use-other-env", text: "Use the application user and connection for a different environment without checking the target.", reason: "A valid setup elsewhere does not grant privileges in this environment." },
        ],
      },
    ],
  },
] satisfies readonly GuidedLessonSpec[];
