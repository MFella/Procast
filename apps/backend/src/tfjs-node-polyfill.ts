// @tensorflow/tfjs-node 4.22 still calls util functions that Node 23+ removed.
// This must be imported before anything that loads tfjs-node.
// Default import on purpose: `import * as` would patch a copy, not the real module.
import util from 'util';

const legacyUtil = util as unknown as Record<string, unknown>;
legacyUtil['isNullOrUndefined'] ??= (value: unknown): boolean =>
  value === null || value === undefined;
legacyUtil['isArray'] ??= Array.isArray;
