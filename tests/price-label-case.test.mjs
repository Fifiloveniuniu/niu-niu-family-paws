import test from 'node:test';
import assert from 'node:assert/strict';
import { sentenceCaseRateLabel } from '../packages/pricing/label-case.ts';
test('supplied pricing labels share sentence case without changing qualifiers or units', () => {
  assert.equal(sentenceCaseRateLabel('FULL BODY HAIR CUT'), 'Full body haircut');
  assert.equal(
    sentenceCaseRateLabel('Xsmall Dog-Straight/Wavy coat (<10 Lbs)'),
    'X-small dog · straight / wavy coat (<10 lb)',
  );
  assert.equal(
    sentenceCaseRateLabel('GENERAL CLEANING BATH (LONG HAIR)'),
    'General cleaning bath (long hair)',
  );
  assert.equal(sentenceCaseRateLabel('+ Double Coat +$30'), 'Double coat');
  assert.equal(
    sentenceCaseRateLabel('DE MATTING AND SHEDDING (SHORT HAIR; 20 MINS)'),
    'Dematting and shedding (short hair; 20 min)',
  );
});
