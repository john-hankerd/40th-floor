import test from 'node:test';
import assert from 'node:assert/strict';
import {seasonAt,easter} from '../party/calendar.js';

test('seasonal changes follow midnight in Michigan, including daylight saving time',()=>{
  const cases={
    '2026-12-01T04:59:59Z':'fall','2026-12-01T05:00:00Z':'christmas',
    '2026-12-26T04:59:59Z':'christmas','2026-12-26T05:00:00Z':'winter',
    '2026-12-31T05:00:00Z':'newyear','2027-01-02T04:59:59Z':'newyear',
    '2027-01-02T05:00:00Z':'winter','2027-02-01T05:00:00Z':'valentine',
    '2027-02-15T04:59:59Z':'valentine','2027-02-15T05:00:00Z':'winter',
    '2027-03-01T05:00:00Z':'spring','2027-03-21T03:59:59Z':'spring',
    '2027-03-21T04:00:00Z':'easter','2027-03-29T03:59:59Z':'easter',
    '2027-03-29T04:00:00Z':'spring','2027-06-01T04:00:00Z':'summer',
    '2027-09-01T04:00:00Z':'fall','2027-10-15T04:00:00Z':'halloween',
    '2027-11-01T04:00:00Z':'fall','2027-12-23T12:00:00Z':'christmas',
    '2028-02-29T12:00:00Z':'winter'
  };
  for(const [utc,season] of Object.entries(cases)) assert.equal(seasonAt(Date.parse(utc)),season,utc);
});
test('Gregorian Easter changes with the year',()=>{
  for(const day of ['2026-04-05','2027-03-28','2028-04-16','2029-04-01','2030-04-21']){
    assert.equal(easter(Number(day.slice(0,4))),Date.parse(day));
  }
});
