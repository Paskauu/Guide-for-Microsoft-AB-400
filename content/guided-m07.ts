import type { GuidedLessonSpec } from './guided-types';

export const guidedM07 = [
  {
    lessonId: "M07.L01", title: "Edit a title without saving it", topic: "Building Power Apps code apps",
    lead: "Maya changes the words in the box on PR-1042. The stored request has not changed yet.",
    steps: [
      { id: "see-request-title-draft", title: "Edit a title without saving it", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The app keeps a local draft while Maya types “Reception equipment.” The screen can show her edit immediately, but must not show Saved until the receiving operation confirms it.</p>" },
      { id: "request-title-draft-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="request-title-draft-local" tabindex="-1"><strong>Change what the screen remembers, then save separately.</strong> In React, calling <code>setTitle</code> updates local state and requests a render. This input handler has no generated service call. A write needs a deliberate operation and a verified outcome under the intended permissions.</p>
<p id="request-title-draft-shape" tabindex="-1"><strong>Use the result’s status to know what facts it contains.</strong> Check <code>state.kind</code> before reading <code>requestId</code>. The saved alternative contains the identity; idle, saving, or failed do not promise it. TypeScript calls choosing the narrower shape by this check narrowing a union.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "Screen, service and saved row", title: "Edit a title without saving it",
      items: [
        { label: "Type the title", detail: "The input handler updates a value remembered by the screen. The draft is marked unsaved." },
        { label: "Select Save", detail: "The app calls its generated service and shows that the write is pending." },
        { label: "Read the result", detail: "Only a confirmed success establishes Saved with the request identity. If it fails, retain the appropriate draft for correction." },
      ],
    },
    result: "The draft text can be visible before there is any write. The saved label and reference appear only after a confirmed write.",
    practice: [
      { questionId: "M07.Q02", ruleAnchor: "request-title-draft-local" },
      { questionId: "M07.L01.Q02", ruleAnchor: "request-title-draft-shape" },
    ],
    reviews: [
      {
        id: "recall-m07-l01-local", practiceId: "M07.Q02",
        prompt: "A training app’s editor immediately shows a revised course name as staff type. There is no service call in the edit handler. What happened?",
        correctOption: "rendered-draft", options: [
          { id: "updates-store", text: "The published name changed on the server.", reason: "The local edit made no persistence request." },
          { id: "rendered-draft", text: "The editor rendered a local draft; publication is still a separate operation.", reason: "Editing what the user sees does not change the stored course." },
          { id: "parent-wrote", text: "The title setter passed the update to the server through the parent automatically.", reason: "A local state setter alone provides no such write path." },
        ],
      },
      {
        id: "recall-m07-l01-shape", practiceId: "M07.L01.Q02",
        prompt: "A refund screen’s result is Waiting, Failed with a message, or Issued with a receipt number. When can it show a receipt number from that result?",
        correctOption: "only-issued", options: [
          { id: "only-issued", text: "After checking that the result is Issued.", reason: "Only the Issued alternative provides the receipt field." },
          { id: "waiting", text: "While Waiting, if the user clicked Refund.", reason: "A click does not supply a result or receipt." },
          { id: "any-result", text: "Read it on every result and use a dummy number on failure.", reason: "That invents evidence where the declared result has none." },
        ],
      },
    ],
  },
  {
    lessonId: "M07.L02", title: "Read the Test document through the Test connection", topic: "Building Power Apps code apps",
    lead: "Maya needs PR-1042’s supporting link in Test. Keep the app’s integration portable without copying Development sign-in settings.",
    steps: [
      { id: "see-documents-connection", title: "Read the Test document through the Test connection", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Configure the SharePoint site and Supporting Documents list. Use the generated reader for that list. When the app moves in a solution, resolve its connection reference to the authenticated Test connection and read as the intended Test user.</p>" },
      { id: "documents-connection-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="documents-connection-portable" tabindex="-1"><strong>Keep the app’s reference portable and choose the live connection in Test.</strong> A solution connection reference can point to the authenticated connection appropriate to each environment. That instance still needs working credentials and access to the intended source. A shared connector defines the operation, not the user’s permissions.</p>
<p id="documents-connection-identity" tabindex="-1"><strong>Follow the identity used by the call that was denied.</strong> Opening the app or successfully reading a directory profile does not establish SharePoint list access. Find the actual executing identity and verify the configured binding and the receiving list’s permissions for that call.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "From connector to document link", title: "Read the Test document through the Test connection",
      items: [
        { label: "Choose the list", detail: "The configured data source identifies the SharePoint site and Supporting Documents list." },
        { label: "Bind in Test", detail: "Resolve the app’s connection reference to the Test connection instead of copying a Development connection ID." },
        { label: "Run the generated read", detail: "The intended user receives the expected Test link. Confirm both the source and the user’s access." },
      ],
    },
    result: "The working Test link came from the expected list under the intended access, not merely from a successful sign-in.",
    practice: [
      { questionId: "M07.L02.Q01", ruleAnchor: "documents-connection-portable" },
      { questionId: "M07.L02.Q03", ruleAnchor: "documents-connection-identity" },
    ],
    reviews: [
      {
        id: "recall-m07-l02-portable", practiceId: "M07.L02.Q01",
        prompt: "A maintenance solution reads an inspection list in a training site before rollout. Production has its own authenticated connection. What should the solution use?",
        correctOption: "resolve-production", options: [
          { id: "copy-training", text: "Use the training connection ID unchanged in Production.", reason: "The ID identifies a different authenticated instance and may not be appropriate in Production." },
          { id: "resolve-production", text: "Bind the solution connection reference to the approved Production connection and test the list read.", reason: "The integration definition remains portable while runtime access uses the actual target binding." },
          { id: "connector-only", text: "Specify the connector and assume the appropriate sign-in is selected.", reason: "A shared connector definition does not verify the authenticated instance." },
        ],
      },
      {
        id: "recall-m07-l02-identity", practiceId: "M07.L02.Q03",
        prompt: "A shift app opens and displays a worker’s profile, but the incident list denies its read. Which investigation uses the strongest evidence?",
        correctOption: "trace-list", options: [
          { id: "app-edit", text: "Grant the worker edit access to the app.", reason: "App editing does not directly supply incident-list read permission." },
          { id: "profile", text: "Fix the profile call first because both requests use the same screen.", reason: "The profile already works; the rejected dependency is the incident list." },
          { id: "trace-list", text: "Trace the list call’s binding and effective identity, then check that identity’s source access.", reason: "That checks the boundary that produced the denial." },
        ],
      },
    ],
  },
  {
    lessonId: "M07.L03", title: "Add the table that actually holds the items", topic: "Building Power Apps code apps",
    lead: "PR-1042’s header opens, but its item rows need a different source and query.",
    steps: [
      { id: "see-request-line-source", title: "Add the table that actually holds the items", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Maya already reads Purchase Request from Dataverse and links from Supporting Documents. To show items, add the separate Request Line source using its logical table name <code>prm_requestline</code> and inspect its generated reader.</p>" },
      { id: "request-line-source-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="request-line-source-table" tabindex="-1"><strong>Add a source for the table that owns the rows.</strong> Set up the native Dataverse source with the logical table name in the intended environment, then inspect the generated model and service. A header’s business reference or row ID identifies a record, not the related table to add.</p>
<p id="request-line-source-page" tabindex="-1"><strong>A page is not proof of a complete collection.</strong> Read the response’s supported continuation information. A page limit constrains how many matching records arrive now; it does not say there are no more. Show a further-load action or fetch the following pages according to the task.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "Three reads, three responsibilities", title: "Add the table that actually holds the items",
      items: [
        { label: "Supporting Documents", detail: "Returns document links, not Dataverse item rows." },
        { label: "Purchase Request", detail: "The existing read returns the PR-1042 header and still does after the new setup." },
        { label: "Request Line", detail: "The newly added native Dataverse source supplies a generated model and a way to query item rows related to that header." },
      ],
    },
    result: "The app can ask for lines without changing what the existing header call returns. It must still verify the query and access in the target.",
    practice: [
      { questionId: "M07.L03.Q01", ruleAnchor: "request-line-source-table" },
      { questionId: "M07.L03.Q02", ruleAnchor: "request-line-source-page" },
    ],
    reviews: [
      {
        id: "recall-m07-l03-table", practiceId: "M07.L03.Q01",
        prompt: "A scheduling app reads an Event header but must show Session rows from a separate Dataverse table. What comes before writing the Session read?",
        correctOption: "add-session", options: [
          { id: "header-label", text: "Change the Event screen heading to Sessions and call its existing reader.", reason: "Screen text cannot change what table a generated reader uses." },
          { id: "add-session", text: "Add the Session table by its logical name and inspect the generated service.", reason: "That gives the caller a contract for the actual session rows." },
          { id: "add-event-id", text: "Add one event row’s unique ID as the new data source.", reason: "A record ID is not a table name." },
        ],
      },
      {
        id: "recall-m07-l03-page", practiceId: "M07.L03.Q02",
        prompt: "A permit archive shows 25 inspections and returns a continuation. A printout must include all matching inspections. What should it do?",
        correctOption: "continue-permits", options: [
          { id: "continue-permits", text: "Follow the supported continuation until it is exhausted.", reason: "The first page is not the full set when another is available." },
          { id: "print-first", text: "Print 25 rows and label them all inspections.", reason: "The reply explicitly leaves more records to load." },
          { id: "change-filter", text: "Remove the inspection filter for the following page.", reason: "That would change the requested set rather than complete it." },
        ],
      },
    ],
  },
  {
    lessonId: "M07.L04", title: "Send a saved draft for review", topic: "Building Power Apps code apps",
    lead: "PR-1042 is in Draft. Maya needs the service to change it to Pending approval, not merely check whether it is ready.",
    steps: [
      { id: "see-request-submit-operation", title: "Send a saved draft for review", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The teaching app uses an existing submission command in the target environment. It sends PR-1042’s identity through the generated caller and waits for the business result before updating the screen.</p>" },
      { id: "request-submit-operation-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="request-submit-operation-transition" tabindex="-1"><strong>Choose a write when the task must change saved state.</strong> A documented side-effect-free Dataverse Function can answer a question; it cannot perform the submission. Use a suitable side-effecting Action or another trusted write with the right authorization, validation and result.</p>
<p id="request-submit-operation-exists" tabindex="-1"><strong>A local name cannot create the receiving operation.</strong> If discovery does not show the action, check the intended environment, search, permissions and whether the backend definition really exists. Generate a caller only from the verified operation and its supported definition.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "Discover, call and interpret the operation", title: "Send a saved draft for review",
      items: [
        { label: "Find the command", detail: "Verify the target operation exists and is defined to request the submission transition." },
        { label: "Call for PR-1042", detail: "Use the generated input contract for the intended row and let the service check permissions and current state." },
        { label: "Show the confirmed result", detail: "The example moves Draft to Pending approval. A manager’s later approval is a separate result." },
      ],
    },
    result: "A confirmed transition shows Pending approval. A read-only check or an invented frontend service name could not produce that outcome.",
    practice: [
      { questionId: "M07.L04.Q02", ruleAnchor: "request-submit-operation-transition" },
      { questionId: "M07.L04.Q01", ruleAnchor: "request-submit-operation-exists" },
    ],
    reviews: [
      {
        id: "recall-m07-l04-transition", practiceId: "M07.L04.Q02",
        prompt: "A library system can check HoldEligible without writing. A librarian needs to place a real hold. Which operation fits?",
        correctOption: "place-hold", options: [
          { id: "use-check", text: "Use HoldEligible and mark the item held in the UI.", reason: "An eligibility answer does not change the stored hold." },
          { id: "place-hold", text: "Use an authorized hold operation that writes the state and reports the result.", reason: "The operation’s contract matches the required change." },
          { id: "read-again", text: "Reload the current item and interpret its presence as an accepted hold.", reason: "A read does not establish this new transition." },
        ],
      },
      {
        id: "recall-m07-l04-exists", practiceId: "M07.L04.Q01",
        prompt: "A field app cannot discover ScheduleInspection in Test. A teammate adds a local class by that name. What still needs verification?",
        correctOption: "verify-backend", options: [
          { id: "rename-client", text: "Give the local class an exact matching name and deploy just the app.", reason: "Naming a caller does not install the service it calls." },
          { id: "use-table-read", text: "Point the class at a table read and call the inspection scheduled.", reason: "A read cannot replace the missing scheduling operation." },
          { id: "verify-backend", text: "Check for the real authorized operation in Test and use its actual definition.", reason: "A supported backend must exist and be usable before the caller can perform the write." },
        ],
      },
    ],
  },
  {
    lessonId: "M07.L05", title: "Catch a successful read from the wrong site", topic: "Building Power Apps code apps",
    lead: "The Test app opens PR-1042’s document, but the link points to Development. Fix the destination, not the working sign-in.",
    steps: [
      { id: "see-wrong-document-site", title: "Catch a successful read from the wrong site", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Keep the authenticated Test connection. Check where the Supporting Documents configuration resolves: a working connection may be allowed to read both sites and still produce the wrong result.</p>" },
      { id: "wrong-document-site-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="wrong-document-site-destination" tabindex="-1"><strong>Verify where the setting resolves, not just whether the read works.</strong> For supported tabular references, the environment variable selects the dataset or table; the connection supplies authentication. A Test identity may have permission to read Development. Check the effective destination against what the release intended.</p>
<p id="wrong-document-site-flow-access" tabindex="-1"><strong>Test the runtime user’s permission separately from maker setup.</strong> A maker may add an eligible flow through its configured connections. The actual user still needs supported Dataverse permission to invoke it. Verify the operation as that user before claiming availability.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "Check each dependency’s actual outcome", title: "Catch a successful read from the wrong site",
      items: [
        { label: "Read succeeds", detail: "The returned link is from Development. Treat it as a wrong target, not successful Test setup." },
        { label: "Correct the target", detail: "Fix the dataset setting behind Supporting Documents; keep the working connection binding." },
        { label: "Read as the intended user", detail: "Check the actual resulting site and link. The sample now returns the expected Test document." },
      ],
    },
    result: "The link, not just the success response, confirms this part of Test configuration. It says nothing about whether separate flow or agent calls work.",
    practice: [
      { questionId: "M07.L05.Q03", ruleAnchor: "wrong-document-site-destination" },
      { questionId: "M07.L05.Q01", ruleAnchor: "wrong-document-site-flow-access" },
    ],
    reviews: [
      {
        id: "recall-m07-l05-destination", practiceId: "M07.L05.Q03",
        prompt: "A staging portal passes its read health check but displays a roster from the training site. Its staging connection signs in successfully. Which check should come first?",
        correctOption: "check-resolution", options: [
          { id: "new-login", text: "Replace the connection because every wrong-site read is an authentication failure.", reason: "The read could authenticate correctly against the wrong site." },
          { id: "accept-status", text: "Accept the check because it returned success.", reason: "Success does not identify the intended dataset." },
          { id: "check-resolution", text: "Inspect the resolved roster destination and compare the returned site with the staging target.", reason: "This tests the mismatch observed while keeping proven sign-in separate." },
        ],
      },
      {
        id: "recall-m07-l05-flow-access", practiceId: "M07.L05.Q01",
        prompt: "An administrator adds the approved dispatch flow to the app; a dispatcher can open the app but cannot invoke the flow. What should be checked?",
        correctOption: "check-invoker", options: [
          { id: "check-invoker", text: "Check the dispatcher’s actual flow invocation permission in Dataverse.", reason: "Successful setup and app access do not establish runtime invocation rights." },
          { id: "rebuild-only", text: "Rebuild the same files because the maker could set it up.", reason: "Compilation does not supply the missing permission." },
          { id: "mark-complete", text: "Show dispatch complete since the flow is registered.", reason: "Registration does not prove that the user started the flow or completed the dispatch." },
        ],
      },
    ],
  },
] satisfies GuidedLessonSpec[];
