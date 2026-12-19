import { portfolioKnowledge } from './byte-knowledge.mjs';

const words = value => value.toLowerCase().match(/c\+\+|c#|[\p{L}\p{N}]+/gu) || [];
const topics = [
  [/\b(git\s?hub|repos?|repositories|repository|source code|code samples?)\b/i, 'access'],
  [/\b(skills?|languages?|stack|technology|kasanayan|programming)\b/i, 'skills'],
  [/\b(educat|degree|graduate|school|college|bsit|pag.?aaral)\w*/i, 'education'],
  [/\b(certificat|credential|badge|award|recognition|civil service)\w*/i, 'certificate'],
  [/\b(leadership|leader|officer|organizat|community|volunteer)\w*/i, 'leadership'],
  [/\b(experience|intern|work history|career|trabaho)\w*/i, 'experience'],
  [/\b(project|portfolio|built|binuo|proyekto)\w*/i, 'project']
];
const stopwords = new Set(['the', 'and', 'what', 'has', 'his', 'her', 'about', 'jancee', 'kenn', 'abonita', 'does', 'can', 'tell', 'with', 'for', 'are', 'how', 'was', 'did', 'that', 'this', 'you', 'have', 'ang', 'niya', 'mga']);

function facts(section) {
  if (section.kind !== 'project') return section.content;
  const project = JSON.parse(section.content);
  // Include specific sensor and peripheral names when someone asks about hardware.
  const hardware = project.technologyGroups?.filter(group => /hardware|machine|device|vision|sensor|detection/i.test(group.label));
  if (hardware?.length) project.hardware = hardware;
  // Gallery captions, duplicated links and presentation settings add no value
  // to ordinary answers. Preserve the actual implementation and attribution.
  return JSON.stringify(Object.fromEntries(['title', 'subtitle', 'year', 'liveUrl', 'organization', 'summary', 'problem', 'architecture', 'stack', 'languages', 'features', 'outcomes', 'attribution', 'deployment', 'topology', 'hardware'].filter(key => project[key]).map(key => [key, project[key]])));
}

export function portfolioContext(messages, knowledge = portfolioKnowledge) {
  const latest = messages.at(-1)?.content || '';
  const query = [...new Set(words(latest).filter(w => !stopwords.has(w) && (w.length > 2 || ['ai', 'ml', 'c#', 'c++'].includes(w))))];
  const previous = [...new Set(words(messages.slice(0, -1).map(m => m.content).join(' ')).filter(w => !stopwords.has(w) && w.length > 3))];
  const kinds = topics.filter(([pattern]) => pattern.test(latest)).map(([, kind]) => kind);
  const scored = knowledge.sections.filter(s => s.id !== 'identity' && (s.kind !== 'access' || kinds.includes('access'))).map(section => {
    const title = section.title.toLowerCase();
    const content = section.content.toLowerCase();
    let score = query.reduce((sum, word) => sum + (title.includes(word) ? 7 : content.includes(word) ? 1 : 0), 0);
    score += previous.reduce((sum, word) => sum + (title.includes(word) ? .3 : 0), 0);
    if (kinds.includes(section.kind)) score += section.kind === 'access' ? 20 : 5;
    if (section.id === 'project-overview' && kinds.includes('project')) score += 12;
    if (latest.toLowerCase().includes(section.id) || (section.kind === 'project' && latest.toLowerCase().includes(title))) score += 35;
    if (/\b(peso\s?lens|public finance|philippine budget|national budget|take.home pay|regional wages)\b/i.test(latest) && section.id === 'pesolens') score += 20;
    if (/\b(ai|ml|iot|machine learning|computer vision)\b/i.test(latest) && ['ecoprint', 'buyo-leaf', 'skills'].includes(section.id)) score += 15;
    return { section, score, content: facts(section) };
  }).sort((a, b) => b.score - a.score);
  const identity = knowledge.sections.find(s => s.id === 'identity');
  const selected = [identity];
  let length = identity.content.length;
  for (const { section, score, content } of scored) {
    if (selected.length >= 4) break;
    if (score <= 0 || length + content.length > 9000) continue;
    selected.push(section);
    length += content.length;
  }
  return {
    content: 'RELEVANT DOCUMENTED FACTS:\n' + selected.map(s => '[' + s.title + '] Source: ' + s.url + '\n' + facts(s)).join('\n\n'),
    sources: selected.slice(1, 4).concat(identity).slice(0, 4).map(({ title, url }) => ({ title, url }))
  };
}
