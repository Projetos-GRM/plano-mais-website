(() => {
  // Seleção do Guia de Convênios 2025.2, páginas 15, 16 e 18.
  const partners = [
    {name: 'Karina Shopping Pet', segment: 'Pet shop', address: 'Av. Central, 10, loja 02, Ville Blanche', city: 'Cabo Frio', services: 'Banho e tosa'},
    {name: 'Óticas Forte', segment: 'Ótica', address: 'Rua José Rodrigues Povoas, 500, loja 07, Gamboa', city: 'Cabo Frio', products: 'Óculos'},
    {name: 'UP Concept', segment: 'Beleza', address: 'Rua José Antônio Sampaio, 173, Parque Riviera', city: 'Cabo Frio', services: 'Salão de beleza'},
    {name: 'Lulu Studio', segment: 'Pet shop', address: 'Rua São Lucas, 482, casa 01', city: 'Rio das Ostras', services: 'Banho e tosa'},
    {name: 'Ração Pra Dar e Vender', segment: 'Pet shop', address: 'Rua Francisco Mendes, 149, loja 02, Centro', city: 'Cabo Frio', products: 'Ração e suplementos'},
    {name: 'Ser + Fitness Training', segment: 'Academia', address: 'Rua José de Alencar, s/n, lote 01, lojas 2 e 3', city: 'Rio das Ostras'},
    {name: 'Óticas Canions', segment: 'Ótica', address: 'Rua Raul Veiga, 60, Centro', city: 'Cabo Frio', products: 'Óculos'},
    {name: 'Veterinária É o Bicho', segment: 'Veterinária', address: 'Rua Francisco Vasconcelos, 55, São Cristóvão', city: 'Cabo Frio'}
  ];

  const search = document.querySelector('#cm-search');
  const segment = document.querySelector('#cm-segment');
  const list = document.querySelector('#cm-list');
  const locationPanel = document.querySelector('#cm-location');
  const map = locationPanel.querySelector('iframe');
  const mapLink = locationPanel.querySelector('a');
  const count = document.querySelector('#cm-count');
  const compact = window.matchMedia('(max-width: 800px)');
  const fullPlaceholder = search.placeholder;
  function updatePlaceholder() {
    search.placeholder = compact.matches ? 'Nome, cidade ou serviço' : fullPlaceholder;
  }
  compact.addEventListener('change', updatePlaceholder);
  updatePlaceholder();

  // O atalho flutuante cobre os controles quando a margem lateral é estreita.
  const floating = document.querySelector('.whatsapp-floating');
  if (floating && 'IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      floating.classList.toggle('cm-over-controls', visible.size > 0);
    });
    document.querySelectorAll('.cm-help, .cm-partner, .cm-legal').forEach(area => observer.observe(area));
  }

  // Evita voltar ao topo enquanto aguardamos os destinos externos.
  document.querySelectorAll('.clube a[href="#"]').forEach(link => {
    link.addEventListener('click', event => event.preventDefault());
  });
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  for (const category of [...new Set(partners.map(item => item.segment))].sort()) {
    segment.add(new Option(category, category));
  }

  function selectPartner(item, button) {
    list.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    const address = encodeURIComponent([item.address, item.city, 'RJ', 'Brasil'].join(', '));
    const url = 'https://maps.google.com/maps?hl=pt-BR&z=16&output=embed&q=' + address;
    if (map.src !== url) map.src = url;
    map.title = 'Localização de ' + item.name;
    mapLink.href = 'https://www.google.com/maps/search/?api=1&query=' + address;
  }

  function render() {
    const terms = normalize(search.value.trim()).split(/\s+/);
    const matches = partners.filter(item => {
      if (segment.value && segment.value !== item.segment) return false;
      const text = normalize([item.name, item.segment, item.address, item.city, item.services, item.products, item.discount].join(' '));
      return terms.every(term => text.includes(term));
    });
    list.replaceChildren();
    list.scrollTop = 0;
    locationPanel.hidden = !matches.length;
    count.textContent = matches.length === 1 ? '1 parceiro' : matches.length + ' parceiros';
    if (!matches.length) {
      const message = document.createElement('p');
      message.textContent = 'Nenhum parceiro encontrado. Tente outro termo ou segmento.';
      list.append(message);
      return;
    }
    for (const item of matches) {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-pressed', 'false');
      const details = [item.segment, item.services, item.products, item.discount].filter(Boolean);
      for (const [tag, text] of [['small', details.join(' · ')], ['strong', item.name], ['span', item.address + ' — ' + item.city]]) {
        const line = document.createElement(tag);
        line.textContent = text;
        button.append(line);
      }
      button.addEventListener('click', () => selectPartner(item, button));
      list.append(button);
    }
    selectPartner(matches[0], list.firstElementChild);
  }

  search.addEventListener('input', render);
  segment.addEventListener('change', render);
  render();
})();
