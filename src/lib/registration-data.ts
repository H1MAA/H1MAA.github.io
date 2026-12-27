// Loads src/data/freeze-registration.json if it exists (exported by the FreeZe repo), else null.
import { parseRegistration, type RegistrationExport } from './registration';

const found = import.meta.glob('../data/freeze-registration.json', { eager: true, import: 'default' });

export function getRegistration(): RegistrationExport | null {
  const json = Object.values(found)[0];
  return json ? parseRegistration(json) : null;
}
