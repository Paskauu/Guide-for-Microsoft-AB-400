import type { GuidedLessonSpec } from './guided-types';

export const guidedM15 = [
  {
    lessonId: 'M15.L01', title: 'Get the missing column into Test', topic: 'Solution dependencies and release inventory',
    lead: 'Test refuses to install the approval view. Find what it needs, who supplies it, and what still has to be ready after import.',
    steps: [
      { id: 'trace-the-missing-policy-column', title: 'Follow the missing-column report to its owner', label: 'Trace the failed import', eyebrow: 'Worked example', html: '<p>Test has Purchase Core 1.0. The Purchase Management 1.4 candidate P1400 needs the new policy column for its approval view. Deliver the approved Core 2.0 prerequisite first, then retry P1400. In the prepared trace the missing-column error is gone.</p>' },
      { id: 'purchase-release-inventory-rule', title: 'Name the component provider and account for what the package cannot carry', label: 'Read the dependency inventory', eyebrow: 'Explanation', html: `<p id="install-the-component-provider-first" tabindex="-1"><strong>Install the thing the view needs before the view itself.</strong> Trace the approval view to <code>ab_policycode</code>, then to its compatible provider, Purchase Core 2.0. Check the revision present in Test before retrying. That requires relationship is a solution dependency.</p>
<p id="prepare-reference-rows-separately" tabindex="-1"><strong>A table definition does not bring its supplier records.</strong> Inventory the approved supplier rows as their own deliverable with a target and an owner. Check the live adapter and its permissions separately too. Solving a missing column does not prove any of those prerequisites.</p>` },
      { id: 'guided-practice', title: 'Choose the import order and identify missing data', label: 'Practice reading dependencies', eyebrow: 'Guided practice', html: '<p>Resolve the view’s missing-column dependency, then decide how the required supplier rows will reach Test.</p>' },
    ],
    worked: { kind: 'sequence', label: 'P1400 / release inventory', title: 'Follow each requirement to its supplier', items: [
      { label: 'Approval view → policy column', detail: 'The view references ab_policycode; the import report names it.' },
      { label: 'Policy column → Purchase Core 2.0', detail: 'Test has 1.0. Deliver the compatible foundation first and retry the candidate.' },
      { label: 'Submit flow → custom API and implementation', detail: 'Review that dependency chain separately from the view.' },
      { label: 'Supplier rows and external ERP', detail: 'Verify required records, adapter, connection identity and receiving service in the target.' },
    ] },
    result: 'The prepared retry clears the missing-column error. It does not establish supplier data or external service readiness.',
    depth: { label: 'Keep source and package identities distinct', html: '<p>In the prepared release S42 identifies reviewed unmanaged Development source and P1400 identifies the managed archive for downstream Test. A later S43 edit does not change the captured ZIP or the installed target.</p>' },
    practice: [
      { questionId: 'M15.Q02', ruleAnchor: 'install-the-component-provider-first' },
      { questionId: 'M15.L01.Q01', ruleAnchor: 'prepare-reference-rows-separately' },
    ],
    reviews: [
      { id: 'recall-m15-l01-repair-queue', practiceId: 'M15.Q02', correctOption: 'deliver-repair-core', prompt: 'A repair queue will not import because its warranty column is missing. The import report identifies the column, and only Service Core 3 supplies it. Test has Core 2. What is the next approved delivery step?', options: [
        { id: 'retry-repair-queue', text: 'Retry the queue import before changing Test.', reason: 'The missing prerequisite would still be absent.' },
        { id: 'deliver-repair-core', text: 'Verify the required column and deliver compatible Core 3 before the queue.', reason: 'The evidence points to the provider and the required order.' },
        { id: 'replace-warranty-column', text: 'Point the queue at an unrelated existing column to clear the report.', reason: 'That changes the approved behavior instead of supplying the required definition.' },
      ] },
      { id: 'recall-m15-l01-depot-rows', practiceId: 'M15.L01.Q01', correctOption: 'prepare-depot-records', prompt: 'A shipping solution imports a Depot table into a new Test environment. A route check needs three approved depot records. What belongs in the release inventory?', options: [
        { id: 'inherit-depot-data', text: 'Only the table definition; the records come with it.', reason: 'Import of the definition does not establish the presence of business reference rows.' },
        { id: 'skip-depot-check', text: 'Only the route check because Test can use any depot codes.', reason: 'The check requires three specifically approved records.' },
        { id: 'prepare-depot-records', text: 'List the definition and the separately prepared target records, with an owner for each.', reason: 'Schema transport and data preparation have different completion evidence.' },
      ] },
    ],
  },
  {
    lessonId: 'M15.L02', title: 'Catch the order going to Test', topic: 'Environment variables and target settings',
    lead: 'Production installs the purchase package, but the order check calls the Test address. Check what Production actually uses.',
    steps: [
      { id: 'follow-the-wrong-erp-address', title: 'Find the saved address the order actually used', label: 'See the Production check', eyebrow: 'Worked example', html: '<p>Production imports P1400 and resolves the intended 1000 USD threshold. The order check still sends a request to the Test address. Hold the release, correct the saved Production value and repeat the check against the intended destination.</p>' },
      { id: 'target-setting-resolution-rule', title: 'Verify the effective destination and the value that supplied it', label: 'Resolve target settings', eyebrow: 'Explanation', html: `<p id="verify-the-effective-target-address" tabindex="-1"><strong>Compare where the request went with where it should go.</strong> A correct threshold and an import receipt do not establish the ERP destination. Compare the resolved address to the approved target matrix. After correction, check the affected operation and its actual destination.</p>
<p id="resolve-current-before-default" tabindex="-1"><strong>Use the saved value for this environment if it applies.</strong> If Test has a current threshold of 1200, the definition’s default of 1000 does not override it. Fall back to the default only if no applicable current value exists. Validate the number, currency and intended policy before acting. This named configurable setting is an environment variable.</p>` },
      { id: 'guided-practice', title: 'Explain import success with a wrong endpoint', label: 'Practice checking target values', eyebrow: 'Guided practice', html: '<p>Decide what passes and what fails in Production. Then resolve a different threshold in Test.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Prepared P1400 settings', title: 'Resolve the value before using it', items: [
      { label: 'Definition', detail: 'Declares the setting name and type; the example threshold default is 1000.' },
      { label: 'Applicable current value', detail: 'Test’s 1200 takes precedence; without a current value the consumer would use 1000.' },
      { label: 'Separate endpoint setting', detail: 'Despite the correct Production threshold, the trace points to erp-test.example.invalid.' },
      { label: 'Verify after correction', detail: 'Compare with erp-prod.example.invalid and check the affected request under the intended binding.' },
    ] },
    result: 'The prepared release is held because the endpoint is wrong. Resolve and verify each setting independently before acceptance.',
    depth: { label: 'Distinguish destination, connection and authorization', html: '<p>A connection reference points to a separately authenticated connection. A site or endpoint setting names where to send the operation; neither the address nor the import mapping grants the principal access. The technical JSON is a target settings example, not working credentials.</p>' },
    practice: [
      { questionId: 'M15.L02.Q02', ruleAnchor: 'verify-the-effective-target-address' },
      { questionId: 'M15.Q04', ruleAnchor: 'resolve-current-before-default' },
    ],
    reviews: [
      { id: 'recall-m15-l02-support-site', practiceId: 'M15.L02.Q02', correctOption: 'check-support-destination', prompt: 'A live support app opens a document library successfully, but its connection trace shows the training site. The import had no errors. What should the release team do?', options: [
        { id: 'check-support-destination', text: 'Hold acceptance, correct the destination and verify a real read from the intended site.', reason: 'The read and import succeeded against a destination the release did not approve.' },
        { id: 'grant-site-admin', text: 'Add a wider library role and accept the release.', reason: 'The problem is where the request went, not the role on that destination.' },
        { id: 'accept-title-match', text: 'Accept if filenames match those on the live site.', reason: 'Similar fixtures cannot prove the source of the read.' },
      ] },
      { id: 'recall-m15-l02-return-window', practiceId: 'M15.Q04', correctOption: 'check-return-override', prompt: 'A return window defaults to 30 days. The regional environment has an applicable current value of 14. Which value should the consumer use for its regional check?', options: [
        { id: 'always-use-default', text: 'Use 30 because it shipped with the definition.', reason: 'The default is used only if an applicable current value is absent.' },
        { id: 'check-return-override', text: 'Resolve 14 and confirm it is the valid approved value for this region.', reason: 'The applicable current value wins, but resolution alone does not prove the policy is appropriate.' },
        { id: 'allow-either-window', text: 'Treat either window as valid because both settings exist.', reason: 'The consumer needs one effective value under the declared precedence.' },
      ] },
    ],
  },
  {
    lessonId: 'M15.L03', title: 'Find why Test still stops at 80 characters', topic: 'Solution layers, updates and upgrades',
    lead: 'The package says 160, but Test refuses a 90-character entry. Find which saved change supplies the limit Test uses.',
    steps: [
      { id: 'compare-the-three-column-layers', title: 'Find the active limit on the text column', label: 'Compare the installed and active values', eyebrow: 'Worked example', html: '<p>Test has the right candidate P1400, including the 160-character limit. It still rejects 90 characters. An active local change sets the actual limit to 80. Confirm why the change exists before removing or replacing it.</p>' },
      { id: 'effective-value-and-removal-rule', title: 'Inspect which value is active and choose how to remove obsolete parts', label: 'Reason about the installed layers', eyebrow: 'Explanation', html: `<p id="inspect-effective-component-layers" tabindex="-1"><strong>Check what was installed and what the target actually uses.</strong> Match the environment and candidate to the release record, then inspect the column’s stack of changes, or solution layers. The active unmanaged layer supplies 80 for this property even though the managed candidate contains 160. Some app, form and sitemap changes merge differently.</p>
<p id="plan-supported-component-removal" tabindex="-1"><strong>An item missing from the ZIP may still be in the target.</strong> A solution update retains components omitted from the new package. If removal is intended, plan a supported upgrade and check dependencies and data effects before applying it. A staged upgrade can already affect effective behavior.</p>` },
      { id: 'guided-practice', title: 'Diagnose the old limit and plan an intentional removal', label: 'Practice selecting the right change', eyebrow: 'Guided practice', html: '<p>Decide what proves an override rather than a wrong ZIP. Then choose a path to remove a component the new version omits.</p>' },
    ],
    worked: { kind: 'sequence', label: 'Prepared Test column stack', title: 'Read from active to older changes', items: [
      { label: 'Active unmanaged: 80', detail: 'This column uses the local setting, so 90 is rejected.' },
      { label: 'Managed candidate: 160', detail: 'The reviewed value is installed beneath the local customization.' },
      { label: 'Older managed base: 100', detail: 'An older configuration is present but not active for this property.' },
      { label: 'Inspect before changing', detail: 'Name the owner and reason for the local change; check this property rather than assume every component behaves the same way.' },
    ] },
    result: 'The 90-character test fails because the effective limit is 80, not because the 160-character package is missing.',
    depth: { label: 'Plan recovery separately from business data', html: '<p>Choose known-good artifacts, configuration recovery and target restore options before release. Do not assume an old ZIP can downgrade a solution or undo a committed ERP order. Managed removal can remove data, and business compensation needs separate authority and evidence.</p>' },
    practice: [
      { questionId: 'M15.L03.Q01', ruleAnchor: 'inspect-effective-component-layers' },
      { questionId: 'M15.Q08', ruleAnchor: 'plan-supported-component-removal' },
    ],
    reviews: [
      { id: 'recall-m15-l03-inspection-limit', practiceId: 'M15.L03.Q01', correctOption: 'read-inspection-layers', prompt: 'A maintenance app should accept a 150-character inspection note. Test still stops at 120 after the release. What evidence separates delivery of the wrong ZIP from a local override?', options: [
        { id: 'record-development-note', text: 'Show that a 150-character note worked in Development.', reason: 'That environment has a different installed configuration.' },
        { id: 'read-inspection-layers', text: 'Verify the target and installed artifact, then inspect the property’s layers and effective value.', reason: 'Those observations tell whether the intended value was delivered but overridden in Test.' },
        { id: 'rerun-import-only', text: 'Repeat the import and keep only its success response.', reason: 'That does not expose the value Test actually applies.' },
      ] },
      { id: 'recall-m15-l03-retire-rating', practiceId: 'M15.Q08', correctOption: 'plan-rating-removal', prompt: 'A new version drops an obsolete rating column, and the approved goal is to remove it from the target after checking dependencies and retained data. What release method fits?', options: [
        { id: 'apply-simple-update', text: 'Import it as an update because package absence removes the column.', reason: 'An update retains omitted components.' },
        { id: 'uninstall-and-reinstall', text: 'Uninstall the old solution immediately and then import the new version.', reason: 'That risks unrelated dependency and data loss without reviewing either.' },
        { id: 'plan-rating-removal', text: 'Use a supported upgrade plan with dependency and data impact checks before removal.', reason: 'Upgrade is the path that can remove omitted managed components under the applicable conditions.' },
      ] },
    ],
  },
  {
    lessonId: 'M15.L04', title: 'Stop the bad delivery before import', topic: 'Power Platform pipelines',
    lead: 'The package passed Test. The proposed Production connection still uses a training account. Stop that run at the right boundary.',
    steps: [
      { id: 'trace-the-blocked-production-stage', title: 'Keep the candidate and reject the bad target proposal', label: 'See where the delivery stops', eyebrow: 'Worked example', html: '<p>Maya requests delivery of P1400 after Test. The Production proposal binds documents to a training account. The target check rejects that run before import. A report written after import could find the mistake, but could not prevent it.</p>' },
      { id: 'promotion-and-target-gates-rule', title: 'Check the target before import and carry the same package forward', label: 'Decide where the gate belongs', eyebrow: 'Explanation', html: `<p id="reject-before-the-import" tabindex="-1"><strong>Put the stop before the operation you want to prevent.</strong> A Power Platform pipeline predeployment gate checks this run’s target settings, then completes or rejects that stage run through the supported action. A successful check flow by itself is not the pipeline’s gate result.</p>
<p id="promote-the-captured-candidate" tabindex="-1"><strong>Carry forward the package Test saw, not today’s Development changes.</strong> After the applicable first-stage pre-export gate, the pipeline captures and protects the artifact. Later stages promote that candidate with their own target settings and identities; they do not re-export Development.</p>` },
      { id: 'guided-practice', title: 'Choose the preventive gate and identify the promoted artifact', label: 'Practice managing stage boundaries', eyebrow: 'Guided practice', html: '<p>Place the bad-destination check before import. Then decide what to promote if Development changes after export.</p>' },
    ],
    worked: { kind: 'sequence', label: 'P1400 / Power Platform host pipeline', title: 'Follow the candidate through separate roles', items: [
      { label: 'Maya requests', detail: 'If the first-stage pre-export gate is enabled, the host waits before capturing P1400.' },
      { label: 'Same artifact progresses', detail: 'The package accepted in Test is the candidate for Production.' },
      { label: 'Check the Production proposal', detail: 'The training account fails the predeployment check; this stage run stops.' },
      { label: 'After an approved correction', detail: 'Leon approves through the supported path; DEPLOY-SP imports under its target role. Runtime checks still follow.' },
    ] },
    result: 'The prepared bad-connection run never imports in Production. The Test-approved artifact remains separate from that rejected binding.',
    depth: { label: 'Distinguish pending, rejected and imported runs', html: '<p>Pending delegated approval needs the supported status action for that run and configured delegate. Rejected is a distinct result. Successful import achieves neither ordinary requester access nor runtime acceptance by itself. Check extension support for the selected pipeline experience.</p>' },
    practice: [
      { questionId: 'M15.L04.Q02', ruleAnchor: 'reject-before-the-import' },
      { questionId: 'M15.Q10', ruleAnchor: 'promote-the-captured-candidate' },
    ],
    reviews: [
      { id: 'recall-m15-l04-finance-binding', practiceId: 'M15.L04.Q02', correctOption: 'gate-finance-stage', prompt: 'A finance deployment must never import with a sandbox payment endpoint. The proposed production run selects that endpoint. Which extension can prevent the import?', options: [
        { id: 'report-finance-import', text: 'Add a postdeployment report that flags the endpoint.', reason: 'A report after import cannot prevent the already completed delivery.' },
        { id: 'trust-package-check', text: 'Use a package check that does not read the proposed target settings.', reason: 'The defect belongs to the binding for this deployment, not necessarily to the package.' },
        { id: 'gate-finance-stage', text: 'Check the proposed binding at the predeployment gate and reject that stage run through its supported action.', reason: 'The result reaches the correct run before the import starts.' },
      ] },
      { id: 'recall-m15-l04-catalog-candidate', practiceId: 'M15.Q10', correctOption: 'keep-tested-catalog', prompt: 'The catalog pipeline exported and tested a package Tuesday. A maker edits Development on Wednesday before Production delivery. What should the pipeline promote for the Tuesday candidate?', options: [
        { id: 'keep-tested-catalog', text: 'Promote the already exported artifact with the reviewed Production settings.', reason: 'That preserves the exact artifact linked to Tuesday’s evidence.' },
        { id: 'reexport-catalog', text: 'Export Development again so Production always gets the newest edits.', reason: 'That could substitute an untested candidate.' },
        { id: 'copy-test-bindings', text: 'Keep the artifact and force Production to use all the Test bindings.', reason: 'Artifact continuity does not make the environments share configuration.' },
      ] },
    ],
  },
  {
    lessonId: 'M15.L05', title: 'Deliver the ZIP that Test actually checked', topic: 'Build Tools, YAML and release evidence',
    lead: 'B17 packed P1400 and Test checked it. Keep that exact archive attached to the Production record, even after source changes.',
    steps: [
      { id: 'trace-the-tested-zip', title: 'Transfer the saved P1400 instead of packing it again', label: 'Follow the exact archive', eyebrow: 'Worked example', html: '<p>B17 packages the reviewed S42 files as P1400. Test imports and checks that ZIP. Someone edits the source afterward. Production should consume the saved P1400 and use separately approved Production settings; the same filename on a new build does not prove it is the same package.</p>' },
      { id: 'build-to-target-evidence-rule', title: 'Connect the evidence and transfer the file', label: 'Keep the chain reviewable', eyebrow: 'Explanation', html: `<p id="record-the-source-to-target-chain" tabindex="-1"><strong>Keep a record of what changed hands.</strong> Link source revision, build run, identified ZIP, target run, applied settings and scoped checks. That record distinguishes candidate continuity from actual behavior. For P17 a successful import is true even when a Test endpoint makes Production acceptance fail.</p>
<p id="transfer-the-identifiable-zip" tabindex="-1"><strong>A path in one job does not put a file on another agent.</strong> Publish the identified archive and download it in the import job, or use an equivalent explicit transfer. A matching YAML variable or filename is only a location, not evidence that the tested archive arrived.</p>` },
      { id: 'guided-practice', title: 'Build a reviewable release record and pass the exact file between jobs', label: 'Practice source-to-target traceability', eyebrow: 'Guided practice', html: '<p>Choose the evidence to keep, then trace how a later agent gets the saved output of an earlier job.</p>' },
    ],
    worked: { kind: 'sequence', label: 'S42 → B17 → P1400', title: 'Follow the source and archive into each target', items: [
      { label: 'Source S42 and Build B17', detail: 'The reviewed source is supplied to the packaging task.' },
      { label: 'Artifact P1400', detail: 'Record the managed ZIP’s identity and transfer it deliberately across jobs.' },
      { label: 'Test T17', detail: 'Import P1400 with Test settings and attach the scoped purchase checks.' },
      { label: 'Production P17', detail: 'Import the same P1400. The prepared P17 settings point to Test, so hold runtime acceptance.' },
    ] },
    result: 'The trace establishes that Test and Production used P1400. It also shows the prepared Production configuration is wrong.',
    depth: { label: 'Read the YAML packaging inputs', html: '<p>A stage groups jobs and a job groups steps. The <code>PowerPlatformPackSolution@2</code> excerpt uses <code>$(solutionFolder)</code> for source and <code>$(artifactPath)</code> for output. Pack produces the archive; import consumes it. Neither the task label nor resolved path establishes transfer or runtime success.</p>' },
    practice: [
      { questionId: 'M15.L05.Q03', ruleAnchor: 'record-the-source-to-target-chain' },
      { questionId: 'M15.Q14', ruleAnchor: 'transfer-the-identifiable-zip' },
    ],
    reviews: [
      { id: 'recall-m15-l05-clinic-release', practiceId: 'M15.L05.Q03', correctOption: 'record-clinic-chain', prompt: 'A clinic app release passed in staging but Production opened the wrong records. A reviewer needs to distinguish the package from the Production settings. Which record would help?', options: [
        { id: 'record-clinic-chain', text: 'Keep the source, resolved artifact identity, target run, applied settings and actual Production read result together.', reason: 'It gives evidence for both what was deployed and what the app reached.' },
        { id: 'save-production-import-only', text: 'Keep just the Production import success message.', reason: 'The message does not establish the deployed candidate’s origin or the effective read target.' },
        { id: 'save-staging-results-only', text: 'Keep just the staging check and infer that Production used identical settings.', reason: 'Settings and identities can differ even with the same package.' },
      ] },
      { id: 'recall-m15-l05-queue-zip', practiceId: 'M15.Q14', correctOption: 'transfer-queue-zip', prompt: 'One build worker writes a reviewed queue solution to out/Queue.zip. An import job starts on a clean worker. What should the pipeline do before the import runs?', options: [
        { id: 'repeat-local-path', text: 'Repeat out/Queue.zip in the new job’s variables.', reason: 'A variable gives the new worker a path, not the previous worker’s file.' },
        { id: 'transfer-queue-zip', text: 'Publish the identified ZIP from the first worker and download it for the import job.', reason: 'An explicit handoff delivers the actual reviewed bytes across workers.' },
        { id: 'repack-queue-zip', text: 'Repack whatever source the import job checks out under the same filename.', reason: 'A new archive is not the one already reviewed.' },
      ] },
    ],
  },
] satisfies readonly GuidedLessonSpec[];
