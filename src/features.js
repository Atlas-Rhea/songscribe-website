const sideBySide = matchMedia('(min-width: 43.75em)');

for (const summary of document.querySelectorAll('.group summary')) {
  const row = summary.parentElement;
  summary.addEventListener('click', (e) => {
    if (sideBySide.matches) {
      // Closing the open row would leave its half of the screen empty.
      if (row.open) e.preventDefault();
      return;
    }
    // The picture that closes may sit above this row, so hold the row still,
    // then glide just far enough to show the picture it opened.
    const before = summary.getBoundingClientRect().top;
    requestAnimationFrame(() => {
      scrollBy({ top: summary.getBoundingClientRect().top - before, behavior: 'instant' });
      if (row.open) row.scrollIntoView({ block: 'nearest' });
    });
  });
}

// /features/#setlists opens that row.
function openLinkedRow() {
  const row = document.getElementById(location.hash.slice(1));
  if (!row?.matches('details')) return;
  row.open = true;
  // Side by side, the picture is taller than its row, so aim the browser at the whole group.
  if (sideBySide.matches) location.replace(`#${row.closest('section').id}`);
  else row.scrollIntoView();
}

openLinkedRow();
addEventListener('hashchange', openLinkedRow);
