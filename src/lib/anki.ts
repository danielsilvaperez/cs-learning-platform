export interface AnkiCard {
  topic: string;
  front: string;
  back: string;
  tags: string;
}

const cleanLine = (line: string): string => line.replace(/\s+$/g, '');

const slugify = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '_');

const normalizeBlock = (lines: string[]): string =>
  lines
    .join('\n')
    .trim()
    .replace(/\n{3,}/g, '\n\n');

export const parseMarkdownToAnkiCards = (input: string): AnkiCard[] => {
  const lines = input.split(/\r?\n/).map(cleanLine);

  let topic = 'general';
  let mode: 'idle' | 'question' | 'answer' = 'idle';
  let questionLines: string[] = [];
  let answerLines: string[] = [];
  const cards: AnkiCard[] = [];

  const flushCard = (): void => {
    const front = normalizeBlock(questionLines);
    const back = normalizeBlock(answerLines);

    if (!front || !back) {
      return;
    }

    cards.push({
      topic,
      front,
      back,
      tags: `cs_learning ${slugify(topic)}`,
    });

    questionLines = [];
    answerLines = [];
    mode = 'idle';
  };

  for (const line of lines) {
    const headingMatch = line.match(/^##\s+(.+)$/);
    if (headingMatch) {
      flushCard();
      topic = headingMatch[1].trim();
      continue;
    }

    const questionMatch = line.match(/^Q:\s*(.*)$/i);
    if (questionMatch) {
      flushCard();
      mode = 'question';
      questionLines = [questionMatch[1]];
      continue;
    }

    const answerMatch = line.match(/^A:\s*(.*)$/i);
    if (answerMatch) {
      mode = 'answer';
      answerLines = [answerMatch[1]];
      continue;
    }

    if (mode === 'question') {
      questionLines.push(line);
      continue;
    }

    if (mode === 'answer') {
      answerLines.push(line);
    }
  }

  flushCard();
  return cards;
};

const csvEscape = (value: string): string => `"${value.replace(/"/g, '""')}"`;

export const cardsToCsv = (cards: AnkiCard[]): string => {
  const header = ['Front', 'Back', 'Tags'];
  const rows = cards.map((card) => [card.front, card.back, card.tags]);

  return [header, ...rows]
    .map((row) => row.map(csvEscape).join(','))
    .join('\n');
};

export const SAMPLE_MARKDOWN = `## Subnetting
Q: What is the broadcast address for 192.168.10.64/27?
A: 192.168.10.95

Q: Why do we subtract 2 from usable host count in most IPv4 subnets?
A: One address is reserved for the network and one for broadcast.

## Indexes
Q: Why can an index improve read performance?
A: It reduces scanned rows by enabling faster lookup paths.

Q: Why can too many indexes hurt writes?
A: Every insert/update/delete must also update index structures.`;
