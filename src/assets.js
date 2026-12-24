// Heavy files have names made from what is in them, so an update only brings what is new. build.mjs writes the list
/* global __FILES, __SIZES */
export const FILES = typeof __FILES !== 'undefined' ? __FILES : {}, SIZES = typeof __SIZES !== 'undefined' ? __SIZES : {}, asset = n => new URL('../a/' + (FILES[n] || n), import.meta.url).href;
