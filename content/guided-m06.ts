import type { GuidedLessonSpec } from './guided-types';

export const guidedM06 = [
  {
    lessonId: "M06.L01", title: "Reuse the indicator with another review limit", topic: "Power Apps component framework",
    lead: "Keep the purchase value fixed and change the form’s limit. The label can change without any new approval.",
    steps: [
      { id: "see-indicator-limit", title: "Reuse the indicator with another review limit", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The same indicator compares PR-1042’s amount with a limit set by the form. Both values are in USD. Reaching the limit counts as needing additional review.</p>" },
      { id: "indicator-limit-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="indicator-limit-limit" tabindex="-1"><strong>Give the form a setting instead of hard-coding a limit.</strong> Declare the amount and configurable threshold as inputs in the manifest, the host-facing description of the Power Apps component framework (PCF) control. The control displays the comparison; a trusted operation still decides whether the business transition is allowed.</p>
<p id="indicator-limit-binding" tabindex="-1"><strong>Separate the control’s input name from the column supplying it.</strong> The control reads its property <code>totalAmount</code>. The maker binds it to the Dataverse column <code>ab_requestedtotal</code>. Those names serve different layers; the mapping, not matching spelling, brings the value into the control.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "Values supplied to one reusable control", title: "Reuse the indicator with another review limit",
      items: [
        { label: "840 with a 1000 limit", detail: "The amount is less than the limit: “Below threshold.”" },
        { label: "1000 with a 1000 limit", detail: "The values are equal: “Additional review.”" },
        { label: "1000 on the second form", detail: "That form supplies 1500, so 1000 is below its limit." },
      ],
    },
    result: "Each form supplies its own limit to the same component. The comparison label neither changes the amount nor approves the purchase.",
    practice: [
      { questionId: "M06.Q01", ruleAnchor: "indicator-limit-limit" },
      { questionId: "M06.L01.Q01", ruleAnchor: "indicator-limit-binding" },
    ],
    reviews: [
      {
        id: "recall-m06-l01-limit", practiceId: "M06.Q01",
        prompt: "Two warehouse forms share a load indicator, but one loading bay has a lower weight limit. How should the maker reuse it?",
        correctOption: "bay-input", options: [
          { id: "use-higher", text: "Code the larger limit so both bays use one number.", reason: "That makes the display wrong for the bay with the smaller limit." },
          { id: "bay-input", text: "Supply each bay’s limit as an input and keep authorization outside the indicator.", reason: "The display can adapt without turning its message into approval." },
          { id: "label-enforces", text: "Use any limit and let the warning label block overweight records everywhere.", reason: "A label does not enforce a rule on other callers." },
        ],
      },
      {
        id: "recall-m06-l01-binding", practiceId: "M06.L01.Q01",
        prompt: "A repair gauge declares an hoursUsed property, but its host column is svc_runtime. What connects them?",
        correctOption: "tell-host", options: [
          { id: "tell-host", text: "Configure the host to bind svc_runtime to hoursUsed.", reason: "The binding tells the host which stored value supplies that component property." },
          { id: "rename-store", text: "Rename the table column hoursUsed or the component cannot read it.", reason: "The two names need not match." },
          { id: "manifest-creates", text: "Leave the component unbound; the manifest creates the right Dataverse column.", reason: "Declaring the property does not create or choose its source column." },
        ],
      },
    ],
  },
  {
    lessonId: "M06.L02", title: "Redraw the indicator without adding another button", topic: "Power Apps component framework",
    lead: "The purchase crosses the limit. The old label updates, and one click on the same button offers one preference change.",
    steps: [
      { id: "see-indicator-lifecycle", title: "Redraw the indicator without adding another button", label: "Worked example", eyebrow: "Worked example",
        html: "<p>PR-1042 begins at 840 USD against a 1000 USD limit. The host updates the amount to 1200. Change the text in the indicator already on the page rather than rebuilding its button on every refresh.</p>" },
      { id: "indicator-lifecycle-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="indicator-lifecycle-output" tabindex="-1"><strong>Set up once, redraw from the host and offer edits separately.</strong> The typed <code>StandardControl</code> creates elements in <code>init</code>, updates them in <code>updateView</code>, and releases them in <code>destroy</code>. An enabled click changes the local choice and signals the host. <code>getOutputs</code> returns it under <code>reviewChoice</code>; a separate host save is needed for persistence.</p>
<p id="indicator-lifecycle-cleanup" tabindex="-1"><strong>Remove the exact listener you added.</strong> Use the saved <code>this.onClick</code> reference with <code>removeEventListener</code> in <code>destroy</code>, then release the elements the instance owns. A new function is a different object even if its body is identical.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "One instance across its lifetime", title: "Redraw the indicator without adding another button",
      items: [
        { label: "Set up", detail: "Create the label and button once and register one click listener. 840 shows “Below threshold.”" },
        { label: "Receive 1200", detail: "Reuse the label to show “Additional review.” Repeated host updates do not add listeners." },
        { label: "Click and close", detail: "Offer Details once for the enabled click; when the control is removed, take away the listener registered during setup." },
      ],
    },
    result: "One host update changes the message. One click changes only the display preference, and neither changes the purchase amount.",
    practice: [
      { questionId: "M06.L02.Q02", ruleAnchor: "indicator-lifecycle-output" },
      { questionId: "M06.L02.Q03", ruleAnchor: "indicator-lifecycle-cleanup" },
    ],
    reviews: [
      {
        id: "recall-m06-l02-output", practiceId: "M06.L02.Q02",
        prompt: "A stock card’s Compact toggle is bound to displayMode. What should a click do if editing is allowed?",
        correctOption: "offer-mode", options: [
          { id: "notify-payload", text: "Send the new mode as a callback argument and return nothing.", reason: "The notification announces a change; the host reads the value through getOutputs." },
          { id: "write-stock", text: "Write a new stock amount to force the card to redraw.", reason: "The toggle changes presentation, not inventory." },
          { id: "offer-mode", text: "Update the choice, notify once and return it under displayMode when asked.", reason: "That follows the output contract without claiming the host persisted it." },
        ],
      },
      {
        id: "recall-m06-l02-cleanup", practiceId: "M06.L02.Q03",
        prompt: "A timer card registered a named handler when mounted. A replacement card is about to take over. How should the old instance stop receiving events?",
        correctOption: "remove-original", options: [
          { id: "remove-original", text: "Unregister the saved reference before releasing its resources.", reason: "The removal targets precisely the old instance’s subscription." },
          { id: "copy-function", text: "Create a new function with identical code and unregister it.", reason: "The new function does not identify the old listener." },
          { id: "wait-for-save", text: "Keep the listener until the next business record is saved.", reason: "Control removal, not business persistence, determines the cleanup boundary." },
        ],
      },
    ],
  },
  {
    lessonId: "M06.L03", title: "Replace an unknown amount with a real comparison", topic: "Power Apps component framework",
    lead: "The limit is ready before the amount. Show what is known without starting a preference write.",
    steps: [
      { id: "see-indicator-readiness", title: "Replace an unknown amount with a real comparison", label: "Worked example", eyebrow: "Worked example",
        html: "<p>PR-1042’s indicator first receives a 1000 USD limit and no purchase amount. The app later supplies 840 USD. The summary/details choice is not part of that amount update.</p>" },
      { id: "indicator-readiness-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="indicator-readiness-unknown" tabindex="-1"><strong>Show that data is missing rather than converting it to zero.</strong> Use the host’s underlying value (the <code>raw</code> property), not its formatted label, for the comparison. A null amount means unavailable even when the threshold is known; rerun the comparison on an update with a real number.</p>
<p id="indicator-readiness-redraw" tabindex="-1"><strong>Tell the host about a new choice, not every redraw.</strong> A resize, or a refreshed amount, can change what the screen shows without changing the bound <code>reviewChoice</code>. Call <code>notifyOutputChanged</code> for a meaningful output change, not for updates that only repaint; unnecessary signals can feed another host update.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "Host input versus local preference", title: "Replace an unknown amount with a real comparison",
      items: [
        { label: "Limit only", detail: "Show “Amount or threshold unavailable.” No comparison can be made yet." },
        { label: "840 arrives", detail: "Compare 840 with 1000 and redraw “Below threshold.”" },
        { label: "Preference unchanged", detail: "Keep the existing choice and send no changed-output notification for the redraw." },
      ],
    },
    result: "The app goes from unknown to below threshold without inventing a zero or reporting a preference edit.",
    practice: [
      { questionId: "M06.L03.Q01", ruleAnchor: "indicator-readiness-unknown" },
      { questionId: "M06.Q07", ruleAnchor: "indicator-readiness-redraw" },
    ],
    reviews: [
      {
        id: "recall-m06-l03-unknown", practiceId: "M06.L03.Q01",
        prompt: "A dashboard has a temperature limit but receives null and an empty formatted label from a sensor. Which badge is accurate?",
        correctOption: "no-reading", options: [
          { id: "use-zero", text: "“Below limit,” based on zero degrees.", reason: "Null does not establish a zero reading." },
          { id: "no-reading", text: "“Temperature unavailable” until a number arrives.", reason: "A display label cannot supply a missing measurement." },
          { id: "approximate", text: "“At limit,” as a safe approximation.", reason: "The limit is not evidence of the current temperature." },
        ],
      },
      {
        id: "recall-m06-l03-redraw", practiceId: "M06.Q07",
        prompt: "A calendar card switches to a narrow layout when its container shrinks. The user’s week/month preference is unchanged. What should it send?",
        correctOption: "redraw-only", options: [
          { id: "repeat-preference", text: "Resend the preference on every width change.", reason: "The host could be asked to process the same output repeatedly for no user edit." },
          { id: "set-week", text: "Change the bound preference to week whenever the layout narrows.", reason: "A layout change is not evidence that the user changed their choice." },
          { id: "redraw-only", text: "Redraw at the new width without notifying an output change.", reason: "The size is new, but the bound output is not." },
        ],
      },
    ],
  },
  {
    lessonId: "M06.L04", title: "Keep the comparison without supplier details", topic: "Power Apps component framework",
    lead: "If the indicator cannot obtain a supplier name, keep the part of the screen that still has valid inputs.",
    steps: [
      { id: "see-supplier-fallback", title: "Keep the comparison without supplier details", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The indicator can compare 840 USD with its 1000 USD limit in either app. The model-driven version’s built-in supplier read is not available to this canvas component. Let the canvas app pass the name through an input if it has one.</p>" },
      { id: "supplier-fallback-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="supplier-fallback-support" tabindex="-1"><strong>Check whether this method is available in the app that will host it.</strong> The component framework’s <code>context.webAPI.retrieveRecord</code> is documented for model-driven apps, not for the canvas component here. Another host can supply the same data through an explicit input from a supported data path.</p>
<p id="supplier-fallback-fallback" tabindex="-1"><strong>Keep the feature that has valid data; mark the rest unavailable.</strong> When amount and limit are known, the comparison does not depend on supplier permissions. On a denied optional read show the agreed unavailable state. Do not replace a denial with a fabricated name or try a more privileged identity just for the display.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "Support and permission before optional display", title: "Keep the comparison without supplier details",
      items: [
        { label: "Supported host", detail: "The model-driven control can use the framework Web API when the method and access are available." },
        { label: "Canvas host", detail: "Ask the containing app to supply the supplier name, not the same built-in call." },
        { label: "No allowed name", detail: "Keep “Below threshold” and show “Supplier details unavailable.”" },
      ],
    },
    result: "PR-1042’s amount comparison still works. No supplier name is guessed or shown without usable data.",
    practice: [
      { questionId: "M06.Q08", ruleAnchor: "supplier-fallback-support" },
      { questionId: "M06.L04.Q03", ruleAnchor: "supplier-fallback-fallback" },
    ],
    reviews: [
      {
        id: "recall-m06-l04-support", practiceId: "M06.Q08",
        prompt: "A reusable model-driven arrival card reads warehouse details through context.webAPI. A canvas app wants the same card. What should change?",
        correctOption: "canvas-input", options: [
          { id: "copy-call", text: "Reuse the method unchanged if the warehouse identity is the same.", reason: "A correct row identity does not add an unsupported framework method." },
          { id: "canvas-input", text: "Use a supported canvas data path and pass display details into the card.", reason: "The card can render from supplied inputs without relying on the unavailable call." },
          { id: "more-permissions", text: "Grant broader row rights until the canvas method works.", reason: "Permissions cannot change which methods the host exposes." },
        ],
      },
      {
        id: "recall-m06-l04-fallback", practiceId: "M06.L04.Q03",
        prompt: "A dispatch tile knows the parcel weight but is denied access to the customer profile. The optional profile may be absent. What should it display?",
        correctOption: "weight-only", options: [
          { id: "blank-tile", text: "Hide all information, including the known weight.", reason: "The weight is still trustworthy and useful." },
          { id: "prior-recipient", text: "Use a customer name remembered from the previous parcel.", reason: "That may disclose an unrelated identity or mislabel the parcel." },
          { id: "weight-only", text: "Keep the weight and mark customer details unavailable.", reason: "The tile degrades only the part it cannot verify." },
        ],
      },
    ],
  },
  {
    lessonId: "M06.L05", title: "Verify the indicator in the published form", topic: "Power Apps component framework",
    lead: "A local preview works, but Purchasing still sees the old control. Follow the release into the form they really open.",
    steps: [
      { id: "see-indicator-release", title: "Verify the indicator in the published form", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The imported component is available in Test, but the old amount box remains on the published form. Select the indicator on the intended form, connect its inputs to the amount and limit, and publish the form.</p>" },
      { id: "indicator-release-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="indicator-release-preview" tabindex="-1"><strong>A local harness proves only what the harness exercised.</strong> A correct preview does not prove the target has the component, that the maker selected and bound it, or that the intended user reaches the published version. Check each step in the target app.</p>
<p id="indicator-release-binding" tabindex="-1"><strong>When one form differs, inspect its input values before rewriting the component.</strong> For a threshold of 500, 840 is correctly flagged for additional review. If policy calls for 1000, verify the actual property binding and configuration of that form and retest after correcting it.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "From local preview to user-visible behavior", title: "Verify the indicator in the published form",
      items: [
        { label: "Preview and import", detail: "The harness displays “Below threshold” at 840. Import makes the component available; it does not change the published form." },
        { label: "Bind and publish", detail: "Configure the intended form to supply Total and the 1000 USD limit, then publish the changes." },
        { label: "Open as Purchasing", detail: "Confirm 840 shows “Below threshold” and 1200 shows “Additional review” in that form." },
      ],
    },
    result: "The target form, not only the preview, now shows both expected states. The release record can tie them to the component version and actual bindings.",
    practice: [
      { questionId: "M06.Q12", ruleAnchor: "indicator-release-preview" },
      { questionId: "M06.Q14", ruleAnchor: "indicator-release-binding" },
    ],
    reviews: [
      {
        id: "recall-m06-l05-preview", practiceId: "M06.Q12",
        prompt: "A signature widget works in local preview. An auditor asks whether staff can already use it in the deployed intake form. Which answer is supported?",
        correctOption: "preview-only", options: [
          { id: "preview-only", text: "Only the local behavior is shown; verify the widget on the published intake form.", reason: "Local rendering does not establish installation, binding, or publication in that form." },
          { id: "import-enough", text: "Yes, provided the solution imported without warnings.", reason: "Import alone does not assign the widget to a published form." },
          { id: "version-enough", text: "Yes; a newer widget version always replaces every old form control.", reason: "Version does not establish what the form is configured to show." },
        ],
      },
      {
        id: "recall-m06-l05-binding", practiceId: "M06.Q14",
        prompt: "A queue badge gives a warning at 31 minutes in only one app. Policy says 45; that app supplies 30. What should you check first?",
        correctOption: "limit-source", options: [
          { id: "change-operator", text: "Change greater-than-or-equal to strict greater-than.", reason: "31 is greater than 30 either way. It cannot correct a bad configured limit." },
          { id: "limit-source", text: "Find where that app supplies 30 and correct the input to the approved limit.", reason: "The component’s output is consistent with the wrong supplied value." },
          { id: "force-default", text: "Replace all configured limits with 45 inside the component.", reason: "That hides the binding error and removes intentional per-app configuration." },
        ],
      },
    ],
  },
] satisfies GuidedLessonSpec[];
