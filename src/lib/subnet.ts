import type { SubnetQuestion } from '../types';

const ipToNumber = (parts: number[]): number =>
  ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;

const numberToIp = (value: number): string =>
  [
    (value >>> 24) & 255,
    (value >>> 16) & 255,
    (value >>> 8) & 255,
    value & 255,
  ].join('.');

const randomInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const padQuestionId = (): string =>
  `subnet-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export const generateSubnetQuestion = (): SubnetQuestion => {
  const prefix = randomInt(20, 30);
  const hostBits = 32 - prefix;
  const blockSize = 2 ** hostBits;

  const second = randomInt(0, 255);
  const third = randomInt(0, 255);
  const fourth = randomInt(0, 255);
  const rawNetwork = ipToNumber([10, second, third, fourth]);
  const network = (rawNetwork - (rawNetwork % blockSize)) >>> 0;
  const broadcast = (network + blockSize - 1) >>> 0;

  const totalAddresses = blockSize;
  const usableHosts = Math.max(totalAddresses - 2, 0);
  const firstUsable = usableHosts > 0 ? numberToIp(network + 1) : 'N/A';
  const lastUsable = usableHosts > 0 ? numberToIp(broadcast - 1) : 'N/A';

  const networkText = `${numberToIp(network)}/${prefix}`;

  return {
    id: padQuestionId(),
    kind: 'subnet',
    course: 'networking',
    topic: 'Subnetting',
    prompt: `Given subnet ${networkText}, compute: (1) total addresses, (2) usable hosts, (3) broadcast address, (4) first and last usable host.`,
    answer: [
      `Total addresses: ${totalAddresses}`,
      `Usable hosts: ${usableHosts}`,
      `Broadcast: ${numberToIp(broadcast)}`,
      `First usable: ${firstUsable}`,
      `Last usable: ${lastUsable}`,
    ].join('\n'),
    explanation:
      `Host bits = ${hostBits}, so block size = 2^${hostBits} = ${blockSize}. ` +
      'Network is the first address in the block and broadcast is the last.',
  };
};
