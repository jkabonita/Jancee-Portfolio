// The same artwork follows each card into its case study. Gallery links still open the original image.
const instruments = {
  'buyo-leaf': '<i class="leaf-reader"><i></i></i>',
  'sk-management': '<i class="ledger-bars">' + '<i></i>'.repeat(7) + '</i>',
  'mtk-toolkit': '<i class="chip-traces">' + '<i></i>'.repeat(5) + '</i>'
};

export function projectPreview(project, escape, detail = false) {
  const { id, gallery } = project;
  const index = project.thumbnailIndex ?? (id === 'prodaxsys' ? 2 : 0);
  const cover = gallery?.[index];
  const classes = (detail ? 'case-cover ' : '') + 'work-image work-image--' + id + (cover ? '' : ' artwork-only');
  const linked = detail && cover;
  const link = linked ? ' href="/' + escape(cover.src) + '" data-case-photo="' + index + '" aria-label="View gallery · ' + gallery.length + ' ↗"' : '';
  const src = cover && (!detail && project.thumbnailIndex !== undefined) ? '/' + escape(cover.thumbnail || cover.src)
    : detail && cover ? '/' + escape(cover.thumbnail || cover.src) : '/assets/cards/' + id + '.webp';
  const screenshot = cover ? '<div class="preview-window"><img src="' + src + '" alt="' + escape(cover.alt) + '" width="' + cover.width + '" height="' + cover.height + '"' + (detail ? '' : ' loading="lazy"') + ' decoding="async"></div>' : '';
  const tag = linked ? 'a' : 'div';
  return '<' + tag + ' class="' + classes + '"' + link + '>' +
    '<div class="preview-light" aria-hidden="true"></div>' + screenshot +
    '<div class="preview-art" aria-hidden="true"><i class="preview-model" style="--poster:url(/assets/art/' + id + '-still.webp);--model:url(/assets/art/' + id + '-motion.webp)"></i>' + (instruments[id] || '') + '</div>' +
    (linked ? '<span>View gallery · ' + gallery.length + ' ↗</span>' : '') + '</' + tag + '>';
}
