import type { GuidedLessonSpec } from './guided-types';

export const guidedM03L02 = {
  lessonId: 'M03.L02',
  title: 'Read a purchase queue',
  accent: 'without changing it',
  topic: 'Dataverse Web API',
  lead: 'Maya needs a list of pending requests with only two columns. See what to ask for and how to tell when the list is complete.',
  steps: [
    {
      id: 'see-the-queue', title: 'Read a two-column queue', label: 'See the queue', eyebrow: 'Worked example',
      html: '<p>Maya makes a pending-purchases list for the buyer. She needs the name and total, not every detail. She asks for pending requests only, and then for just those two columns on each matching request.</p>',
    },
    {
      id: 'queue-rule', title: 'Pick the rows, pick the columns', label: 'Learn the query rule', eyebrow: 'Explanation',
      html: `<p>Start with two separate questions: which purchases belong on the list, and what does the buyer need to see about each one?</p>
<p id="queue-rule-columns" class="pilot-rule" tabindex="-1"><strong>Which rows and what details?</strong> A filter decides which rows qualify. A selection decides which columns are shown. In this Dataverse Web API (web application programming interface) read, <code>$filter</code> keeps pending requests and <code>$select</code> returns their names and totals.</p>
<p id="queue-rule-continuation" tabindex="-1"><strong>Is the list finished?</strong> The first screenful is not necessarily the whole list. Follow each continuation link as returned (<code>@odata.nextLink</code>); stop when a page has no link. Do not invent a page offset.</p>`,
    },
    {
      id: 'guided-practice', title: 'Practice reading the queue', label: 'Practice reading the queue', eyebrow: 'Guided practice',
      html: '<p>Make one decision about the requested list and one about a response you receive. Choose an answer before checking it, or move on without answering.</p>',
    },
  ],
  worked: {
    kind: 'sequence', label: 'Sample pending queue', title: 'From request to list',
    items: [
      { label: 'Ask', detail: 'Only pending requests; show name and total.' },
      { label: 'First page', detail: 'PR-1042 and PR-1043: name and total for each. Follow the continuation link.' },
      { label: 'Last page', detail: 'PR-1047 and no continuation link. The list has three requests.' },
    ],
  },
  result: 'Maya has the three pending requests from the sample response, with two columns per row. The read did not change any purchase.',
  context: 'A row is one request. A column is one fact about it, such as its total.',
  practice: [
    { questionId: 'M03.L02.Q01', ruleAnchor: 'queue-rule-columns' },
    { questionId: 'M03.Q05', ruleAnchor: 'queue-rule-continuation' },
  ],
  reviews: [
    {
      id: 'recall-m03-l02-columns', practiceId: 'M03.L02.Q01',
      prompt: 'A stockroom view should show only the item name and quantity for out-of-stock items. How should you shape the request?',
      correctOption: 'filter-and-select',
      options: [
        { id: 'select-stock', text: 'Select name, quantity and status; the status column will exclude items in stock.', reason: 'Showing the status column does not remove rows. Filter for out-of-stock items, then select name and quantity.' },
        { id: 'filter-and-select', text: 'Filter for out-of-stock items and select name and quantity.', reason: 'The filter chooses which items qualify; the selection chooses which details the view shows.' },
        { id: 'order-stock', text: 'Sort by quantity and show name and quantity, without filtering.', reason: 'Sorting changes the order, not which items appear. Use a filter to exclude stocked items.' },
      ],
    },
    {
      id: 'recall-m03-l02-continuation', practiceId: 'M03.Q05',
      prompt: 'A service desk exports open tickets. It receives 50 tickets and a continuation URL. The export needs every matching ticket. What should it do?',
      correctOption: 'follow-ticket-link',
      options: [
        { id: 'stop-at-fifty', text: 'Stop; a full page means the export is complete.', reason: 'A full page is not a total. The continuation URL tells you there is more to read.' },
        { id: 'change-ticket-filter', text: 'Remove the open-ticket filter for the next request.', reason: 'That would change which tickets qualify. The original export must continue with the supplied URL.' },
        { id: 'follow-ticket-link', text: 'Follow the supplied URL and keep going until no continuation URL remains.', reason: 'The supplied URL continues that same query without guessing how the next page is addressed.' },
      ],
    },
  ],
} satisfies GuidedLessonSpec;
