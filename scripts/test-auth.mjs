import assert from 'node:assert/strict';
process.env.SESSION_SECRET = 'test-secret-123';
const { signEmp, readEmp, hashPw, checkPw, tempPw } = await import('../lib/crypto.mjs');
const t = signEmp(7, 3);
assert.deepEqual(readEmp(t), { id: 7, pwv: 3 });
assert.equal(readEmp(t.replace('7.', '8.')), null, 'tampered id rejected');
assert.equal(readEmp(t.slice(0, -2) + '00'), null, 'tampered signature rejected');
assert.equal(readEmp(signEmp(7, 3, -1)), null, 'expired rejected');
// the edge middleware verifies with WebCrypto: it must match Node's HMAC
const p = t.split('.');
const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(process.env.SESSION_SECRET + ':emp'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
const hex = [...new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(p.slice(0, 3).join('.'))))].map((x) => x.toString(16).padStart(2, '0')).join('');
assert.equal(hex, p[3], 'middleware signature matches');
const h = hashPw('Secret1');
assert.ok(checkPw('Secret1', h)); assert.ok(!checkPw('secret1', h)); assert.ok(!checkPw('x', 'garbage'));
assert.match(tempPw(), /^[A-HJKMNP-Z2-9]{6}$/);
delete process.env.SESSION_SECRET; assert.equal(readEmp(t), null, 'no secret => nothing validates');
console.log('auth tests passed');
