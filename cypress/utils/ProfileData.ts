import { faker } from '@faker-js/faker';
import { fieldLimits } from '../fixtures/profile.json';

export function generateTaxNumber(): string {
  return faker.string.numeric(fieldLimits.taxNumber);
}

export function generateLegalEntityCode(): string {
  return faker.string.numeric(fieldLimits.legalEntityCode);
}
