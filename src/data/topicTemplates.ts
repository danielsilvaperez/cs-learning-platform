import type { Course, TopicSheet } from '../types';

const networkingLabs = [
  'Open Wireshark and capture traffic while loading one website over HTTP/HTTPS.',
  'Find one TCP flow and note source/destination ports and handshake packets.',
  'Write a 3-line explanation of what you observed and one question you still have.',
];

const databaseLabs = [
  'Create a small table with at least 20 rows (customers/orders style).',
  'Run EXPLAIN (or EXPLAIN ANALYZE) on a filtered query before adding an index.',
  'Add an index, rerun EXPLAIN, and compare plan shape and timing.',
];

const baseTemplates: Record<string, Omit<TopicSheet, 'topic' | 'course'>> = {
  subnetting: {
    summary: [
      'A CIDR prefix (for example /24) defines how many bits are network bits vs host bits.',
      'Host count comes from host bits: total addresses = 2^(host bits).',
      'Network address is the first address in the block; broadcast is the last.',
      'Usable hosts are typically between network+1 and broadcast-1.',
      'Fast mental math comes from memorizing common block sizes and powers of two.',
    ],
    keyTerms: [
      { term: 'CIDR', definition: 'Classless Inter-Domain Routing prefix notation, such as /27.' },
      { term: 'Network Address', definition: 'First address in a subnet; identifies the subnet itself.' },
      { term: 'Broadcast Address', definition: 'Last address in a subnet; reaches all hosts on that subnet.' },
      { term: 'Usable Host Range', definition: 'Assignable host addresses inside a subnet.' },
    ],
    misconceptions: [
      'Confusing total addresses with usable host addresses.',
      'Treating any random IP in block as the network address.',
      'Forgetting that a shorter prefix means a larger subnet.',
    ],
    practiceQuestions: [
      {
        question: 'For 192.168.10.0/27, how many total and usable addresses are there?',
        answer: 'Total 32, usable 30.',
      },
      {
        question: 'What is the broadcast address of 10.0.4.0/22?',
        answer: '10.0.7.255',
      },
      {
        question: 'Given 172.16.8.33/28, what subnet contains this host?',
        answer: '172.16.8.32/28',
      },
      {
        question: 'Why can /30 links still be useful in network design?',
        answer: 'Point-to-point links need only two usable hosts, so /30 is efficient.',
      },
      {
        question: 'What changes when prefix shifts from /24 to /25?',
        answer: 'Subnet size halves; host capacity per subnet drops by half.',
      },
    ],
    miniLab: networkingLabs,
  },
  'tcp vs udp': {
    summary: [
      'TCP is connection-oriented and emphasizes reliability and ordered delivery.',
      'UDP is connectionless and minimizes protocol overhead and latency.',
      'TCP handles retransmission and flow/congestion control; UDP leaves recovery to the app.',
      'Use TCP when correctness/order are critical (web pages, file transfer, APIs).',
      'Use UDP when timeliness matters more than perfection (voice/video/game updates).',
    ],
    keyTerms: [
      { term: 'Reliability', definition: 'Guarantee that data eventually arrives intact and in order.' },
      { term: 'Head-of-Line Blocking', definition: 'Later data waits when earlier segments are missing.' },
      { term: 'Retransmission', definition: 'Resending lost packets detected via timeout/duplicate ACKs.' },
      { term: 'Jitter', definition: 'Variation in packet arrival timing, impactful for real-time media.' },
    ],
    misconceptions: [
      'UDP is always faster in user experience.',
      'TCP guarantees low latency.',
      'Choosing protocol alone solves application performance.',
    ],
    practiceQuestions: [
      {
        question: 'Why might video call apps prefer UDP even with packet loss?',
        answer: 'Late packets are often useless; lower latency can improve perceived quality.',
      },
      {
        question: 'What TCP behavior can make real-time streams feel laggy?',
        answer: 'Retransmission and in-order delivery can delay newer data.',
      },
      {
        question: 'Name one application where TCP is the better default.',
        answer: 'Any transaction-sensitive system like web APIs or payment operations.',
      },
      {
        question: 'What should apps add on top of UDP if they need some reliability?',
        answer: 'Application-level acknowledgements, sequencing, or selective retransmit logic.',
      },
      {
        question: 'How does congestion control differ between TCP and UDP?',
        answer: 'TCP has built-in control; UDP traffic must be controlled by the application/protocol.',
      },
    ],
    miniLab: networkingLabs,
  },
  normalization: {
    summary: [
      'Normalization separates data into related tables to reduce redundancy.',
      '1NF enforces atomic columns; 2NF addresses partial dependency; 3NF targets transitive dependency.',
      'Better normalization reduces update, insert, and delete anomalies.',
      'Well-normalized schemas improve consistency and maintainability.',
      'Over-normalization can increase join cost, so design should match workload.',
    ],
    keyTerms: [
      { term: 'Functional Dependency', definition: 'A relationship where one attribute determines another.' },
      { term: 'Update Anomaly', definition: 'Same fact must be edited in many places, risking mismatch.' },
      { term: '3NF', definition: 'Non-key attributes depend on the key, the whole key, and nothing but the key.' },
      { term: 'Denormalization', definition: 'Intentional redundancy for read performance or simplicity.' },
    ],
    misconceptions: [
      'More normalization is always better in all workloads.',
      'Normalization removes the need for indexes.',
      'A table in 1NF is automatically in 3NF.',
    ],
    practiceQuestions: [
      {
        question: 'What anomaly appears when customer address is duplicated across order rows?',
        answer: 'Update anomaly if the address changes in only some rows.',
      },
      {
        question: 'Why is a junction table needed for many-to-many relationships?',
        answer: 'It normalizes repeated pairings and preserves relational integrity.',
      },
      {
        question: 'When might denormalization be justified?',
        answer: 'When read-heavy workloads need fewer joins and consistency tradeoffs are manageable.',
      },
      {
        question: 'What does 2NF specifically address beyond 1NF?',
        answer: 'Partial dependency on part of a composite key.',
      },
      {
        question: 'Give one sign a table may violate 3NF.',
        answer: 'A non-key attribute depends on another non-key attribute.',
      },
    ],
    miniLab: databaseLabs,
  },
  indexes: {
    summary: [
      'Indexes speed reads by reducing rows scanned for selective predicates.',
      'B-tree indexes excel at equality and range lookups with useful sort order.',
      'Composite indexes depend heavily on leading-column usage.',
      'Indexes cost extra storage and make writes more expensive.',
      'Good index design follows real query patterns, not guesses.',
    ],
    keyTerms: [
      { term: 'Selectivity', definition: 'How uniquely a column filters rows; high selectivity often helps indexes.' },
      { term: 'Composite Index', definition: 'Multi-column index with ordered key prefixes.' },
      { term: 'Covering Index', definition: 'Index containing all columns needed for a query.' },
      { term: 'Full Table Scan', definition: 'Reading most/all rows when index usage is not beneficial.' },
    ],
    misconceptions: [
      'Every column should be indexed.',
      'Indexes only help very large tables.',
      'Adding an index cannot slow down anything.',
    ],
    practiceQuestions: [
      {
        question: 'Why can an index on a low-cardinality column be ignored by planner?',
        answer: 'It may not filter enough rows to beat sequential scan cost.',
      },
      {
        question: 'What happens to inserts after adding many indexes?',
        answer: 'Write cost increases due to index maintenance.',
      },
      {
        question: 'Which query benefits from index (last_name, first_name)?',
        answer: 'Queries filtering by last_name or both last_name and first_name.',
      },
      {
        question: 'Why might a function-wrapped predicate miss an index?',
        answer: 'Planner cannot use raw index ordering if expression changes search key.',
      },
      {
        question: 'What is one method to validate index usefulness?',
        answer: 'Compare EXPLAIN plans and execution metrics before and after indexing.',
      },
    ],
    miniLab: databaseLabs,
  },
};

const normalizeTopic = (topic: string): string =>
  topic
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ');

const toTitleCase = (value: string): string =>
  value
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');

const fallbackKeyTerms = (topic: string, notes: string[]): Array<{ term: string; definition: string }> => {
  const noteText = notes.join(' ');
  const candidates = Array.from(
    new Set(
      noteText
        .split(/[^a-zA-Z0-9]+/)
        .filter((word) => word.length >= 5)
        .map((word) => word.toLowerCase())
    )
  ).slice(0, 4);

  if (candidates.length === 0) {
    return [
      { term: toTitleCase(topic), definition: 'Primary concept for this study sheet.' },
      { term: 'Core Mechanism', definition: 'How the concept works under the hood.' },
      { term: 'Tradeoff', definition: 'What you gain and what you sacrifice using this approach.' },
      { term: 'Failure Mode', definition: 'What breaks when assumptions are violated.' },
    ];
  }

  return candidates.map((term) => ({
    term: toTitleCase(term),
    definition: `Relevant term connected to ${topic}; define it in your own words after review.`,
  }));
};

const fallbackSheet = (topic: string, course: Course, notes: string[]): Omit<TopicSheet, 'topic' | 'course'> => {
  const summaryFromNotes = notes.slice(0, 5);
  const summary =
    summaryFromNotes.length > 0
      ? summaryFromNotes
      : [
          `Define ${topic} in one sentence using plain language.`,
          'State what problem this concept solves.',
          'Describe one real-world scenario where it appears.',
          'List one tradeoff or limitation.',
          'Connect this topic to one other concept from your class.',
        ];

  return {
    summary,
    keyTerms: fallbackKeyTerms(topic, notes),
    misconceptions: [
      `A common mistake is memorizing ${topic} vocabulary without applying it to examples.`,
      `Another mistake is treating ${topic} as isolated instead of connected to system behavior.`,
      'Students often skip error cases, which is where exam and interview questions usually focus.',
    ],
    practiceQuestions: [
      {
        question: `Explain ${topic} to a classmate in 45 seconds without jargon.`,
        answer: 'Your explanation should include purpose, mechanism, and one tradeoff.',
      },
      {
        question: `What breaks first if ${topic} is misunderstood or implemented poorly?`,
        answer: 'Describe concrete symptoms and why they occur.',
      },
      {
        question: 'Give one contrast between this concept and a neighboring concept in your syllabus.',
        answer: 'Focus on decision criteria, not just definitions.',
      },
      {
        question: 'What evidence would you inspect to debug an issue in this area?',
        answer: 'Mention logs/packets/query plans/metrics depending on course context.',
      },
      {
        question: 'What is one exam-style trick question related to this topic?',
        answer: 'Write your own and answer it in two to three sentences.',
      },
    ],
    miniLab:
      course === 'networking'
        ? networkingLabs
        : databaseLabs,
  };
};

export const buildTopicSheet = (topic: string, course: Course, notes: string[]): TopicSheet => {
  const normalized = normalizeTopic(topic);
  const template = baseTemplates[normalized] ?? fallbackSheet(topic, course, notes);

  return {
    topic: toTitleCase(topic.trim()),
    course,
    ...template,
  };
};
