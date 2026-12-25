import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import handler from '../api/chat.mjs';
import { portfolioKnowledge } from '../lib/byte-knowledge.mjs';
import { portfolioContext } from '../lib/byte-context.mjs';

const originalFetch = globalThis.fetch;
const envNames = ['GROQ_API_KEY', 'GROQ_MODEL', 'GROQ_SECONDARY_API_KEY', 'GROQ_SECONDARY_MODEL', 'GROQ_TERTIARY_API_KEY', 'GROQ_TERTIARY_MODEL'];
let savedEnv;
let calls;
let address = 0;
const question = { role: 'user', content: 'What are Jancee’s technical skills?' };
const completion = content => Response.json({ choices: [{ finish_reason: 'stop', message: { content } }] });

beforeEach(() => {
  savedEnv = Object.fromEntries(envNames.map(name => [name, process.env[name]]));
  process.env.GROQ_API_KEY = 'test-groq-key';
  process.env.GROQ_SECONDARY_API_KEY = 'test-secondary-key';
  process.env.GROQ_TERTIARY_API_KEY = 'test-tertiary-key';
  for (const name of ['GROQ_MODEL', 'GROQ_SECONDARY_MODEL', 'GROQ_TERTIARY_MODEL']) delete process.env[name];
  calls = [];
});
afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const name of envNames) {
    if (savedEnv[name] === undefined) delete process.env[name];
    else process.env[name] = savedEnv[name];
  }
});
function mockFetch(responses) {
  globalThis.fetch = async (url, options) => {
    calls.push({ url, ...options, body: JSON.parse(options.body) });
    const response = responses[calls.length - 1];
    assert.ok(response, 'Unexpected extra upstream call');
    if (response instanceof Error) throw response;
    return response;
  };
}
async function ask(messages = [question], overrides = {}) {
  const res = { headers: {}, statusCode: 0,
    setHeader(name, value) { this.headers[name] = value; },
    status(value) { this.statusCode = value; return this; },
    json(value) { this.body = value; return this; }
  };
  await handler({ method: 'POST', headers: { 'content-type': 'application/json' },
    socket: { remoteAddress: 'test-' + ++address }, body: { messages }, ...overrides }, res);
  return res;
}

test('Byte avoids em dashes in generated answers', async () => {
  mockFetch([completion('Try EcoPrint\u2014a recycling project \u2014 or DEJAVOTE.')]);
  assert.equal((await ask()).body.reply, 'Try EcoPrint, a recycling project, or DEJAVOTE.');
});

test('primary Groq success skips both backups', async () => {
  mockFetch([completion('Primary reply')]);
  const res = await ask();
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.reply, 'Primary reply');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://api.groq.com/openai/v1/chat/completions');
  assert.equal(calls[0].headers.Authorization, 'Bearer test-groq-key');
  assert.match(calls[0].body.messages[0].content, /Laravel: [^.]*DEJAVOTE/);
  assert.match(calls[0].body.messages[0].content, /Vue 3: [^.]*GRAMATECHA/);
  assert(res.body.sources.some(source => source.url === '/#stack'));
});

for (const [label, failure] of [
  ['rate limit', new Response('', { status: 429 })],
  ['invalid credential', new Response('', { status: 401 })],
  ['server error', new Response('', { status: 503 })],
  ['timeout', new DOMException('Timed out', 'TimeoutError')],
  ['network error', new TypeError('Network failed')],
  ['empty response', completion('   ')],
  ['malformed JSON', new Response('invalid JSON')]
]) {
  test('secondary Groq handles a primary ' + label + ' with identical history', async () => {
    mockFetch([failure, completion('Secondary reply')]);
    const history = [{role: 'user', content: 'What is EcoPrint?'}, {role: 'assistant', content: 'A recycling machine.'}, question];
    const res = await ask(history);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.reply, 'Secondary reply');
    assert.equal(calls.length, 2);
    assert.equal(calls[1].url, calls[0].url);
    assert.equal(calls[1].headers.Authorization, 'Bearer test-secondary-key');
    assert.equal(calls[1].body.model, 'openai/gpt-oss-120b');
    assert.equal(calls[1].body.max_completion_tokens, 900);
    assert.deepEqual(calls[1].body.messages, calls[0].body.messages);
    assert.equal(res.headers['Cache-Control'], 'private, no-store, max-age=0');
  });
}

test('tertiary Groq handles two failures using its own credential', async () => {
  mockFetch([new Response('', {status: 429}), new Response('', {status: 503}), completion('Third reply')]);
  const res = await ask();
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.reply, 'Third reply');
  assert.equal(calls.length, 3);
  assert.deepEqual(calls.map(c => c.headers.Authorization), ['Bearer test-groq-key', 'Bearer test-secondary-key', 'Bearer test-tertiary-key']);
  assert(calls.every(c => c.url === 'https://api.groq.com/openai/v1/chat/completions'));
  assert.deepEqual(calls[2].body.messages, calls[0].body.messages);
  assert.equal(calls[2].body.model, 'openai/gpt-oss-20b');
});

for (const slot of [0, 1, 2]) {
  test('a policy refusal in slot ' + slot + ' stops failover', async () => {
    mockFetch([...Array.from({length:slot}, () => new Response('', {status:503})), Response.json({choices:[{finish_reason:'content_filter'}]})]);
    const res = await ask();
    assert.equal(res.statusCode, 200);
    assert.match(res.body.reply, /public projects/);
    assert.equal(calls.length, slot + 1);
  });
}

for (const [label, responses, status] of [
  ['rate limits', [429,429,429],429],
  ['authentication failures', [401,403,401],502],
  ['earlier rate limit with final outage', [429,503,503],429]
]) {
  test('three ' + label + ' end with a safe error and no retries', async () => {
    mockFetch(responses.map(status => new Response('private upstream error', {status})));
    const res = await ask();
    assert.equal(res.statusCode, status);
    assert.equal(calls.length, 3);
    assert(res.body.error);
    assert(!JSON.stringify(res.body).includes('private upstream error'));
    assert(!JSON.stringify(res.body).includes('test-secondary-key'));
    if (status === 429) assert.equal(res.headers['Retry-After'], '60');
  });
}

test('three timeouts return 504 without more attempts', async () => {
  mockFetch(Array.from({length:3}, () => new DOMException('Timed out','TimeoutError')));
  assert.equal((await ask()).statusCode, 504);
  assert.equal(calls.length, 3);
});

test('primary can work without backup credentials', async () => {
  delete process.env.GROQ_SECONDARY_API_KEY;
  delete process.env.GROQ_TERTIARY_API_KEY;
  mockFetch([completion('Primary only')]);
  assert.equal((await ask()).statusCode,200);
  assert.equal(calls.length,1);
});

test('missing primary and secondary credentials allow tertiary-only service', async () => {
  delete process.env.GROQ_API_KEY;
  process.env.GROQ_SECONDARY_API_KEY = '  ';
  process.env.GROQ_TERTIARY_MODEL = 'custom-model';
  mockFetch([completion('**Skills** and \u0060projects\u0060')]);
  const res = await ask();
  assert.equal(res.statusCode,200);
  assert.equal(res.body.reply,'Skills and projects');
  assert.equal(calls.length,1);
  assert.equal(calls[0].headers.Authorization,'Bearer test-tertiary-key');
  assert.equal(calls[0].body.model,'custom-model');
});

test('duplicate key and model configuration is tried once', async () => {
  process.env.GROQ_SECONDARY_API_KEY = ' test-groq-key ';
  process.env.GROQ_SECONDARY_MODEL = 'openai/gpt-oss-20b';
  mockFetch([new Response('',{status:503}),completion('Third reply')]);
  assert.equal((await ask()).statusCode,200);
  assert.equal(calls.length,2);
  assert.equal(calls[1].headers.Authorization,'Bearer test-tertiary-key');
});

test('no configured Groq credentials returns 503 without calling upstream', async () => {
  for (const name of ['GROQ_API_KEY','GROQ_SECONDARY_API_KEY','GROQ_TERTIARY_API_KEY']) delete process.env[name];
  mockFetch([]);
  assert.equal((await ask()).statusCode,503);
  assert.equal(calls.length,0);
});

test('invalid request and untrusted origin cannot consume fallback credentials', async () => {
  mockFetch([]);
  assert.equal((await ask([],{})).statusCode,400);
  assert.equal((await ask([question],{headers:{'content-type':'application/json',origin:'https://untrusted.example'}})).statusCode,403);
  assert.equal(calls.length,0);
});

test('generated knowledge covers every project, credential and current professional identity', () => {
  assert.equal(portfolioKnowledge.name, 'Jancee Kenn Escuro Abonita');
  assert.equal(portfolioKnowledge.sections.filter(s => s.kind === 'project').length, 10);
  assert(portfolioKnowledge.sections.some(section => section.id === 'pesolens' && section.content.includes('PostgreSQL')));
  assert.equal(portfolioKnowledge.sections.filter(s => s.kind === 'certificate').length, 14);
  assert.equal(new Set(portfolioKnowledge.sections.map(s => s.id)).size, portfolioKnowledge.sections.length);
  const role = portfolioKnowledge.sections.find(s => s.id === 'web-application-developer-cbsua');
  assert.match(role.content, /Jul 2026 – Oct 2026/);
  assert.match(role.content, /Central Bicol State University of Agriculture/);
});

for (const [question, expected] of [
  ['How did Jancee build PesoLens?', '/projects/pesolens'],
  ['Explain EcoPrint and the machine architecture', '/projects/ecoprint'],
  ['How was Buyo Leaf Classifier built?', '/projects/buyo-leaf'],
  ['Tell me about GRAMATECHA', '/projects/gramatecha'],
  ['What are his programming languages?', '/#stack'],
  ['What is his education?', '/experience#education'],
  ['What are his achievements?', '/experience#achievements'],
  ['Was he Lead Technical Programmer at CSPC?', '/experience#lead-technical-programmer-sas'],
  ['Does he have a Cisco JavaScript certificate?', '/experience#certificate-cisco-javascript-2026'],
  ['What did he do at JPCS?', '/experience#leadership-jpcs'],
  ['Summarize all his projects', '/projects']
]) {
  test('retrieval grounds: ' + question, () => {
    const context = portfolioContext([{ role: 'user', content: question }]);
    assert(context.sources.some(source => source.url === expected), JSON.stringify(context.sources));
    assert(context.content.length < 9600);
  });
}

test('Byte points GitHub inquiries to project sources and keeps the note out of general introductions', () => {
  const ask = content => portfolioContext([{ role: 'user', content }]);
  for (const question of ['Where is his GitHub?', 'Can I see the repositories?']) {
    const context = ask(question);
    assert.match(context.content, /source repository/i);
    assert(context.content.includes('https://github.com/jkabonita'));
    assert(context.sources.some(source => source.url === '/projects'));
  }
  assert.doesNotMatch(ask('Tell me about Jancee').content, /GitHub profile|resume\.pdf/i);
});

test('follow-up questions retain the preceding project context', () => {
  const context = portfolioContext([{ role: 'user', content: 'Tell me about EcoPrint' }, { role: 'assistant', content: 'EcoPrint is a recycling system.' }, { role: 'user', content: 'What about its hardware?' }]);
  assert(context.content.includes('Ultrasonic'));
  assert(context.sources.some(source => source.url === '/projects/ecoprint'));
});

test('routine skills questions avoid sending the entire profile and gallery evidence', async () => {
  assert(portfolioKnowledge.sections.find(s => s.id === 'identity').content.length < 1800);
  mockFetch([completion('Skills reply')]);
  await ask();
  const prompt = calls[0].body.messages[0].content;
  assert(prompt.length < 12500, 'Keep the system prompt within the public chat token budget');
  assert(!prompt.includes('galleryEvidence'));
  assert(!prompt.includes('PUBLIC PORTFOLIO DIRECTORY'));
});

test('provider diagnostics omit secrets, visitor messages and upstream bodies', async () => {
  const originalWarn = console.warn;
  const records = [];
  console.warn = value => records.push(value);
  try {
    mockFetch([new Response('test-groq-key private upstream detail', { status: 503 }), completion('Recovered')]);
    await ask();
  } finally { console.warn = originalWarn; }
  assert(records.length > 0);
  const record = JSON.parse(records[0]);
  assert.equal(record.event, 'byte_provider_failure');
  assert.equal(record.status, 503);
  assert(!records.join('').includes('test-groq-key'));
  assert(!records.join('').includes(question.content));
  assert(!records.join('').includes('private upstream detail'));
});
