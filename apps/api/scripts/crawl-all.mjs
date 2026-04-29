#!/usr/bin/env node
import 'dotenv/config';
import { runAllCrawlers } from '../src/services/crawlers/run.ts';

console.log('Starting crawl…');
const t0 = Date.now();
const summary = await runAllCrawlers();
const elapsed = ((Date.now() - t0) / 1000).toFixed(1);

console.log(JSON.stringify(summary, null, 2));
console.log(`\nDone in ${elapsed}s.`);
