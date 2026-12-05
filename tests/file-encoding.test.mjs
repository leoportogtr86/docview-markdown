import assert from "node:assert/strict";
import test from "node:test";
import { decodeTextBuffer } from "../app/file-encoding.ts";

function asBuffer(bytes) {
  return Uint8Array.from(bytes).buffer;
}

function utf16(text, littleEndian, withBom = true) {
  const bytes = [];
  if (withBom) bytes.push(...(littleEndian ? [0xff, 0xfe] : [0xfe, 0xff]));
  for (const character of text) {
    const code = character.charCodeAt(0);
    bytes.push(...(littleEndian ? [code & 0xff, code >> 8] : [code >> 8, code & 0xff]));
  }
  return asBuffer(bytes);
}

test("preserva UTF-8 válido e reconhece BOM", () => {
  const content = "# Método — ação";
  const utf8 = new TextEncoder().encode(content);
  assert.deepEqual(decodeTextBuffer(utf8.buffer), {
    text: content,
    encoding: "UTF-8",
    adjusted: false,
    repairedMojibake: false,
  });

  const withBom = asBuffer([0xef, 0xbb, 0xbf, ...utf8]);
  assert.deepEqual(decodeTextBuffer(withBom), {
    text: content,
    encoding: "UTF-8 com BOM",
    adjusted: false,
    repairedMojibake: false,
  });
});

test("converte Windows-1252 para Unicode", () => {
  const bytes = asBuffer([0x23, 0x20, 0x4d, 0xe9, 0x74, 0x6f, 0x64, 0x6f, 0x3a, 0x20, 0x61, 0xe7, 0xe3, 0x6f]);
  assert.deepEqual(decodeTextBuffer(bytes), {
    text: "# Método: ação",
    encoding: "Windows-1252",
    adjusted: true,
    repairedMojibake: false,
  });
});

test("reconhece UTF-16 LE e BE com ou sem BOM", () => {
  const content = "# Método: atualização";
  for (const [buffer, encoding] of [
    [utf16(content, true), "UTF-16 LE"],
    [utf16(content, false), "UTF-16 BE"],
    [utf16(content, true, false), "UTF-16 LE"],
    [utf16(content, false, false), "UTF-16 BE"],
  ]) {
    const decoded = decodeTextBuffer(buffer);
    assert.equal(decoded.text, content);
    assert.equal(decoded.encoding, encoding);
    assert.equal(decoded.adjusted, true);
  }
});

test("repara mojibake UTF-8 quando a transformação melhora o texto", () => {
  const damaged = new TextEncoder().encode("# MÃ©todo: aÃ§Ã£o");
  assert.deepEqual(decodeTextBuffer(damaged.buffer), {
    text: "# Método: ação",
    encoding: "UTF-8",
    adjusted: true,
    repairedMojibake: true,
  });
});
