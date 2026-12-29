// @tensorflow/tfjs-node 4.22 still calls util functions that Node 23+ removed
import util from 'node:util';

const legacyUtil = util as unknown as Record<string, unknown>;
legacyUtil['isNullOrUndefined'] ??= (value: unknown): boolean =>
  value === null || value === undefined;
legacyUtil['isArray'] ??= Array.isArray;
