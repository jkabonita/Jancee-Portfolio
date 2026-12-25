// Project evidence shared by visible skills, search, structured data and Byte.
// Match declared fields only: prose can mention tools that are not in use.
const definitions = [
  ['PHP', 'php', 'languages', /\bphp(?:\s|\d|$)|vanilla php/i],
  ['JavaScript', 'javascript', 'languages', /javascript/i],
  ['TypeScript', 'typescript', 'languages', /typescript/i],
  ['Python', 'python', 'languages', /python/i],
  ['Laravel', 'laravel', 'web', /laravel/i],
  ['CodeIgniter 4', 'codeigniter', 'web', /codeigniter/i],
  ['Vue 3', 'vuejs', 'interface', /vue/i],
  ['Inertia.js', null, 'interface', /inertia/i],
  ['Livewire', 'livewire', 'interface', /livewire/i],
  ['Blade', null, 'interface', /blade/i],
  ['Tailwind CSS', 'tailwindcss', 'interface', /tailwind/i],
  ['Bootstrap', 'bootstrap', 'interface', /bootstrap/i],
  ['Alpine.js', 'alpinejs', 'interface', /alpine/i],
  ['MySQL', 'mysql', 'data', /mysql|mariadb/i],
  ['PostgreSQL', 'postgresql', 'data', /postgresql/i],
  ['SQLite', null, 'data', /sqlite/i],
  ['PyTorch', 'pytorch', 'vision', /pytorch/i],
  ['YOLOv8', null, 'vision', /yolov8/i],
  ['OpenCV', 'opencv', 'vision', /opencv/i],
  ['Raspberry Pi', 'raspberrypi', 'vision', /raspberry pi/i],
  ['FastAPI', 'fastapi', 'vision', /fastapi/i],
  ['Flask', 'flask', 'vision', /flask/i],
  ['PaddleOCR', null, 'vision', /paddleocr/i],
  ['Docker', 'docker', 'delivery', /docker/i],
  ['Render', 'render', 'delivery', /\brender\b/i],
  ['Wasmer', 'wasmer', 'delivery', /wasmer/i],
  ['GitHub Actions', null, 'delivery', /github actions/i],
  ['Vite', null, 'quality', /\bvite\b/i],
  ['PHPUnit', null, 'quality', /phpunit/i],
  ['Pest', null, 'quality', /\bpest\b/i],
  ['pytest', null, 'quality', /pytest/i],
  ['Playwright', null, 'quality', /playwright/i]
];

export function declaredTechnologies(project) {
  return [...new Set([...(project.stack || []), ...(project.languages || []),
    ...(project.technologyGroups || []).flatMap(group => group.items)])];
}

export function technologyEvidence(projects) {
  return definitions.map(([name, icon, group, pattern]) => ({ name, icon, group,
    projects: projects.filter(project => declaredTechnologies(project).some(value => pattern.test(value)))
      .map(({ id, title }) => ({ id, title }))
  })).filter(item => item.projects.length);
}

const groups = [
  ['Backend development', ['PHP', 'Laravel', 'CodeIgniter 4'], 'I build enrollment checks, ballot submissions and stock updates for campus applications.', ['dejavote', 'prodaxsys']],
  ['Web interfaces', ['JavaScript', 'TypeScript', 'Vue 3', 'Inertia.js', 'Blade', 'Livewire'], 'I build lesson viewers, quiz screens and forms for staff to maintain records.', ['gramatecha', 'sk-management']],
  ['Databases', ['MySQL', 'PostgreSQL', 'SQLite'], 'I model orders and inventory, store dated observations and write SQL for reports.', ['prodaxsys', 'pesolens']],
  ['Testing and delivery', ['PHPUnit', 'pytest', 'Playwright', 'Docker', 'GitHub Actions'], 'I test calculations and data imports, check browser behavior and automate releases.', ['pesolens', 'prodaxsys']],
  ['Data processing', ['Python', 'FastAPI', 'PaddleOCR'], 'I collect published figures and extract text from documents for review.', ['pesolens', 'sk-management']],
  ['Computer vision', ['PyTorch', 'YOLOv8', 'OpenCV', 'Raspberry Pi'], 'I connect image classification and object detection to physical sorting machines.', ['ecoprint', 'buyo-leaf']]
];

export function coreSkills(projects) {
  const evidence = technologyEvidence(projects);
  return ['PHP', 'Laravel', 'JavaScript', 'Vue 3', 'MySQL', 'PostgreSQL']
    .map(name => evidence.find(item => item.name === name)).filter(Boolean);
}

export function projectSkills(projects, esc) {
  const evidence = technologyEvidence(projects);
  return '<div class="skills-grid skills-grid--resume project-skills">' + groups.map(([title, names, description, ids], index) => {
    const items = evidence.filter(item => names.includes(item.name));
    const examples = ids.map(id => projects.find(project => project.id === id));
    return '<article class="skill-group"><span class="skill-number">0' + (index + 1) + ' /</span><h3>' + esc(title) + '</h3><p>' + esc(description) + '</p><ul class="skill-tags">' + items.map(item => '<li><a href="/projects?q=' + encodeURIComponent(item.name) + '#catalog">' + esc(item.name) + '</a></li>').join('') + '</ul><div class="skill-projects">' + examples.map(project => '<a href="/projects/' + project.id + '">' + esc(project.title) + ' ↗</a>').join('') + '</div></article>';
  }).join('') + '</div>';
}

export function coreStack(projects, esc) {
  return '<div class="stack-window"><ul>' + coreSkills(projects).map(item =>
    '<li><a href="/projects?q=' + encodeURIComponent(item.name) + '#catalog" aria-label="View ' + esc(item.name) + ' projects"><img src="/assets/tech-stack/' + item.icon + '.svg" alt="' + esc(item.name) + ' logo" aria-hidden="true" width="29" height="29">' + esc(item.name) + '</a></li>'
  ).join('') + '</ul></div>';
}

export function capabilities(projects, esc) {
  const cards = [
    ['01', 'Backend development', 'I use database transactions to keep related changes together, from recording a ballot to updating inventory at pickup.', ['PHP', 'Laravel', 'MySQL'], ['dejavote', 'prodaxsys']],
    ['02', 'Web interfaces', 'I built viewers for slides and videos, timed quizzes for students and forms for council staff.', ['Vue 3', 'TypeScript', 'Livewire'], ['gramatecha', 'sk-management']],
    ['03', 'Data and reporting', 'I turn dated reports into searchable wage and budget comparisons. For election staff, I built turnout reports by college.', ['Python', 'PostgreSQL', 'SQL'], ['pesolens', 'dejavote']]
  ];
  return '<section id="capabilities" class="container capabilities" aria-labelledby="capabilities-title"><div class="area-head"><div><p class="section-kicker">TECHNICAL SKILLS</p><h2 id="capabilities-title">Skills in practice<span>.</span></h2></div><a class="more" href="/experience#stack">All skills ↗</a></div><div class="capability-grid">' + cards.map(([number, title, description, stack, ids]) => '<article class="capability-card"><span class="capability-number">' + number + '</span><h3>' + title + '</h3><p>' + description + '</p><ul class="work-tags">' + stack.map(name => '<li>' + esc(name) + '</li>').join('') + '</ul><div class="capability-links">' + ids.map(id => { const project = projects.find(p => p.id === id); return '<a href="/projects/' + id + '">' + esc(project.title) + ' ↗</a>'; }).join('') + '</div></article>').join('') + '</div></section>';
}
