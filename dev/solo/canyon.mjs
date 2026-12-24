import { CanyonSim } from '../../src/solo/canyonsim.js'; import { play } from './lab.mjs'; import { TESTS } from '../solo-canyon.mjs';
if (process.argv[1].endsWith('dev/solo/canyon.mjs')) process.exit(await play('canyon', CanyonSim, TESTS) ? 1 : 0);
