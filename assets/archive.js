(() => {
  const normalise = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

  function initArchive(archive) {
    const tools = archive.querySelector('.tools');
    const choices = tools.querySelector('.choices');
    const select = tools.querySelector('select');
    const search = tools.querySelector('input');
    const label = archive.id;
    const status = archive.querySelector('[role=status]');
    const empty = archive.querySelector('.empty');
    const groups = Array.from(archive.querySelectorAll('.group'), section => {
      const title = section.querySelector('h2').textContent;
      const entries = Array.from(section.querySelectorAll('.entry'), element => {
        const text = Array.from(element.querySelectorAll('.stamp,h3,.authors,.venue,.place'), item => item.textContent).join(' ');
        return { element, text: normalise(title + ' ' + text) };
      });
      return { section, title, entries };
    });
    const options = ['All ' + label, ...groups.map(group => group.title)];
    const buttons = options.map((name, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.append(name, document.createElement('span'));
      choices.append(button);
      select.add(new Option(name, String(index)));
      button.addEventListener('click', () => {
        select.selectedIndex = index;
        update();
      });
      return button;
    });
    function update(scroll = true) {
      const query = normalise(search.value).split(' ').filter(Boolean);
      const current = select.selectedIndex;
      let total = 0, visible = 0;
      groups.forEach(({ entries, section }, index) => {
        let count = 0;
        for (const { text, element } of entries) {
          element.hidden = !query.every(word => text.includes(word));
          if (!element.hidden) count++;
        }
        section.hidden = !count || (current > 0 && current !== index + 1);
        buttons[index + 1].lastElementChild.textContent = count;
        total += count;
        if (!section.hidden) visible += count;
      });
      buttons[0].lastElementChild.textContent = total;
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(current === i)));
      empty.hidden = visible > 0;
      status.textContent = visible + ' ' + (visible === 1 ? label.slice(0, -1) : label);
      if (scroll && window.scrollY) window.scrollTo(0, 0);
    }
    search.addEventListener('input', update);
    select.addEventListener('change', update);
    empty.querySelector('button').addEventListener('click', () => {
      search.value = '';
      select.selectedIndex = 0;
      update();
      search.focus();
    });
    update(false);
    tools.hidden = false;
  }

  document.querySelectorAll('.archive').forEach(initArchive);

  // The text remains selectable even when a browser blocks local clipboard access.
  document.querySelectorAll('.copy').forEach(button => {
    button.hidden = false;
    const pre = button.previousElementSibling;
    const status = button.nextElementSibling;
    let timer;
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(pre.textContent);
        status.textContent = 'Copied';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        if (document.execCommand('copy')) {
          selection.removeAllRanges();
          status.textContent = 'Copied';
        } else {
          status.textContent = 'Text selected. Use your browser’s Copy command.';
        }
      }
      timer = setTimeout(() => status.textContent = '', 3500);
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const open = document.activeElement.closest('details[open]');
    if (open) {
      open.open = false;
      open.querySelector('summary').focus();
    }
  });
})();
