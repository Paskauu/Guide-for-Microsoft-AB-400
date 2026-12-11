import type { GuidedLessonSpec } from './guided-types';

export const guidedM05 = [
  {
    lessonId: "M05.L01", title: "Show justification only for a positive total", topic: "Model-driven app scripting and commands",
    lead: "Maya opens PR-1042 at 540 and then enters 0. Watch the box, not the saved request.",
    steps: [
      { id: "see-justification-display", title: "Show justification only for a positive total", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The form event gives the script access to the current form. It reads Total from the data object and changes a separate screen control. If the form has both objects, a blank amount and a zero amount both hide the box.</p>" },
      { id: "justification-display-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="justification-display-zero" tabindex="-1"><strong>Treat zero as a value.</strong> <code>total !== null</code> is true for numeric zero; <code>total &gt; 0</code> is false. Both must be true for the box to show. When Total is blank and returns null, the first test fails and the second does not run. This two-part yes/no test is the Boolean predicate.</p>
<p id="justification-display-missing" tabindex="-1"><strong>Check that the data object exists before reading it.</strong> On a layout with Total but no amount, <code>getValue()</code> can return null. On a layout without the attribute, there is no object to call <code>getValue()</code> on. Guard the missing object separately from the blank value; also check the named control before changing visibility.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "From the form event to the control", title: "Show justification only for a positive total",
      items: [
        { label: "Read 540", detail: "The form’s Total data object returns 540. The rule returns true, so the justification control appears." },
        { label: "Read 0", detail: "Zero is present but not positive. The control hides the next time the rule runs." },
        { label: "Read a blank", detail: "No value is present, so there is no positive comparison to make. The control stays hidden." },
      ],
    },
    result: "Only the box’s visibility changed. The entered justification remains, and the script neither saves nor approves PR-1042.",
    practice: [
      { questionId: "M05.L01.Q03", ruleAnchor: "justification-display-zero" },
      { questionId: "M05.L01.Q02", ruleAnchor: "justification-display-missing" },
    ],
    reviews: [
      {
        id: "recall-m05-l01-zero", practiceId: "M05.L01.Q03",
        prompt: "A delivery form shows a lift warning only when its floor is not null and is greater than zero. The floor is 0. What happens?",
        correctOption: "hide-ground", options: [
          { id: "hide-ground", text: "The first test passes and the second fails, so the warning stays hidden.", reason: "Ground floor is a recorded value but it is not above zero." },
          { id: "blank-floor", text: "The first test fails because the floor is blank.", reason: "The number 0 is not null." },
          { id: "show-ground", text: "The warning shows because the first test passes.", reason: "The rule needs both tests to pass." },
        ],
      },
      {
        id: "recall-m05-l01-missing", practiceId: "M05.L01.Q02",
        prompt: "A compact field-service form leaves out the Meter Reading column. The full form includes it, initially blank. Can one handler call getValue immediately on both?",
        correctOption: "guard-meter", options: [
          { id: "assume-blank", text: "Yes; both return a blank value.", reason: "The compact form has no attribute on which to call the method." },
          { id: "guard-meter", text: "No; check for the attribute before interpreting its value.", reason: "The full form can have an empty value on a real attribute. The compact one cannot." },
          { id: "check-control", text: "Yes, if the Result control is present.", reason: "The Result control does not supply the missing data object." },
        ],
      },
    ],
  },
  {
    lessonId: "M05.L02", title: "Run the same rule on open and on edit", topic: "Model-driven app scripting and commands",
    lead: "Set the initial display for Maya before she touches Total, then update it after her edit.",
    steps: [
      { id: "see-justification-events", title: "Run the same rule on open and on edit", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The script file contains the named function; loading it does not decide when it runs. Register it for both actions on the form and pass the event object that the function expects.</p>" },
      { id: "justification-events-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="justification-events-timing" tabindex="-1"><strong>Run the rule once for existing data and again for edits.</strong> Use <code>OnLoad</code> for the amount already on the form and column <code>OnChange</code> for a relevant edit under the documented event rules. A script calling <code>setValue</code> does not automatically fire that change event.</p>
<p id="justification-events-cancel" tabindex="-1"><strong>Cancel the attempted form save through the event itself.</strong> Get its save-specific arguments from the execution context and use <code>preventDefault()</code> at the supported time. Returning false alone is not that contract. A server-side check is still needed for writes that do not use the form.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "When the platform calls the handler", title: "Run the same rule on open and on edit",
      items: [
        { label: "Open PR-1042", detail: "The load event supplies the form context through the execution context. The handler sees 540 and shows the box immediately." },
        { label: "Change Total to 0 and leave the field", detail: "The Total change event calls the same calculation. The box hides without a save." },
      ],
    },
    result: "The display agrees with the value already on the form and with Maya’s later edit; she does not need to save to update the box.",
    practice: [
      { questionId: "M05.L02.Q01", ruleAnchor: "justification-events-timing" },
      { questionId: "M05.L02.Q02", ruleAnchor: "justification-events-cancel" },
    ],
    reviews: [
      {
        id: "recall-m05-l02-timing", practiceId: "M05.L02.Q01",
        prompt: "A booking opens with an existing country; a travel notice depends on that country and must also react to a later edit. When should the same calculation run?",
        correctOption: "load-and-change", options: [
          { id: "change-only", text: "Only when the user changes the country.", reason: "An already populated country would not set the opening notice." },
          { id: "save-only", text: "On each attempted save.", reason: "The notice would lag behind what the user sees and edits." },
          { id: "load-and-change", text: "At form load and on the relevant country change.", reason: "The two events cover existing input and later edits." },
        ],
      },
      {
        id: "recall-m05-l02-cancel", practiceId: "M05.L02.Q02",
        prompt: "A warranty form detects an impossible purchase date in its save handler, and a batch importer writes the same table. What blocks both routes?",
        correctOption: "two-boundaries", options: [
          { id: "two-boundaries", text: "Cancel the form save using its event arguments and enforce the date at the receiving operation.", reason: "Each route encounters a check without depending on another client’s event." },
          { id: "boolean-only", text: "Return false in the form and leave the importer unchanged.", reason: "That is not the documented cancellation call, and the importer does not use the form." },
          { id: "warning-only", text: "Show a warning during form load and let both writes proceed.", reason: "A visible warning does not reject a write." },
        ],
      },
    ],
  },
  {
    lessonId: "M05.L03", title: "Keep the supplier label on the current choice", topic: "Model-driven app scripting and commands",
    lead: "Two supplier replies arrive in the opposite order to Maya’s selections. Decide which belongs on PR-1042.",
    steps: [
      { id: "see-supplier-selection", title: "Keep the supplier label on the current choice", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Maya chooses Contoso Displays and then supplier B while the Contoso read is pending. The app shows “Loading supplier details” for the current choice instead of guessing its status.</p>" },
      { id: "supplier-selection-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="supplier-selection-await" tabindex="-1"><strong>Pause the rest of this read, not the screen.</strong> <code>await</code> defers this async function’s next instructions until the request settles; it lets the caller work with the returned result or error later. It does not stop Maya changing the selection while the read is pending.</p>
<p id="supplier-selection-current" tabindex="-1"><strong>Use a reply only if it belongs to the current interaction.</strong> Compare the reply’s row and request generation with the current choice, and have a supported, still-current UI owner apply it. Matching the generation cannot make an expired event context valid again.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "Two supplier requests, one current choice", title: "Keep the supplier label on the current choice",
      items: [
        { label: "A: Contoso Displays", detail: "Start a read for A’s row identity; wait for its selected name and active flag." },
        { label: "B: Maya changes her choice", detail: "B replies first. The current screen can still accept B’s result, so it displays B’s details." },
        { label: "A: The older reply arrives", detail: "A’s result can be valid for A, but it is no longer the selected supplier. Discard it for this display." },
      ],
    },
    result: "The label belongs to supplier B. Reading either supplier did not save PR-1042.",
    practice: [
      { questionId: "M05.L03.Q02", ruleAnchor: "supplier-selection-await" },
      { questionId: "M05.Q09", ruleAnchor: "supplier-selection-current" },
    ],
    reviews: [
      {
        id: "recall-m05-l03-await", practiceId: "M05.L03.Q02",
        prompt: "A browser screen awaits a carrier estimate. Can the user change the destination before the estimate arrives?",
        correctOption: "can-edit", options: [
          { id: "freeze-all", text: "No; await locks the browser until it has a price.", reason: "The suspended function is not a UI lock." },
          { id: "can-edit", text: "Yes; only the async continuation waits.", reason: "The surrounding screen may still process input while the estimate is pending." },
          { id: "instant-price", text: "Yes; await creates an estimated price immediately.", reason: "It does not supply a result before the operation settles." },
        ],
      },
      {
        id: "recall-m05-l03-current", practiceId: "M05.Q09",
        prompt: "A planner selects Dock 2, then Dock 7. Dock 7’s hours display, and Dock 2’s correct hours arrive late. What should the current view do?",
        correctOption: "keep-dock-seven", options: [
          { id: "last-arrival", text: "Replace the hours with the last reply to arrive.", reason: "Arrival order is not the same as selection order." },
          { id: "show-both", text: "Show both sets under the Dock 7 label.", reason: "Users could mistake Dock 2’s hours for the chosen dock’s hours." },
          { id: "keep-dock-seven", text: "Keep the hours for Dock 7 and ignore Dock 2 for this view.", reason: "Only Dock 7 matches the current choice." },
        ],
      },
    ],
  },
  {
    lessonId: "M05.L04", title: "Confirm intent to send one selected request", topic: "Model-driven app scripting and commands",
    lead: "Maya narrows the grid selection to PR-1042 and confirms the prompt. Check what actually changed.",
    steps: [
      { id: "see-send-command", title: "Confirm intent to send one selected request", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The Purchase app offers “Send for review” for a single selected request. The teaching command collects an answer but never calls the service that submits the request.</p>" },
      { id: "send-command-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="send-command-intent" tabindex="-1"><strong>Report the answer you received, not an operation you did not run.</strong> In this example, <code>Confirm</code> asks Maya and <code>Notify</code> displays a message. Neither calls the operation that moves the request. This Power Fx <code>OnSelect</code> formula can report intent only.</p>
<p id="send-command-recheck" tabindex="-1"><strong>Check permission and current state when accepting the request.</strong> Button visibility reflects what the app knew when it rendered. A receiving operation must make its own authorization and transition checks. If it rejects a stale state, show the rejection rather than treating the visible button as a promise of success.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "From grid selection to business result", title: "Confirm intent to send one selected request",
      items: [
        { label: "Two selected rows", detail: "Hide this single-request command." },
        { label: "PR-1042 only", detail: "Show the command and ask Maya before sending." },
        { label: "Maya confirms", detail: "Power Fx shows an intent message. Without a service call there is no submission or status change." },
      ],
    },
    result: "The example ends with intent confirmed and the same request status. A real submission needs its own successful result.",
    practice: [
      { questionId: "M05.L04.Q02", ruleAnchor: "send-command-intent" },
      { questionId: "M05.L04.Q01", ruleAnchor: "send-command-recheck" },
    ],
    reviews: [
      {
        id: "recall-m05-l04-intent", practiceId: "M05.L04.Q02",
        prompt: "A staff screen asks “Archive this schedule?” and shows “Archive requested” after Yes. The formula has no archive call. What can the screen say it knows?",
        correctOption: "intend-archive", options: [
          { id: "intend-archive", text: "The user agreed; the schedule has not been archived by this formula.", reason: "The prompt returned a choice, not a write result." },
          { id: "archived", text: "The schedule is archived because Yes was selected.", reason: "There was no operation to make that change." },
          { id: "queued", text: "A background worker definitely queued the schedule.", reason: "Neither a dialog nor a message proves that a job was created." },
        ],
      },
      {
        id: "recall-m05-l04-recheck", practiceId: "M05.L04.Q01",
        prompt: "An inventory page offers “Release” while a lot is reserved. Another worker cancels the reservation just before the click. The service rejects release. Which behavior is sound?",
        correctOption: "honor-rejection", options: [
          { id: "trust-visibility", text: "Force release because the button was visible.", reason: "The button used older information and cannot override a current state check." },
          { id: "honor-rejection", text: "Report that release did not occur and refresh the lot’s state.", reason: "The service decided against the transition using current data." },
          { id: "confirm-wins", text: "Ask the user again; Yes will override the state without another check.", reason: "A second confirmation still does not authorize a rejected transition." },
        ],
      },
    ],
  },
  {
    lessonId: "M05.L05", title: "Close a window without claiming a save", topic: "Model-driven app scripting and commands",
    lead: "Leon checks a supplier name; Maya cancels a different prompt. Neither action submits PR-1042.",
    steps: [
      { id: "see-dialog-results", title: "Close a window without claiming a save", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Open the supplier associated with PR-1042 as a record window. In a separate interaction, Maya sees “Send for review?” and selects Cancel. Read each result according to what that interface returns.</p>" },
      { id: "dialog-results-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="dialog-results-close" tabindex="-1"><strong>Take dialog completion at face value.</strong> The supported <code>navigateTo</code> dialog’s completion here means that the window closed. Without an operation-specific result, do not infer a saved edit, an approval, or a change to the calling record.</p>
<p id="dialog-results-choice" tabindex="-1"><strong>Read the answer before calling the service.</strong> A resolved <code>openConfirmDialog</code> promise returns a result object even on Cancel. Test its <code>confirmed</code> value, and call the operation only when true. Confirming is still not evidence that the operation succeeded.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "One window, one prompt, two different outcomes", title: "Close a window without claiming a save",
      items: [
        { label: "Close the supplier dialog", detail: "The navigation call signals that the dialog closed. Leon did not edit the record." },
        { label: "Cancel the send prompt", detail: "The confirmation result says no. The app makes no submission call." },
        { label: "Check the purchase", detail: "Neither returning to the form nor dismissing the prompt is a write receipt." },
      ],
    },
    result: "PR-1042 stays unchanged. The app does not announce a save or submission based on either closing action.",
    practice: [
      { questionId: "M05.L05.Q01", ruleAnchor: "dialog-results-close" },
      { questionId: "M05.Q14", ruleAnchor: "dialog-results-choice" },
    ],
    reviews: [
      {
        id: "recall-m05-l05-close", practiceId: "M05.L05.Q01",
        prompt: "A room-booking app opens a location record for inspection. Its dialog completion runs, but there is no business result. What can the app safely log?",
        correctOption: "window-closed", options: [
          { id: "room-edited", text: "The location was edited.", reason: "Closing the window does not prove an edit." },
          { id: "booking-saved", text: "The booking was saved.", reason: "The location dialog did not return booking-write evidence." },
          { id: "window-closed", text: "The location window closed.", reason: "That is what the navigation completion establishes." },
        ],
      },
      {
        id: "recall-m05-l05-choice", practiceId: "M05.Q14",
        prompt: "A dispatch confirmation resolves after the dispatcher chooses Cancel. Which action avoids sending the pickup?",
        correctOption: "test-choice", options: [
          { id: "test-choice", text: "Check confirmed and skip the dispatch call when false.", reason: "Resolution gives the program an answer; it does not make the answer Yes." },
          { id: "resolved-means-send", text: "Send whenever the promise resolves.", reason: "A Cancel can resolve normally." },
          { id: "send-then-check", text: "Start the send and check the answer before showing a notice.", reason: "The service may already have received the unwanted dispatch." },
        ],
      },
    ],
  },
] satisfies GuidedLessonSpec[];
