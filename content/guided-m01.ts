import type { GuidedLessonSpec } from './guided-types';

export const guidedM01 = [
  {
    lessonId: "M01.L01", title: "Save one purchase, not two", topic: "Dataverse foundations",
    lead: "Follow PR-1042 from Maya’s save to Leon’s approval queue.",
    steps: [
      { id: "see-purchase-home", title: "Save one purchase, not two", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Maya saves PR-1042 for 540 at Northwind Workshop. Compare a departmental SharePoint list and a Dataverse design: both now show Draft. Purchasing can replace the queue screen next month without making a new copy of the request.</p>" },
      { id: "purchase-home-rule", title: "Find the request by its identity", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="purchase-home-rule-identity" tabindex="-1"><strong>Find the request by its identity.</strong> A title is just the name Maya sees. If Maya renames PR-1042 to Reception equipment, its identifier still points to the same row, even if another row has that title. The formatted title is not the row ID.</p>
<p id="purchase-home-rule-service" tabindex="-1"><strong>Check approval where the change is saved.</strong> Every caller must face the same permission and validation checks when it tries to record approval. The screen can guide Maya, and the flow can ask Leon, but a replacement screen must not bypass the shared data-operation boundary.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Decide what a rename changes, then decide what remains in place if purchasing replaces its app.</p>" },
    ],
    worked: { kind: "sequence", label: "PR-1042 after save", title: "Two places the request could live",
      items: [
        { label: "SharePoint list", detail: "Maya saves the list item; its approval status is Draft." },
        { label: "Dataverse", detail: "Maya saves the request row; its approval status is Draft." },
        { label: "Leon’s decision", detail: "A flow asks Leon to decide; the data service checks that he may record the approval." },
      ],
    },
    result: "A second screen can show the same saved request. Neither the new screen nor the save itself authorizes the purchase.",
    practice: [
      { questionId: "M01.L01.Q01", ruleAnchor: "purchase-home-rule-identity" },
      { questionId: "M01.L01.Q02", ruleAnchor: "purchase-home-rule-service" },
    ],
    reviews: [
      {
        id: "recall-m01-l01-identity", practiceId: "M01.L01.Q01",
        prompt: "Two equipment returns are both renamed Spare tablet. A report needs to join each return to its original ticket. What should it join on?",
        correctOption: "stable-id", options: [
          { id: "latest-name", text: "The most recent title.", reason: "A recent title can still be shared by two returns." },
          { id: "stable-id", text: "The stored identity of each return and its ticket reference.", reason: "The ticket link stays attached to the intended return when a name changes." },
          { id: "old-name", text: "The first title ever entered.", reason: "An old title is still a label, not a reliable reference." },
        ],
      },
      {
        id: "recall-m01-l01-service", practiceId: "M01.L01.Q02",
        prompt: "Warehouse staff replace a stock web page with a handheld scanner. Only a supervisor may record an adjustment. What has to stay in place?",
        correctOption: "shared-save", options: [
          { id: "old-app", text: "Keep the supervisor check in the old web page.", reason: "The scanner would never run that check." },
          { id: "prompt", text: "Show an adjustment warning on the scanner.", reason: "A warning helps the user but does not enforce authorization." },
          { id: "shared-save", text: "Check the caller’s authorization at the shared service before accepting an adjustment.", reason: "Both clients must pass the check where the change is accepted." },
        ],
      },
    ],
  },
  {
    lessonId: "M01.L02", title: "Count requests and items separately", topic: "Dataverse foundations",
    lead: "Maya needs one approval for a purchase that contains two kinds of equipment.",
    steps: [
      { id: "see-request-lines", title: "Count requests and items separately", label: "Worked example", eyebrow: "Worked example",
        html: "<p>PR-1042 includes two monitors at 250 each and two cables at 20 each, in the same currency. Maya later edits the cable quantity. The buyer must still decide on one request, not on two requests created by the detail lines.</p>" },
      { id: "request-lines-rule", title: "Decide what one row stands for", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="request-lines-rule-grain" tabindex="-1"><strong>Decide what one row stands for.</strong> Use one row per purchase that a buyer decides on and one row per detail line that can change on its own. That unit of detail is the table’s grain; the number of lines printed on a report does not set it.</p>
<p id="request-lines-rule-key" tabindex="-1"><strong>Use every part of a business identifier.</strong> If two ERP companies can both use supplier S-18, pair the number with the company, such as NORTH + S-18. A Dataverse alternate key needs complete, stable, suitable values and an active index; an input with Company missing cannot rely on that pair to prevent duplicates.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Choose the row model for PR-1042 and diagnose an incomplete supplier identifier.</p>" },
    ],
    worked: { kind: "sequence", label: "Sample row model", title: "One request with two detail rows",
      items: [
        { label: "Purchase Request", detail: "PR-1042 is one row awaiting one decision." },
        { label: "Request Line: monitors", detail: "2 × 250 = 500; points to PR-1042." },
        { label: "Request Line: cables", detail: "2 × 20 = 40 before the edit; also points to PR-1042." },
      ],
    },
    result: "Before the edit there are two line rows and one request totaling 540. The cable edit changes one line, not the number of approvals.",
    practice: [
      { questionId: "M01.L02.Q01", ruleAnchor: "request-lines-rule-grain" },
      { questionId: "M01.L02.Q02", ruleAnchor: "request-lines-rule-key" },
    ],
    reviews: [
      {
        id: "recall-m01-l02-grain", practiceId: "M01.L02.Q01",
        prompt: "A library dispatch has four parcels but requires one sign-off. The weight of each parcel can be corrected independently. How should the dispatch be stored?",
        correctOption: "one-dispatch", options: [
          { id: "one-dispatch", text: "Store one dispatch and four related parcel rows.", reason: "The sign-off is for the dispatch; the parcel is the unit weight is recorded against." },
          { id: "four-dispatches", text: "Store four dispatches so the weight report has four rows.", reason: "That turns a single sign-off into four business records just to match a report." },
          { id: "one-parcel", text: "Keep only one parcel row and replace its weight as packages arrive.", reason: "Each package needs its own separately editable weight." },
        ],
      },
      {
        id: "recall-m01-l02-key", practiceId: "M01.L02.Q02",
        prompt: "A maintenance import identifies a machine by Site plus Tag. Tag V-14 appears at two sites. A batch omits Site. What should happen before matching?",
        correctOption: "require-site", options: [
          { id: "match-tag", text: "Match whichever V-14 was last edited.", reason: "Edit time cannot tell you which site the input means." },
          { id: "require-site", text: "Require or resolve Site first, then match the full pair.", reason: "The tag is meaningful as part of the site-and-tag pair, not on its own." },
          { id: "blank-site", text: "Use the tag and a blank site as a guaranteed unique identity.", reason: "A missing key value does not supply the identity required to prevent a duplicate." },
        ],
      },
    ],
  },
  {
    lessonId: "M01.L03", title: "Open the right request after a rename", topic: "Dataverse foundations",
    lead: "Follow a cable line to its request, then separate finding it from getting permission to change it.",
    steps: [
      { id: "see-line-link", title: "Open the right request after a rename", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Maya renames PR-1042 from Monitors to Reception equipment. The cable line still opens PR-1042. Purchasing owns the row in this example and Maya remains the requester; Leon can see it if he has Read and access to the row.</p>" },
      { id: "line-link-rule", title: "Point to the row, not its label", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="line-link-rule-lookup" tabindex="-1"><strong>Point to the row, not its label.</strong> Line A and the cable line both store a link to the same request identity, so they do not need relinking when the title changes. Dataverse calls that link a lookup.</p>
<p id="line-link-rule-access" tabindex="-1"><strong>Check whether this caller can make this change.</strong> Being able to find or read PR-1042 is not permission to edit it. For a write, Leon needs the Write privilege and an applicable way to reach the row, such as the scope of his role or a supported sharing path.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Predict where the line points after the rename, then decide what Leon can do with read-only access.</p>" },
    ],
    worked: { kind: "comparison", label: "Request Line → Purchase Request", title: "The cable line before and after the rename", reference: "PR-1042",
      rows: [
        { label: "Cable line target", before: "PR-1042’s row identity", after: "Same row identity" },
        { label: "Displayed request title", before: "Monitors", after: "Reception equipment" },
        { label: "Who requested it", before: "Maya", after: "Maya" },
      ],
    },
    result: "The line is still linked to PR-1042. The rename grants no new permissions to anyone.",
    practice: [
      { questionId: "M01.L03.Q01", ruleAnchor: "line-link-rule-lookup" },
      { questionId: "M01.L03.Q03", ruleAnchor: "line-link-rule-access" },
    ],
    reviews: [
      {
        id: "recall-m01-l03-lookup", practiceId: "M01.L03.Q01",
        prompt: "An inventory item refers to a depot now branded North Hub. The depot kept its row ID. What should the item’s location link use?",
        correctOption: "same-id", options: [
          { id: "new-label", text: "Store North Hub as the new link target.", reason: "The label can change again and could also be reused." },
          { id: "old-label", text: "Match the original depot name to keep old items working.", reason: "The old name is not the permanent target of the link." },
          { id: "same-id", text: "Keep the reference to the depot’s row identity.", reason: "The same depot is behind both labels; its identity did not change." },
        ],
      },
      {
        id: "recall-m01-l03-access", practiceId: "M01.L03.Q03",
        prompt: "A service technician can open an assigned depot record but lacks Write for that table. Can an edit go through because the depot was shared with them?",
        correctOption: "no-write", options: [
          { id: "no-write", text: "No; access to the row does not supply the missing Write privilege.", reason: "Finding the shared row and being allowed to write it are separate checks." },
          { id: "share-enables", text: "Yes; a shared row can always be edited.", reason: "Sharing alone does not replace a required table privilege." },
          { id: "lookup-enables", text: "Yes, if they reached the depot from a work-order lookup.", reason: "Following a lookup identifies the row, not what operations are allowed." },
        ],
      },
    ],
  },
  {
    lessonId: "M01.L04", title: "Put Supplier in the queue", topic: "Dataverse foundations",
    lead: "Show Leon one more detail without changing what anyone can save or retrieve.",
    steps: [
      { id: "see-supplier-queue", title: "Put Supplier in the queue", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Leon wants to see the supplier beside PR-1042 without opening the request. The maker adds Supplier to the pending queue. The detail screen for a single request was not edited, and no supplier was reassigned.</p>" },
      { id: "supplier-queue-rule", title: "Change the list when the request is about the list", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="supplier-queue-rule-view" tabindex="-1"><strong>Change the list when the request is about the list.</strong> Leon wants to scan several purchases at once. Add Supplier to the list layout (the view), not to the screen for entering or editing a single request (the form). Neither action changes the saved row.</p>
<p id="supplier-queue-rule-visibility" tabindex="-1"><strong>Hiding a control does not hide data from other callers.</strong> A form action can hide a field on that screen; check what actually enforces access when an integration reads the row. Even a table-scoped business rule does not turn control visibility into server security.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Choose the surface for Leon’s change and review a claim about a hidden input.</p>" },
    ],
    worked: { kind: "comparison", label: "Queue layout", title: "What the layout change touches", reference: "PR-1042",
      rows: [
        { label: "Pending requests", before: "Request and amount", after: "Request, amount, and Supplier" },
        { label: "PR-1042 detail screen", before: "Existing form", after: "Same form" },
        { label: "Stored Supplier", before: "Existing linked supplier", after: "Same linked supplier" },
      ],
    },
    result: "Authorized queue users can see the supplier beside PR-1042. Nobody received extra data access from this layout change.",
    practice: [
      { questionId: "M01.L04.Q01", ruleAnchor: "supplier-queue-rule-view" },
      { questionId: "M01.L04.Q02", ruleAnchor: "supplier-queue-rule-visibility" },
    ],
    reviews: [
      {
        id: "recall-m01-l04-view", practiceId: "M01.L04.Q01",
        prompt: "A help desk wants to show Priority in its open-ticket list without changing the ticket edit screen. Where should the maker add it?",
        correctOption: "edit-view", options: [
          { id: "edit-form", text: "On the individual ticket form.", reason: "The staff would still need to open each ticket to see it." },
          { id: "edit-view", text: "In the open-ticket view.", reason: "The list layout is precisely the surface the help desk uses to scan tickets." },
          { id: "edit-row", text: "Rewrite the priority on all open tickets.", reason: "The ticket values are already right; only their presentation needs to change." },
        ],
      },
      {
        id: "recall-m01-l04-visibility", practiceId: "M01.L04.Q02",
        prompt: "A contact form hides a personal phone control for contractors. A contractor’s integration can still query contacts. What must be verified?",
        correctOption: "check-access", options: [
          { id: "check-hide", text: "Only that the control remains hidden on refresh.", reason: "That tests the form, not the integration read." },
          { id: "set-scope", text: "That the visibility action is configured at table scope.", reason: "Changing scope does not turn a form visibility action into a data-access rule." },
          { id: "check-access", text: "That server-side data access prevents unauthorized reads of the phone field.", reason: "A separate client can skip the form, so the service must enforce the restriction." },
        ],
      },
    ],
  },
  {
    lessonId: "M01.L05", title: "Add the amount, not its label", topic: "Dataverse foundations",
    lead: "The same request displays differently for two users. Find what the calculator should read.",
    steps: [
      { id: "see-stored-amount", title: "Add the amount, not its label", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The US screen shows PR-1042 as 540.00 and another locale shows 540,00. Purchasing needs to add this request to another amount in the same currency. Renaming a choice label is another way the screen can change without changing what a row stores.</p>" },
      { id: "stored-amount-rule", title: "Calculate with the stored number", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="stored-amount-rule-raw" tabindex="-1"><strong>Calculate with the stored number.</strong> Read 540 for arithmetic and display the text appropriate for the reader. Dataverse calls these the raw and formatted values. A separator changes the presentation, not the amount or its currency.</p>
<p id="stored-amount-rule-definition" tabindex="-1"><strong>Changing a display label is not updating a row.</strong> Renaming Pending approval in the choice definition does not change the numeric value on PR-1042 or other rows. The option and its labels are model metadata; the value stored on an individual request is row data.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Choose the source for a total and predict the result of renaming an approval option.</p>" },
    ],
    worked: { kind: "comparison", label: "PR-1042 values", title: "What software reads vs. what people see", reference: "PR-1042",
      rows: [
        { label: "Same amount", before: "Stored number 540", after: "Formatted as 540.00 or 540,00" },
        { label: "Same approval state", before: "Stored choice 100000001 in the sample model", after: "A localized label such as Pending approval" },
      ],
    },
    result: "The calculator gets 540 in both locales. Changing a choice label alone leaves the number stored on each request unchanged.",
    practice: [
      { questionId: "M01.L05.Q01", ruleAnchor: "stored-amount-rule-raw" },
      { questionId: "M01.L05.Q02", ruleAnchor: "stored-amount-rule-definition" },
    ],
    reviews: [
      {
        id: "recall-m01-l05-raw", practiceId: "M01.L05.Q01",
        prompt: "A billing dashboard needs a total from two amounts in the same currency. The input also contains locale-formatted strings with different grouping and decimal separators. What should the total use?",
        correctOption: "typed", options: [
          { id: "typed", text: "The numeric amounts returned by the service.", reason: "The numeric fields can be added without interpreting display separators." },
          { id: "preferred-locale", text: "The display strings, parsed as if both came from the same locale.", reason: "That can misread an amount when formatting differs." },
          { id: "comma-order", text: "The strings, after sorting them by comma placement.", reason: "String order does not give a sum and separators are not numeric data." },
        ],
      },
      {
        id: "recall-m01-l05-definition", practiceId: "M01.L05.Q02",
        prompt: "An issue tracker administratively renames the Closed – duplicate label to Duplicate report without changing that option’s stored value. What happens to existing tickets in that state?",
        correctOption: "new-label", options: [
          { id: "cleared", text: "Their stored state is cleared until users choose it again.", reason: "The option value is still defined and present on those tickets." },
          { id: "new-label", text: "They can display the new label without changing their stored state.", reason: "The label belongs to the definition; the stored option value did not change." },
          { id: "new-option", text: "They move to a newly created state.", reason: "A rename is not the creation of a new option." },
        ],
      },
    ],
  },
] satisfies readonly GuidedLessonSpec[];
