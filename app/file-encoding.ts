export type DetectedEncoding = "UTF-8" | "UTF-8 com BOM" | "UTF-16 LE" | "UTF-16 BE" | "Windows-1252";

export type DecodedText = {
  text: string;
  encoding: DetectedEncoding;
  adjusted: boolean;
  repairedMojibake: boolean;
};

type Candidate = {
  text: string;
  encoding: DetectedEncoding;
  score: number;
  repairedMojibake: boolean;
};

const UTF8_BOM = [0xef, 0xbb, 0xbf] as const;
const CP1252_REVERSE = new Map<number, number>([
  [0x20ac, 0x80], [0x201a, 0x82], [0x0192, 0x83], [0x201e, 0x84], [0x2026, 0x85],
  [0x2020, 0x86], [0x2021, 0x87], [0x02c6, 0x88], [0x2030, 0x89], [0x0160, 0x8a],
  [0x2039, 0x8b], [0x0152, 0x8c], [0x017d, 0x8e], [0x2018, 0x91], [0x2019, 0x92],
  [0x201c, 0x93], [0x201d, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97],
  [0x02dc, 0x98], [0x2122, 0x99], [0x0161, 0x9a], [0x203a, 0x9b], [0x0153, 0x9c],
  [0x017e, 0x9e], [0x0178, 0x9f],
]);

const SUSPICIOUS_MOJIBAKE = /(?:Ã.|Â.|â(?:€|™|œ|ž|¦|“|”|‘|’)|ï»¿|ðŸ|�)/g;
const CONTROL_CHARACTERS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/g;

function startsWith(bytes: Uint8Array, signature: readonly number[]) {
  return signature.every((byte, index) => bytes[index] === byte);
}

function textPenalty(text: string) {
  const suspicious = text.match(SUSPICIOUS_MOJIBAKE)?.length ?? 0;
  const controls = text.match(CONTROL_CHARACTERS)?.length ?? 0;
  const replacements = text.match(/�/g)?.length ?? 0;
  return suspicious * 24 + controls * 32 + replacements * 120;
}

function encodeWindows1252(text: string) {
  const bytes: number[] = [];
  for (const character of text) {
    const codePoint = character.codePointAt(0)!;
    if (codePoint <= 0xff) {
      bytes.push(codePoint);
      continue;
    }
    const mapped = CP1252_REVERSE.get(codePoint);
    if (mapped === undefined) return null;
    bytes.push(mapped);
  }
  return new Uint8Array(bytes);
}

function repairMojibake(text: string) {
  if (!SUSPICIOUS_MOJIBAKE.test(text)) return null;
  SUSPICIOUS_MOJIBAKE.lastIndex = 0;
  const bytes = encodeWindows1252(text);
  if (!bytes) return null;
  try {
    const repaired = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return textPenalty(repaired) + 8 < textPenalty(text) ? repaired : null;
  } catch {
    return null;
  }
}

function makeCandidate(text: string, encoding: DetectedEncoding, bias = 0): Candidate {
  const repaired = repairMojibake(text);
  const normalized = (repaired ?? text).replace(/^\uFEFF/, "");
  return {
    text: normalized,
    encoding,
    score: textPenalty(normalized) + bias,
    repairedMojibake: repaired !== null,
  };
}

function sniffUtf16(bytes: Uint8Array) {
  const length = Math.min(bytes.length, 4096);
  if (length < 4) return null;
  let evenZeroes = 0;
  let oddZeroes = 0;
  let pairs = 0;
  for (let index = 0; index + 1 < length; index += 2) {
    if (bytes[index] === 0) evenZeroes += 1;
    if (bytes[index + 1] === 0) oddZeroes += 1;
    pairs += 1;
  }
  if (oddZeroes / pairs > 0.3 && evenZeroes / pairs < 0.1) return "UTF-16 LE" as const;
  if (evenZeroes / pairs > 0.3 && oddZeroes / pairs < 0.1) return "UTF-16 BE" as const;
  return null;
}

function ensureText(candidate: Candidate) {
  const controlCount = candidate.text.match(CONTROL_CHARACTERS)?.length ?? 0;
  if (candidate.text.length > 0 && controlCount / candidate.text.length > 0.02) {
    throw new Error("O arquivo não parece conter texto Markdown válido.");
  }
  return candidate;
}

function toDecodedText(candidate: Candidate, adjusted: boolean): DecodedText {
  return {
    text: candidate.text,
    encoding: candidate.encoding,
    adjusted,
    repairedMojibake: candidate.repairedMojibake,
  };
}

export function decodeTextBuffer(buffer: ArrayBuffer): DecodedText {
  const bytes = new Uint8Array(buffer);

  if (startsWith(bytes, UTF8_BOM)) {
    const candidate = ensureText(makeCandidate(new TextDecoder("utf-8").decode(bytes.subarray(3)), "UTF-8 com BOM"));
    return toDecodedText(candidate, candidate.repairedMojibake);
  }
  if (startsWith(bytes, [0xff, 0xfe])) {
    const candidate = ensureText(makeCandidate(new TextDecoder("utf-16le").decode(bytes.subarray(2)), "UTF-16 LE"));
    return toDecodedText(candidate, true);
  }
  if (startsWith(bytes, [0xfe, 0xff])) {
    const candidate = ensureText(makeCandidate(new TextDecoder("utf-16be").decode(bytes.subarray(2)), "UTF-16 BE"));
    return toDecodedText(candidate, true);
  }

  const candidates: Candidate[] = [];
  const utf16 = sniffUtf16(bytes);
  if (utf16) {
    const label = utf16 === "UTF-16 LE" ? "utf-16le" : "utf-16be";
    candidates.push(makeCandidate(new TextDecoder(label).decode(bytes), utf16));
  }

  try {
    candidates.push(makeCandidate(new TextDecoder("utf-8", { fatal: true }).decode(bytes), "UTF-8"));
  } catch {
    // Invalid UTF-8 is expected for legacy Windows-1252 documents.
  }

  candidates.push(makeCandidate(new TextDecoder("windows-1252").decode(bytes), "Windows-1252", 1));
  candidates.sort((left, right) => left.score - right.score);
  const candidate = ensureText(candidates[0]);
  return toDecodedText(candidate, candidate.encoding !== "UTF-8" || candidate.repairedMojibake);
}
