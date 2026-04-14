const syllabusSync = require('../services/syllabusSync');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const examsDataFile = path.join(__dirname, '../data/exams.js');

async function runSync() {
  const source = fs.readFileSync(examsDataFile, 'utf8');
  const context = {};
  vm.createContext(context);
  vm.runInContext(`${source}\nglobalThis.exams = typeof EXAMS_DATA !== 'undefined' ? EXAMS_DATA : [];`, context);
  
  const exams = context.exams;
  console.log(`Starting forced sync for ${exams.length} exams from official sites...`);
  
  let completed = 0;
  
  // Use the built-in schedule logic but wait for it
  const syncPromise = syllabusSync.scheduleDatasetSync(exams, { forceRefresh: true, ttlMs: 0, concurrency: 5 });
  
  if (syncPromise) {
    await syncPromise;
  }
  
  console.log('Sync complete!');
  const overview = syllabusSync.getSyncOverview(exams);
  console.log('Results:', overview);
  process.exit(0);
}

runSync().catch(console.error);
