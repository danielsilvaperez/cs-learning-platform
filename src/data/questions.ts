import type { ConceptQuestion } from '../types';

export const conceptQuestions: ConceptQuestion[] = [
  {
    id: 'net-tcp-vs-udp-1',
    kind: 'concept',
    course: 'networking',
    topic: 'TCP vs UDP',
    prompt:
      'You are building live voice chat. Packets can occasionally drop, but delay must stay low. Which transport protocol should you choose and why?',
    answer:
      'Use UDP. It avoids TCP retransmission delay and head-of-line blocking, which keeps real-time latency lower for voice traffic.',
    explanation:
      'For real-time media, late data is often worse than lost data. UDP plus app-level loss handling is a common design.',
  },
  {
    id: 'net-arp-1',
    kind: 'concept',
    course: 'networking',
    topic: 'ARP',
    prompt: 'Why does ARP exist on IPv4 local networks?',
    answer:
      'ARP maps an IPv4 address to a MAC address so Ethernet frames can be delivered on the local link.',
    explanation:
      'IP handles logical addressing, but local delivery still requires a hardware address at Layer 2.',
  },
  {
    id: 'net-dns-failure-1',
    kind: 'concept',
    course: 'networking',
    topic: 'DNS',
    prompt:
      'If DNS is down but the network path is healthy, what user-facing behavior should you expect?',
    answer:
      'Users can often still reach services by IP, but hostname-based access fails because names cannot resolve.',
    explanation:
      'Routing and transport may still work. The name resolution step is the failing dependency.',
  },
  {
    id: 'net-osi-layers-1',
    kind: 'concept',
    course: 'networking',
    topic: 'OSI Layers',
    prompt:
      'At which layer does TCP live, and at which layer does an Ethernet switch primarily operate?',
    answer: 'TCP is Layer 4 (Transport). A typical Ethernet switch is Layer 2 (Data Link).',
    explanation:
      'Switching forwards frames by MAC addresses; TCP provides end-to-end reliable transport over IP.',
  },
  {
    id: 'net-three-way-handshake-1',
    kind: 'concept',
    course: 'networking',
    topic: 'TCP Handshake',
    prompt: 'What problem does the TCP three-way handshake solve before data transfer begins?',
    answer:
      'It synchronizes sequence numbers and confirms both peers are reachable and ready for reliable communication.',
    explanation:
      'Without this setup, endpoints cannot safely manage ordering, retransmission, and acknowledgement windows.',
  },
  {
    id: 'net-nat-1',
    kind: 'concept',
    course: 'networking',
    topic: 'NAT',
    prompt:
      'How can many private hosts share one public IPv4 address while browsing the web at the same time?',
    answer:
      'NAT/PAT rewrites source IP+port tuples, creating unique port mappings so return traffic can be demultiplexed.',
    explanation:
      'Port translation is the key to multiplexing concurrent connections behind one public IP.',
  },
  {
    id: 'net-tcp-flags-1',
    kind: 'concept',
    course: 'networking',
    topic: 'TCP Flags',
    prompt:
      'In a packet capture, what does a high number of retransmissions usually suggest?',
    answer:
      'Likely packet loss, severe congestion, or a path issue causing missing ACKs and repeated sends.',
    explanation:
      'Retransmission is TCP recovery behavior; frequent events usually indicate network quality problems.',
  },
  {
    id: 'net-cidr-1',
    kind: 'concept',
    course: 'networking',
    topic: 'CIDR',
    prompt:
      'Why is CIDR more flexible than classful addressing for modern networks?',
    answer:
      'CIDR allows variable prefix lengths, enabling right-sized subnets and more efficient address allocation.',
    explanation:
      'Classful blocks waste space; CIDR supports aggregation and finer-grained planning.',
  },
  {
    id: 'db-1nf-1',
    kind: 'concept',
    course: 'databases',
    topic: 'Normalization',
    prompt: 'What type of problem does 1NF directly prevent?',
    answer:
      'It prevents non-atomic repeating groups in a single column, forcing one value per field.',
    explanation:
      '1NF makes rows/columns more queryable and avoids mixed lists in a single cell.',
  },
  {
    id: 'db-index-write-cost-1',
    kind: 'concept',
    course: 'databases',
    topic: 'Indexes',
    prompt: 'Why can adding many indexes hurt insert and update performance?',
    answer:
      'Each write must also update index structures, increasing I/O and CPU overhead.',
    explanation:
      'Indexes speed reads by precomputing order/lookups, but they impose maintenance cost on writes.',
  },
  {
    id: 'db-full-table-scan-1',
    kind: 'concept',
    course: 'databases',
    topic: 'Query Planning',
    prompt:
      'Name two reasons a query planner might choose a full table scan instead of an index.',
    answer:
      'The filter is not selective enough, or the predicate cannot use the index effectively (function/cast/mismatch).',
    explanation:
      'For large result sets, sequential reads can be cheaper than many random index lookups.',
  },
  {
    id: 'db-join-types-1',
    kind: 'concept',
    course: 'databases',
    topic: 'Joins',
    prompt: 'When would a LEFT JOIN be preferable to an INNER JOIN?',
    answer:
      'Use LEFT JOIN when you need all rows from the left table, including those with no matching right-table row.',
    explanation:
      'INNER JOIN drops unmatched rows; LEFT JOIN preserves them with NULLs on the right side.',
  },
  {
    id: 'db-acid-1',
    kind: 'concept',
    course: 'databases',
    topic: 'Transactions',
    prompt: 'What does the Isolation property in ACID protect against?',
    answer:
      'It protects concurrent transactions from interfering in ways that cause inconsistent intermediate visibility.',
    explanation:
      'Isolation levels control phenomena like dirty reads, non-repeatable reads, and phantoms.',
  },
  {
    id: 'db-foreign-key-1',
    kind: 'concept',
    course: 'databases',
    topic: 'Constraints',
    prompt: 'What practical integrity guarantee does a foreign key provide?',
    answer:
      'It ensures referenced parent rows exist (or are handled by configured actions), preventing orphaned relationships.',
    explanation:
      'Foreign keys encode relational consistency directly in schema rules.',
  },
  {
    id: 'db-group-by-1',
    kind: 'concept',
    course: 'databases',
    topic: 'Aggregation',
    prompt: 'Why does SQL require non-aggregated selected columns to appear in GROUP BY?',
    answer:
      'Without grouping keys, the DB cannot determine a single deterministic value for those columns per group.',
    explanation:
      'Grouping defines the granularity of result rows.',
  },
  {
    id: 'db-normalization-anomaly-1',
    kind: 'concept',
    course: 'databases',
    topic: 'Normalization',
    prompt:
      'A table stores student, course, and instructor in each row. What anomaly appears if the instructor name changes?',
    answer: 'Update anomaly: the same instructor value must be changed in many rows, risking inconsistency.',
    explanation:
      'Normalization separates entities to reduce duplicate data and mutation errors.',
  },
  {
    id: 'db-index-order-1',
    kind: 'concept',
    course: 'databases',
    topic: 'Indexes',
    prompt: 'Why does column order matter in a composite index like (last_name, first_name)?',
    answer:
      'The leading column determines efficient lookup paths; queries filtering only trailing columns may not use it well.',
    explanation:
      'B-tree access starts from leftmost key prefixes.',
  },
];
