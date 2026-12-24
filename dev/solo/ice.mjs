import { IceSim } from '../../src/solo/icesim.js'; import { play } from './lab.mjs'; import { TESTS } from '../solo-ice.mjs';
if (process.argv[1].endsWith('dev/solo/ice.mjs')) process.exit(await play('ice', IceSim, TESTS) ? 1 : 0);
