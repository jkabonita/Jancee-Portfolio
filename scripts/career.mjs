// Public work history, ordered by end date. The month is the finest precision
// documented for these roles, except for the separate internship certificate.
export const positions = [
  { id: 'web-application-developer-cbsua', title: 'Web Application Developer',
    employer: 'Central Bicol State University of Agriculture', unit: 'Pili Campus',
    start: '2026-07', end: '2026-10', type: 'Part-time', logo: 'cbsua',
    summary: 'Built GRAMATECHA with Laravel, Vue 3 and TypeScript so Grade 9 students could study Filipino through readings, video lessons and timed quizzes.' },
  { id: 'lead-technical-programmer-sas', title: 'Lead Technical Programmer',
    employer: 'Camarines Sur Polytechnic Colleges', unit: 'Student Affairs and Services',
    start: '2024-08', end: '2026-07', type: 'Part-time', logo: 'cspc',
    summary: 'Built and deployed DEJAVOTE, a Laravel election platform that checks voter eligibility, shows college-specific ballots and reports turnout.' },
  { id: 'software-engineer-intern', title: 'Software Engineer Intern',
    employer: 'Wizzard Technologies Inc.', unit: 'Pasig City',
    start: '2026-03', end: '2026-04', type: 'Internship', logo: 'wizzard-technologies',
    summary: 'Completed 486 hours building admin tools for Marikina Polytechnic College, tuning SQL queries and resolving over 50 API integration issues.' }
];

export const academicAward = 'Technology Development Leadership Award';
export const achievements = [
  { id: 'certificate-cisco-javascript-2026', date: '2026-11-10', name: 'JavaScript Essentials 1 & 2',
    detail: 'Cisco Networking Academy badge covering JavaScript fundamentals and debugging.' },
  { id: 'certificate-gramatecha-programmer', date: '2026-08-07', name: 'GRAMATECHA Certificate of Appreciation',
    detail: 'CBSUA recognized my work programming a Filipino learning platform for Grade 9 students.' },
  { id: 'education', date: '2026', name: academicAward,
    detail: 'I graduated from CSPC with a BS in Information Technology and was a Dean’s Lister.' },
  { id: 'jpcs-recognition-title', date: '2025', end: '2026', name: 'Innovative Infrastructure Development Award',
    detail: 'Our JPCS CSPC chapter received this award for the 13th and 14th Bicol Youth Congress in Information Technology.' },
  { id: 'certificate-civil-service-recognition', date: '2025-12-22', name: 'Career Service Examination recognition',
    detail: 'The Municipality of Bato recognized me for passing the Civil Service Commission examination.' }
];

const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function time(value) {
  const [year, month, day] = value.split('-');
  const label = month ? months[Number(month) - 1] + ' ' + (day ? Number(day) + ', ' : '') + year : year;
  return '<time datetime="' + value + '">' + label + '</time>';
}
export const period = ({ start, end }) => time(start) + ' – ' + time(end);

export function homePositions(esc) {
  return positions.map(job =>
    '<a class="position" href="/experience#' + job.id + '">' +
    '<img loading="lazy" width="50" height="50" src="/assets/logos/' + job.logo + '-108.webp" alt="' + esc(job.employer) + ' logo">' +
    '<div><h3>' + esc(job.title) + '</h3><p>' + esc(job.employer) + '</p>' +
    '<small class="position-meta"><span>' + period(job) + '</span><span>' + job.type + '</span></small></div>' +
    '<p>' + esc(job.summary) + '</p><span aria-hidden="true">↗</span></a>').join('\n');
}

export function experienceContent(html, esc) {
  const items = achievements.map(item => '<li><a href="#' + item.id + '">' +
    '<span class="achievement-date">' + (item.end ? period({ start: item.date, end: item.end }) : time(item.date)) + '</span>' +
    '<span><strong>' + esc(item.name) + '</strong><span>' + esc(item.detail) + '</span></span>' +
    '<span aria-hidden="true">↗</span></a></li>').join('\n');
  return html.replace('<!-- achievement-links -->', items)
    .replace(/<!-- position:([a-z-]+) -->/g, (_, id) => {
      const job = positions.find(position => position.id === id);
      if (!job) throw Error('Unknown position ' + id);
      return '<div class="position-meta"><span class="timeline-date">' + period(job) + '</span>' +
        '<span class="role-type">' + job.type + '</span></div><h3>' + esc(job.title) + '</h3>';
    });
}
