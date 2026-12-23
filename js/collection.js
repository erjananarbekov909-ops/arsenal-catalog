// Демонстрационные данные. Длина в мм, масса в граммах.
(() => {
  const items = [
    ['01', 'Север', 'Карабин', 960, 3180, 'Орех', 'Коричневый', 'long'],
    ['02', 'Гранит', 'Пистолет', 194, 820, 'Полимер', 'Графитовый', 'short'],
    ['03', 'Тайга', 'Ружьё', 1150, 3450, 'Бук', 'Медовый', 'double'],
    ['04', 'Эхо', 'Револьвер', 245, 970, 'Орех', 'Коричневый', 'wheel'],
    ['05', 'Горизонт', 'Винтовка', 1100, 3750, 'Полимер', 'Оливковый', 'long'],
    ['06', 'Барс', 'Карабин', 910, 2960, 'Полимер', 'Графитовый', 'long'],
    ['07', 'Туман', 'Ружьё', 1080, 3240, 'Орех', 'Коричневый', 'double'],
    ['08', 'Спектр', 'Пистолет', 182, 755, 'Полимер', 'Оливковый', 'short'],
    ['09', 'Вега', 'Винтовка', 1140, 3920, 'Бук', 'Медовый', 'long']
  ].map(([id,name,type,length,mass,material,color,shape]) =>
    ({id,name,type,length,mass,material,color,shape}));

  const get = id => document.getElementById(id);
  const find = id => items.find(item => item.id === id);
  const fields = [
    ['Вид', 'type', ''],
    ['Общая длина', 'length', ' мм'],
    ['Масса', 'mass', ' г'],
    ['Материал ложи или накладок', 'material', ''],
    ['Цвет отделки', 'color', '']
  ];

  // Условные силуэты для карточек, без внешних библиотек.
// Фотографии для каждой карточки
function picture(item) {
  const images = {
    '01': 'images/weapon/Sever.jpg',
    '02': 'images/weapon/Granit.jpg',
    '03': 'images/weapon/saiga.jpg',
    '04': 'images/weapon/ego.webp',
    '05': 'images/weapon/gorizont.jpg',
    '06': 'images/weapon/bars.jpg',
    '07': 'images/weapon/tuman.jpg',
    '08': 'images/weapon/spektr.jpeg',
    '09': 'images/weapon/vega.jpg'
  };

  return `
    <img
      src="${images[item.id]}"
      alt="${item.name}"
      class="weapon-photo"
      loading="lazy"
    >
  `;
}

  // Параметр ids сохраняет выбор при переходе даже при открытии HTML с диска.
  const key = 'arsenal.comparison.v1';
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  let initial = params.get('ids');
  if (initial === null) {
    try { initial = localStorage.getItem(key); } catch {}
  }
  let ids = [...new Set((initial || '').split(',').filter(find))].slice(0,3);
  document.querySelector('nav a[href="' + page + '.html"]').setAttribute('aria-current','page');

  function sync() {
    try { localStorage.setItem(key, ids.join(',')); } catch {}
    get('count').textContent = ids.length;
    const query = '?ids=' + ids.join(',');
    document.querySelectorAll('nav a, .back, .tray a').forEach(link => {
      if (!link.pathname.endsWith('index.html')) link.search = query;
    });
    try { history.replaceState(null, '', query); } catch {}
  }

  function rows(item) {
    return fields.map(([title,field,unit]) =>
      `<div><dt>${title}</dt><dd>${item[field]}${unit}</dd></div>`).join('');
  }

  function catalog() {
    let type = 'Все';
    const types = ['Все', ...new Set(items.map(item => item.type))];
    get('groups').innerHTML = types.map(name => `<button>${name}</button>`).join('');
    const dialog = document.querySelector('dialog');

    function updateSelection() {
      sync();
      document.querySelector('.tray').hidden = !ids.length;
      get('summary').textContent = 'Выбрано ' + ids.length + ' из 3';
      document.querySelectorAll('#cards input').forEach(box => {
        box.checked = ids.includes(box.value);
      });
    }

    function render() {
      const query = get('query').value.trim().toLowerCase();
      const list = items.filter(item => {
        const text = [item.name,item.type,item.material,item.color,item.id].join(' ');
        return (type === 'Все' || item.type === type) && text.toLowerCase().includes(query);
      });
      const sort = get('sort').value;
      if (sort === 'name') list.sort((a,b) => a.name.localeCompare(b.name,'ru'));
      if (sort === 'mass' || sort === 'length') list.sort((a,b) => a[sort] - b[sort]);
      for (const button of get('groups').children) {
        button.setAttribute('aria-pressed',button.textContent === type);
      }
      get('found').textContent = 'Найдено ' + list.length + ' из ' + items.length;
      get('cards').innerHTML = list.map(item => `
        <article>
          <div class="art"><span>№ ${item.id}</span>${picture(item)}</div>
          <div class="info">
            <div class="eyebrow">${item.type}</div>
            <h2>${item.name}</h2>
            <p>${item.length} мм &nbsp; / &nbsp; ${item.mass} г &nbsp; / &nbsp; ${item.material}</p>
            <div class="row spread">
              <label><input type="checkbox" value="${item.id}" aria-label="Сравнить — ${item.name}">Сравнить</label>
              <button data-id="${item.id}" aria-haspopup="dialog">Подробнее ↗</button>
            </div>
          </div>
        </article>`).join('') || '<p>Совпадений нет. Измените поиск или сбросьте фильтры.</p>';
      updateSelection();
    }

    get('groups').onclick = event => {
      if (!event.target.matches('button')) return;
      type = event.target.textContent;
      render();
    };
    get('query').oninput = render;
    get('sort').onchange = render;
    get('reset').onclick = () => {
      type = 'Все';
      get('query').value = '';
      get('sort').value = '';
      render();
    };

    let timer;
    get('cards').onchange = event => {
      const box = event.target;
      if (box.checked && ids.length === 3) {
        box.checked = false;
        get('notice').textContent = 'Уже выбраны три карточки. Снимите одну отметку.';
        clearTimeout(timer);
        timer = setTimeout(() => get('notice').textContent = '', 3000);
        return;
      }
      if (box.checked) ids.push(box.value);
      else ids = ids.filter(id => id !== box.value);
      updateSelection();
    };
    get('cards').onclick = event => {
      const item = find(event.target.dataset.id);
      if (!item) return;
      get('details').innerHTML = `
        <div class="art">${picture(item)}</div>
        <div class="info">
          <button class="exit" aria-label="Закрыть" autofocus>×</button>
          <div class="eyebrow">Учебный пример № ${item.id}</div>
          <h2 id="model">${item.name}</h2>
          <dl>${rows(item)}</dl>
        </div>`;
      dialog.querySelector('.exit').onclick = () => dialog.close();
      dialog.showModal();
    };
    dialog.onclick = event => {
      if (event.target === dialog) dialog.close();
    };
    render();
  }

  function compare() {
    function render() {
      sync();
      const selected = ids.map(find);
      const count = Math.min(3, ids.length + 1);
      get('pickers').innerHTML = Array.from({length:count}, (_,i) => `
        <select aria-label="Позиция ${i+1}" data-slot="${i}">
          <option value="">${ids[i] ? 'Убрать из списка' : '+ Добавить модель'}</option>
          ${items.map(item => `<option value="${item.id}" ${ids[i] === item.id ? 'selected' : ids.includes(item.id) ? 'disabled' : ''}>${item.type} · ${item.name}</option>`).join('')}
        </select>`).join('');
      get('clear').disabled = !ids.length;
      get('diff').disabled = ids.length < 2;
      get('hint').textContent = ids.length < 2 ? 'Выберите две или три модели для сравнения.' :
        'Разница по длине — ' + range('length') + ' мм. По массе — ' + range('mass') + ' г.';
      function range(field) {
        const values = selected.map(item => item[field]);
        return Math.max(...values) - Math.min(...values);
      }
      const target = get('table');
      if (ids.length < 2) {
        target.innerHTML = '';
        return;
      }
      const lines = fields.map(([title,field,unit]) => {
        const different = new Set(selected.map(item => item[field])).size > 1;
        if (!different && get('diff').checked) return '';
        return `<tr class="${different ? 'different' : ''}"><th scope="row">${title}</th>
          ${selected.map(item => `<td>${item[field]}${unit}</td>`).join('')}</tr>`;
      }).join('');
      target.style.setProperty('--n', selected.length);
      target.innerHTML = `<table aria-label="Характеристики">
        <thead><tr><th>Модель</th>${selected.map(item => `<th scope="col"><div class="art">${picture(item)}</div>${item.name}</th>`).join('')}</tr></thead>
        <tbody>${lines}</tbody></table>`;
    }
    get('pickers').onchange = event => {
      const i = Number(event.target.dataset.slot);
      if (event.target.value) ids[i] = event.target.value;
      else ids.splice(i,1);
      render();
      get('pickers').children[Math.min(i,get('pickers').children.length-1)].focus();
    };
    get('diff').onchange = render;
    get('clear').onclick = () => {
      ids = [];
      get('diff').checked = false;
      render();
    };
    render();
  }

  window.onpageshow = event => {
    if (event.persisted) {
      try {
        if (localStorage.getItem(key) !== null) {
          location.replace(location.pathname + '?ids=' + encodeURIComponent(localStorage.getItem(key)));
        }
      } catch {}
    }
  };
  if (page === 'catalog') catalog();
  else compare();
})();
