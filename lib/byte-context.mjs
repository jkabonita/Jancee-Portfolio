import { portfolioKnowledge } from './byte-knowledge.mjs';

const words = value => value.toLowerCase().match(/c\+\+|c#|[\p{L}\p{N}]+/gu) || [];
const topics = [
  [/\b(achievement|award|honor|honour)s?\b/i, 'achievements'],
  [/\b(git\s?hub|repos?|repositories|repository|source code|code samples?)\b/i, 'access'],
  [/\b(skills?|languages?|stack|technolog(?:y|ies)|frameworks?|kasanayan|programming)\b/i, 'skills'],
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
  return JSON.stringify(Object.fromEntries(['title', 'subtitle', 'year', 'liveUrl', 'githubUrl', 'client', 'role', 'contribution', 'summary', 'problem', 'architecture', 'tradeoff', 'stack', 'languages', 'outcomes', 'attribution', 'deployment', 'hardware', 'sourceNote'].filter(key => project[key]).map(key => [key, project[key]])));
}

export function portfolioContext(messages, knowledge = portfolioKnowledge) {
  const latest = messages.at(-1)?.content || '';
  const query = [...new Set(words(latest).filter(w => !stopwords.has(w) && (w.length > 2 || ['ai', 'ml', 'c#', 'c++'].includes(w))))];
  const previous = [...new Set(words(messages.slice(0, -1).map(m => m.content).join(' ')).filter(w => !stopwords.has(w) && w.length > 3))];
  const kinds = topics.filter(([pattern]) => pattern.test(latest)).map(([, kind]) => kind);
  const named = knowledge.sections.filter(s => s.kind === 'project' &&
    (latest.toLowerCase().includes(s.id) || latest.toLowerCase().includes(s.title.toLowerCase())));
  const comparison = named.length > 1 || /\b(compare|versus|vs\.?|difference|pagkakaiba)\b/i.test(latest);
  const scored = knowledge.sections.filter(s => s.id !== 'identity' && (s.kind !== 'access' || kinds.includes('access'))).map(section => {
    const title = section.title.toLowerCase();
    const searchable = section.content.toLowerCase();
    let score = query.reduce((sum, word) => sum + (title.includes(word) ? 7 : searchable.includes(word) ? 1 : 0), 0);
    score += previous.reduce((sum, word) => sum + (title.includes(word) ? .3 : 0), 0);
    if (kinds.includes(section.kind)) score += section.kind === 'access' ? 20 : 5;
    if (section.id === 'project-overview' && kinds.includes('project') && !named.length) score += 12;
    if (named.includes(section)) score += 60;
    if (named.length && section.id === 'project-overview') score -= 30;
    if (latest.toLowerCase().includes(section.id) || (section.kind === 'project' && latest.toLowerCase().includes(title))) score += 35;
    if (/\b(peso\s?lens|public finance|philippine budget|national budget|take.home pay|regional wages)\b/i.test(latest) && section.id === 'pesolens') score += 20;
    if (/\b(ai|ml|iot|machine learning|computer vision)\b/i.test(latest) && ['ecoprint', 'buyo-leaf', 'skills'].includes(section.id)) score += 15;
    let content = facts(section);
    if (comparison && section.kind === 'project') {
      const project = JSON.parse(content);
      // Reserve space for both projects, including each developer contribution.
      content = JSON.stringify(Object.fromEntries(['title', 'client', 'role', 'contribution', 'summary', 'stack', 'languages', 'outcomes', 'attribution', 'deployment'].filter(key => project[key]).map(key => [key, project[key]])));
    }
    return { section, score, content };
  }).sort((a, b) => b.score - a.score);
  const identity = knowledge.sections.find(s => s.id === 'identity');
  const selected = [{ section: identity, content: facts(identity) }];
  let length = identity.content.length;
  for (const { section, score, content } of scored) {
    if (selected.length >= 4) break;
    if (score <= 0 || length + content.length > 9000) continue;
    selected.push({ section, content });
    length += content.length;
  }
  return {
    content: 'RELEVANT DOCUMENTED FACTS:\n' + selected.map(({ section: s, content }) => '[' + s.title + '] Source: ' + s.url + '\n' + content).join('\n\n'),
    sources: selected.slice(1, 4).concat(selected[0]).slice(0, 4).map(({ section: { title, url } }) => ({ title, url }))
  };
}
