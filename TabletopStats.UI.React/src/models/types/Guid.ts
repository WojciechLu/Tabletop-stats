export type GUID = string & { isGuid: true };

const GUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";

export function guid(guid: string): GUID {
  return guid as GUID;
}

export function isGuid(value?: string): boolean {
  return !!value && GUID_REGEX.test(value);
}

export function isNonEmptyGuid(value?: string): boolean {
  return isGuid(value) && value!.toLowerCase() !== EMPTY_GUID;
}

export function sameGuid(a?: string, b?: string): boolean {
  return !!a && !!b && a.toLowerCase() === b.toLowerCase();
}
