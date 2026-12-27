// Finds data that must never be published in the CV: phone numbers and emails other than the public one.
export function findPrivateData(text, publicEmail) {
  const phones = text.match(/\+?\d[\d\s().-]{8,}\d/g) ?? [];
  const emails = (text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g) ?? []).filter((e) => e.toLowerCase() !== (publicEmail ?? '').toLowerCase());
  return [...phones.map((p) => p.trim()), ...emails];
}
