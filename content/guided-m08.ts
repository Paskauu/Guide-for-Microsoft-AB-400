import type { GuidedLessonSpec } from './guided-types';

export const guidedM08 = [
  {
    lessonId: "M08.L01", title: "Prove that the published app reads Test documents", topic: "Deploying and troubleshooting code apps",
    lead: "A build produces files. It takes an actual run as Leon to show what the published Test app can read.",
    steps: [
      { id: "see-publish-to-test", title: "Prove that the published app reads Test documents", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Check that the intended build reached the Test environment and expected solution. Verify the Supporting Documents destination and authenticated connection, then have Leon open that version with his normal access.</p>" },
      { id: "publish-to-test-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="publish-to-test-artifact" tabindex="-1"><strong>Separate compiled output from delivery and use.</strong> A successful build proves the checked files could be produced. To establish a working release, connect that output to the target app and verify its real behavior as the intended user.</p>
<p id="publish-to-test-bindings" tabindex="-1"><strong>Identify both who connects and which data awaits them.</strong> A connection reference selects the authenticated connection. Dataset and table settings identify the source. Check both in Test, then confirm that the actual identity can read the configured source; neither valid setting proves the other.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "Build, publish and verify as the intended user", title: "Prove that the published app reads Test documents",
      items: [
        { label: "Compile", detail: "Produce the app files from the reviewed source. This has not exercised Test." },
        { label: "Publish and bind", detail: "Confirm the target version and environment, the Test document destination and the connection it actually uses." },
        { label: "Play as Leon", detail: "Open the published app and read PR-1042’s supporting documents. In the sample run, Leon sees the expected Test link." },
      ],
    },
    result: "The prepared run ties the published version to the correct document source and intended user. The local build alone proved none of those runtime facts.",
    practice: [
      { questionId: "M08.L01.Q01", ruleAnchor: "publish-to-test-artifact" },
      { questionId: "M08.L01.Q02", ruleAnchor: "publish-to-test-bindings" },
    ],
    reviews: [
      {
        id: "recall-m08-l01-artifact", practiceId: "M08.L01.Q01",
        prompt: "A relief center’s intake tool compiles locally after a fix; nobody has published or opened it in staging. What can the release note say?",
        correctOption: "built-only", options: [
          { id: "verified-live", text: "The staging fix works for intake staff.", reason: "Neither the stage deployment nor staff use was observed." },
          { id: "built-only", text: "The build passed; staging publication and runtime verification are still pending.", reason: "The statement matches the only completed check." },
          { id: "access-proved", text: "Staging permissions work because the build had no type errors.", reason: "Type checks do not exercise the intended identity’s data access." },
        ],
      },
      {
        id: "recall-m08-l01-bindings", practiceId: "M08.L01.Q02",
        prompt: "A training portal signs in to its storage but opens the live course list. Which evidence should release review capture?",
        correctOption: "both-checks", options: [
          { id: "both-checks", text: "The bound identity and connection, and the resolved training dataset and list.", reason: "Each answers a different question, and both must be correct." },
          { id: "identity-only", text: "Only the account details, because successful sign-in selects the correct list.", reason: "An account can have access to more than one list." },
          { id: "list-only", text: "Only the list address, because a correct address proves the user can read it.", reason: "Naming the target does not supply authorization." },
        ],
      },
    ],
  },
  {
    lessonId: "M08.L02", title: "Read what the browser blocked", topic: "Deploying and troubleshooting code apps",
    lead: "PR-1042 saves. A separate monitoring send is blocked before it reaches the receiver.",
    steps: [
      { id: "see-blocked-monitor-send", title: "Read what the browser blocked", label: "Worked example", eyebrow: "Worked example",
        html: "<p>Read the console record for the blocked destination and the browser rule it names. In this example it is the monitoring request, not the purchase save. Verify the required origin before considering any policy change.</p>" },
      { id: "blocked-monitor-send-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="blocked-monitor-send-directive" tabindex="-1"><strong>Look for the rule that governs the action the browser stopped.</strong> A browser fetch is an outgoing connection. In a Content Security Policy (CSP), <code>connect-src</code> is the directive relevant to this observed check. Confirm the exact origin and effective policy; loading a script and sending a request are different operations.</p>
<p id="blocked-monitor-send-receiver" tabindex="-1"><strong>A permitted browser connection still needs receiver authorization.</strong> A permission denial from the intended receiver is evidence that the browser reached it. Review the executing identity and the receiving operation’s permissions rather than widening the browser’s allowed destinations again.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "Browser check versus receiving-service check", title: "Read what the browser blocked",
      items: [
        { label: "Console records the block", detail: "The browser policy blocks the monitoring connection. There is no ingestion reply for that attempt." },
        { label: "Review the required destination", detail: "Compare the exact approved origin with the effective connection rule. Keep any proposed allowance narrow and check its environment scope." },
        { label: "Verify the next attempt", detail: "A receiver reply is new evidence about delivery or rejection; a browser policy change alone cannot grant receiver access." },
      ],
    },
    result: "The purchase save stays confirmed. Monitoring is a separate path that still needs an observed receiver outcome.",
    practice: [
      { questionId: "M08.L02.Q01", ruleAnchor: "blocked-monitor-send-directive" },
      { questionId: "M08.L02.Q03", ruleAnchor: "blocked-monitor-send-receiver" },
    ],
    reviews: [
      {
        id: "recall-m08-l02-directive", practiceId: "M08.L02.Q01",
        prompt: "An approved health dashboard runs its existing script, but the browser reports a CSP block on its fetch to the status service. Which rule relates directly to the fetch?",
        correctOption: "connect-source", options: [
          { id: "script-source", text: "The rule for loading scripts.", reason: "The script already ran; it was its connection that was blocked." },
          { id: "connect-source", text: "The effective connect-src directive for the status service’s origin.", reason: "That rule governs the kind of connection shown in the console." },
          { id: "frame-source", text: "The rule for embedding frames.", reason: "No embedded frame was involved in the fetch." },
        ],
      },
      {
        id: "recall-m08-l02-receiver", practiceId: "M08.L02.Q03",
        prompt: "A reporting app can now reach its approved metrics endpoint after a narrow policy correction. The endpoint sends a permission error. What should be investigated next?",
        correctOption: "review-grant", options: [
          { id: "expand-csp", text: "Allow more destinations in browser policy.", reason: "The intended receiver already responded; more destinations do not grant permission there." },
          { id: "claim-ingestion", text: "Treat the response as proof that metrics were accepted.", reason: "A permission error is a response, not acceptance." },
          { id: "review-grant", text: "Verify which identity sent the request and what the endpoint permits for it.", reason: "The remaining failure is at the receiving authorization boundary." },
        ],
      },
    ],
  },
  {
    lessonId: "M08.L03", title: "Keep a confirmed save separate from a missing chart event", topic: "Deploying and troubleshooting code apps",
    lead: "The app confirms PR-1042’s save, but the chart shows nothing. Trace the monitoring signal without writing the purchase again.",
    steps: [
      { id: "see-save-and-telemetry", title: "Keep a confirmed save separate from a missing chart event", label: "Worked example", eyebrow: "Worked example",
        html: "<p>The recorder in the example starts and attempts to send telemetry to Application Insights. The browser blocks that transmission. The business service has already provided a distinct success response for PR-1042.</p>" },
      { id: "save-and-telemetry-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="save-and-telemetry-delivery" tabindex="-1"><strong>Use the receiver for the save result and the telemetry path for the missing event.</strong> A running logger is not a guarantee of network delivery or ingestion. When the browser shows the export was blocked but the business operation gave confirmed success, keep both facts: the save succeeded and this signal did not reach its destination.</p>
<p id="save-and-telemetry-startup" tabindex="-1"><strong>Look earlier when the app could not start its logger.</strong> App telemetry cannot record its own missing initialization. If startup failed first, use platform startup evidence such as Monitor and an authorized browser reproduction of the failing resource or policy. Record what those sources actually observe.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "From app startup to received monitoring event", title: "Keep a confirmed save separate from a missing chart event",
      items: [
        { label: "Save result", detail: "The receiving purchase service confirms the write for PR-1042." },
        { label: "Application recorder", detail: "The app starts its logger and attempts to export the event." },
        { label: "Ingestion", detail: "The browser blocks the send; the chart lacks that event even though the purchase saved." },
      ],
    },
    result: "Keep the save confirmed and investigate export delivery. Repeating the business write just to fill the chart would not repair this signal path.",
    practice: [
      { questionId: "M08.L03.Q02", ruleAnchor: "save-and-telemetry-delivery" },
      { questionId: "M08.Q07", ruleAnchor: "save-and-telemetry-startup" },
    ],
    reviews: [
      {
        id: "recall-m08-l03-delivery", practiceId: "M08.L03.Q02",
        prompt: "A reservations service confirms booking B-72. Its analytics event is blocked before reaching the collector. Which response is accurate?",
        correctOption: "trace-event", options: [
          { id: "trace-event", text: "Keep the booking confirmed and investigate delivery of the analytics event.", reason: "The independent service result established the booking." },
          { id: "try-booking", text: "Resend the booking to produce a chart event.", reason: "That can repeat a business operation while leaving the export problem unchanged." },
          { id: "cancel-booking", text: "Mark the booking failed because the chart is empty.", reason: "A missing observation cannot override the confirmed write." },
        ],
      },
      {
        id: "recall-m08-l03-startup", practiceId: "M08.Q07",
        prompt: "A portal’s startup file fails to load before any application code executes. No custom event arrived. Where should the team look?",
        correctOption: "startup-evidence", options: [
          { id: "review-metric", text: "Use the app’s save-event logs to identify the startup file.", reason: "The app never reached its own logging code." },
          { id: "startup-evidence", text: "Review platform startup events and the browser’s resource record for the reproduction.", reason: "Those can observe an earlier failure than the app’s recorder." },
          { id: "no-problem", text: "Take the empty dashboard as proof that startup worked.", reason: "Startup can fail before any custom event is possible." },
        ],
      },
    ],
  },
  {
    lessonId: "M08.L04", title: "Diagnose the call behind “Save failed”", topic: "Deploying and troubleshooting code apps",
    lead: "Two Test attempts show the same message before the purchase write. The browser evidence points to different first checks.",
    steps: [
      { id: "see-save-failure-evidence", title: "Diagnose the call behind “Save failed”", label: "Worked example", eyebrow: "Worked example",
        html: "<p>In this prepared release, Save reads Supporting Documents before it writes PR-1042. In both attempts that dependency fails, so the purchase write does not start. Capture the resource, target and actual failure stage before choosing a fix.</p>" },
      { id: "save-failure-evidence-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="save-failure-evidence-reproduce" tabindex="-1"><strong>Record the action and its context before grouping incidents.</strong> Preserve the app version, environment, identity context, time, steps and observed failing stage for each attempt. Compare the evidence before assuming the same banner means the same fault.</p>
<p id="save-failure-evidence-permission" tabindex="-1"><strong>Investigate the denial at the service that returned it.</strong> A 403 with permission-specific details shows a receiver responded. Verify the executing identity, target and required grant for this operation; the status number does not tell you the precise missing privilege by itself.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "Two attempts with the same error banner", title: "Diagnose the call behind “Save failed”",
      items: [
        { label: "Attempt A: Browser block", detail: "The console names the blocked destination and there is no receiver reply. Verify the applicable browser rule and target first." },
        { label: "Attempt B: Permission denial", detail: "The list responds with an explicit denial. Inspect the identity and what it can read at the configured list." },
        { label: "In both cases", detail: "The dependency stopped the operation before the write. Preserve the real evidence rather than treating the banner as the cause." },
      ],
    },
    result: "The matching banners do not establish a shared cause. One attempt points to a browser policy check; the other points to the receiving service’s access decision.",
    practice: [
      { questionId: "M08.L04.Q01", ruleAnchor: "save-failure-evidence-reproduce" },
      { questionId: "M08.Q11", ruleAnchor: "save-failure-evidence-permission" },
    ],
    reviews: [
      {
        id: "recall-m08-l04-reproduce", practiceId: "M08.L04.Q01",
        prompt: "A training app and a live app both show “Cannot enroll.” One fails at startup and the other during the enrollment call. What should the first report preserve?",
        correctOption: "record-separately", options: [
          { id: "merge-banners", text: "Combine them as one incident based only on the text.", reason: "The message does not identify the failed stage or dependency." },
          { id: "record-separately", text: "Record each version, environment, caller, steps and earliest evidenced failure.", reason: "Those details let the team compare or separate the causes." },
          { id: "record-live-only", text: "Ignore the training failure because the live banner matches.", reason: "That drops relevant evidence before establishing whether they are related." },
        ],
      },
      {
        id: "recall-m08-l04-permission", practiceId: "M08.Q11",
        prompt: "A campus inventory list receives its request and sends a 403 with a list-access message. The browser logged no matching policy block. Which first check fits?",
        correctOption: "list-authority", options: [
          { id: "list-authority", text: "Check the request’s effective identity and its access to that list.", reason: "This follows the receiver’s explicit evidence without guessing the missing grant." },
          { id: "strip-policy", text: "Relax the browser policy until the list works.", reason: "The browser already reached the list service." },
          { id: "fix-layout", text: "Change the order of fields on the checkout form.", reason: "Layout is unrelated to a receiving authorization decision." },
        ],
      },
    ],
  },
  {
    lessonId: "M08.L05", title: "Load the pending queue without losing matches", topic: "Deploying and troubleshooting code apps",
    lead: "Show Leon the real pending requests rather than filtering a single page of mixed states after it loads.",
    steps: [
      { id: "see-pending-queue-performance", title: "Load the pending queue without losing matches", label: "Worked example", eyebrow: "Worked example",
        html: "<p>In Test, the queue for PR-1042 and other requests initially fetches a page of all states, then hides the closed rows. A blank first page can hide matches farther into the collection. Ask Dataverse for Pending approval and only the columns Leon needs.</p>" },
      { id: "pending-queue-performance-rule", title: "Explain the result", label: "Explanation", eyebrow: "Explanation",
        html: `<p id="pending-queue-performance-complete" tabindex="-1"><strong>Filter at the source and handle the matching pages.</strong> Apply the intended status filter before paging at the source. Follow supported continuation for more matches and distinguish a real empty result from a failed read or incomplete listing. Never widen access just to make the list look full.</p>
<p id="pending-queue-performance-model" tabindex="-1"><strong>Label modeled time as a prediction, not a benchmark.</strong> In the worked timing model, the independent 250 ms and 500 ms reads overlap and 250 ms of rendering follows, for 750 ms under those assumptions. Measure the real task under comparable conditions and check correct rows, freshness, errors and permissions before claiming a speedup.</p>` },
      { id: "guided-practice", title: "Make two decisions", label: "Guided practice", eyebrow: "Guided practice",
        html: "<p>Apply the two rules. Check an answer for feedback, or move on without answering.</p>" },
    ],
    worked: { kind: "sequence", label: "Measure the same task before and after", title: "Load the pending queue without losing matches",
      items: [
        { label: "Old query", detail: "The first page can contain only closed rows. Filtering just that page can present a false empty state." },
        { label: "Focused query", detail: "Dataverse filters for pending requests and returns the queue’s columns. Offer the next matching page if there is a continuation." },
        { label: "Verify the task", detail: "Observe first useful results and verify later matches, access and errors. In the separate timing model, overlapping independent reads assumes the slower read sets that portion of the wait." },
      ],
    },
    result: "Leon sees pending results when there are matches and can request more when available. The timing model is a hypothesis until the target task is measured.",
    practice: [
      { questionId: "M08.L05.Q01", ruleAnchor: "pending-queue-performance-complete" },
      { questionId: "M08.L05.Q03", ruleAnchor: "pending-queue-performance-model" },
    ],
    reviews: [
      {
        id: "recall-m08-l05-complete", practiceId: "M08.L05.Q01",
        prompt: "A returns dashboard downloads 20 mixed cases and finds no damaged returns in that page. Damaged returns can be on later pages. What should change?",
        correctOption: "query-damaged", options: [
          { id: "filter-larger", text: "Double the mixed page size and keep filtering it in the browser.", reason: "More mixed rows can still omit later matches." },
          { id: "query-damaged", text: "Ask the source for damaged returns and follow its matching continuation.", reason: "The filter applies to the collection, not just the rows already downloaded." },
          { id: "assume-none", text: "Show “No damaged returns” because the first mixed page has none.", reason: "A single mixed page does not provide that evidence." },
        ],
      },
      {
        id: "recall-m08-l05-model", practiceId: "M08.L05.Q03",
        prompt: "A parts-search redesign predicts a faster first useful result using a paper model of overlapping requests. It has not run in the target app. What should the report say?",
        correctOption: "prediction-only", options: [
          { id: "new-sla", text: "The deployed app now promises that latency on every query.", reason: "The model does not exercise the target workload or service." },
          { id: "count-render-only", text: "Measure rendering alone and describe that as complete search time.", reason: "That ignores network work needed to show a useful result." },
          { id: "prediction-only", text: "Report the prediction and verify end-to-end timing and correct results on the target.", reason: "This separates assumptions from observed user-task speed and correctness." },
        ],
      },
    ],
  },
] satisfies GuidedLessonSpec[];
