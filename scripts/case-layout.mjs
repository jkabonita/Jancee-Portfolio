// Keep all reading aids in the initial document; JavaScript only tracks the current section.
export function caseStudyLayout(html, project, projects, esc) {
  const p = project;
  const words = [p.summary, p.problem, p.architecture, p.whyItMatters || '', p.contribution || '', ...(p.features || []), ...(p.outcomes || []),
    ...(p.detailSections || []).flatMap(detail => [detail.text || '', ...detail.items.map(item => item.label + ' ' + item.text)])]
    .join(' ').split(/\s+/).length;
  const related = projects.filter(other => other.id !== p.id)
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category)).slice(0, 2);
  const next = '<section class="dialog-section"><h2>Keep exploring</h2><div class="case-next">' + related.map(other =>
    '<a href="/projects/' + other.id + '"><strong>' + esc(other.title) + ' ↗</strong><span>' + esc(other.subtitle) + '</span></a>').join('') +
    '</div><p><a class="inline-link" href="/projects">Explore all 10 projects →</a></p></section>';
  html = html.replace(/<section class="dialog-section"><h2>More projects<\/h2>[\s\S]*?<\/section>/, next);
  const sections = [];
  html = html.replace(/<section class="dialog-section"><h2>(.*?)<\/h2>/g, (_, title) => {
    const id = title.toLowerCase().replace(/&amp;/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    sections.push({ title, id });
    return '<section class="dialog-section" id="' + id + '"><h2>' + title + '</h2>';
  });
  const breadcrumbs = '<nav class="breadcrumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/projects">Projects</a></li><li><span aria-current="page">' + esc(p.title) + '</span></li></ol></nav>';
  html = html.replace('<a class="inline-link" href="/projects">← All projects</a>', breadcrumbs);
  html = html.replace('<header>', '<header class="case-intro">');
  html = html.replace('</header>', '<dl class="case-facts"><div><dt>Reading time</dt><dd>' + Math.max(2, Math.ceil(words / 200)) +
    ' min read</dd></div><div><dt>Focus</dt><dd>' + esc(p.category) + '</dd></div></dl></header>');
  const contents = '<div class="case-layout"><details class="case-contents" open><summary>On this page</summary><nav aria-label="Case study sections"><ol>' +
    sections.map(({ title, id }) => '<li><a href="#' + id + '">' + title + '</a></li>').join('') + '</ol></nav></details><div class="case-body">';
  html = html.replace('</header>', '</header>' + contents);
  const cta = '<aside class="case-cta"><h2>Have a role or project in mind?</h2><p>Let’s talk about software, applied AI, or the next problem worth solving.</p><div class="profile-actions"><a class="button button-dark" href="mailto:abonita.jancee@gmail.com">Get in touch ↗</a><a class="button button-text" href="/projects">Explore all projects ↗</a></div></aside>';
  return html.replace('</article></main>', cta + '</div></div></article></main>');
}
