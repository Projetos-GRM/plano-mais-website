const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const modal = one('#movie');
const player = modal.querySelector('video');

function updateMedia(element, file) {
  const previous = element.src;
  element.src = URL.createObjectURL(file);
  if (previous.startsWith('blob:')) URL.revokeObjectURL(previous);
}

async function loadEditorial() {
  const content = await campanha.read().catch(() => campanha.defaults);
  all('[data-copy]').forEach(item => { item.textContent = content[item.dataset.copy]; });
  if (content.video instanceof Blob) {
    updateMedia(player, content.video);
    player.removeAttribute('poster');
  }
  if (content.image instanceof Blob) {
    updateMedia(one('#hero-photo'), content.image);
    one('#hero-photo').alt = content.imageAlt || '';
  }
}
loadEditorial();
addEventListener('pageshow', event => { if (event.persisted) loadEditorial(); });
all('[data-watch]').forEach(button => button.addEventListener('click', () => {
  modal.showModal();
  player.play().catch(() => {});
}));
modal.querySelector('.close').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
modal.addEventListener('close', () => player.pause());

const menu = one('#menu');
const toggle = one('.hamburger');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!event.target.closest('.top') || event.target.closest('.top a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
const links = all('#menu a');
function highlightSection() {
  const line = one('.top').getBoundingClientRect().bottom + window.innerHeight * .22;
  let current = links[0];
  for (const link of links) {
    if (one(link.hash).getBoundingClientRect().top <= line) current = link;
  }
  for (const link of links) {
    if (link === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
let scrollFrame;
function updateNav() {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => { highlightSection(); scrollFrame = null; });
}
addEventListener('scroll', updateNav, { passive: true });
addEventListener('resize', updateNav);
highlightSection();

const demoCpf = '52998224725';
const digits = value => value.replace(/\D/g, '');
function cpfMask(value) {
  return digits(value).slice(0, 11).replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/(\.\d{3})(\d)/, '$1.$2').replace(/(\.\d{3})(\d)/, '$1-$2');
}
function validCpf(value) {
  if (!/^\d{11}$/.test(value) || /^(\d)\1{10}$/.test(value)) return false;
  for (let i = 9; i < 11; i++) {
    let sum = 0;
    for (let j = 0; j < i; j++) sum += Number(value[j]) * (i + 1 - j);
    if ((sum * 10 % 11) % 10 !== Number(value[i])) return false;
  }
  return true;
}
function phoneMask(value) {
  const n = digits(value).slice(0, 11);
  if (n.length < 3) return n;
  const split = n.length === 11 ? 7 : 6;
  const end = n.slice(split);
  return '(' + n.slice(0, 2) + ') ' + n.slice(2, split) + (end ? '-' + end : '');
}
all('[data-cpf]').forEach(input => input.addEventListener('input', () => { input.value = cpfMask(input.value); }));
one('#telefone').addEventListener('input', event => { event.target.value = phoneMask(event.target.value); });
all('.pane input').forEach(input => input.addEventListener('input', () => input.setCustomValidity('')));
function check(input, test, message) {
  input.setCustomValidity(test ? '' : message);
  return input.reportValidity();
}
// A lista existe somente nesta visita e guarda apenas os dados exibidos na prévia.
const examples = new Map([[demoCpf, [
  { name: 'Ana', last: '34', date: '2026-10-15', status: 'Em contato' },
  { name: 'Marcos', last: '78', date: '2026-10-12', status: 'Proposta enviada' },
  { name: 'Juliana', last: '01', date: '2026-10-05', status: 'Venda realizada' }
]]]);
let lastReferrer = '';
let lookup = '';
const panes = all('.pane');
function show(which, focus = true) {
  for (const pane of panes) pane.hidden = pane.id !== which;
  const tab = ['indicar', 'confirmacao'].includes(which) ? 'indicar' : 'consulta';
  all('.form-switch button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.open === tab)));
  if (focus) one('#' + which + ' h3').focus({ preventScroll: true });
}
all('[data-open]').forEach(button => button.addEventListener('click', () => {
  lookup = '';
  one('#leads').replaceChildren();
  one('#code-form').reset();
  one('#code').setCustomValidity('');
  if (button.dataset.open === 'consulta') {
    one('#lookup-cpf').value = cpfMask(lastReferrer);
    one('#lookup-cpf').setCustomValidity('');
  }
  show(button.dataset.open, !button.closest('.top,.actions'));
}));
one('#fill-example').addEventListener('click', () => {
  one('#cpf').value = cpfMask(demoCpf);
  one('#nome').value = 'Beatriz Exemplo';
  one('#telefone').value = phoneMask('22900000042');
  all('#ref-form input').forEach(input => input.setCustomValidity(''));
});
one('#lookup-example').addEventListener('click', () => {
  one('#lookup-cpf').value = cpfMask(demoCpf);
  one('#lookup-cpf').setCustomValidity('');
});
one('#ref-form').addEventListener('submit', event => {
  event.preventDefault();
  const cpf = digits(one('#cpf').value);
  const names = one('#nome').value.trim().split(/\s+/);
  const phone = digits(one('#telefone').value);
  if (!check(one('#cpf'), validCpf(cpf), 'Confira os 11 dígitos do CPF.')) return;
  if (!check(one('#nome'), names.length >= 2 && names.every(word => /^\p{L}[\p{L}\p{M}’'-]*$/u.test(word)), 'Informe nome e sobrenome.')) return;
  if (!check(one('#telefone'), /^[1-9]\d(?:[2-5]\d{7}|9\d{8})$/.test(phone), 'Informe um telefone com DDD.')) return;
  const now = new Date();
  const date = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
  const rows = examples.get(cpf) || [];
  rows.unshift({ name: names[0], last: phone.slice(-2), date, status: 'Indicação recebida' });
  examples.set(cpf, rows);
  lastReferrer = cpf;
  event.target.reset();
  show('confirmacao');
});
one('#lookup-form').addEventListener('submit', event => {
  event.preventDefault();
  const input = one('#lookup-cpf');
  const cpf = digits(input.value);
  if (!check(input, validCpf(cpf), 'Confira os 11 dígitos do CPF.')) return;
  lookup = cpf;
  show('codigo');
  one('#code').focus({ preventScroll: true });
});
function renderRows(rows) {
  const list = one('#leads');
  list.replaceChildren();
  for (const row of rows) {
    const li = document.createElement('li');
    const person = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = row.name;
    const masked = document.createElement('small');
    masked.textContent = '•••••-••' + row.last;
    masked.setAttribute('aria-label', 'Telefone com final ' + row.last);
    person.append(name, masked);
    const status = document.createElement('span');
    status.classList.add('status');
    if (row.status === 'Proposta enviada') status.classList.add('proposal');
    if (row.status === 'Venda realizada') status.classList.add('sold');
    status.textContent = row.status;
    const date = document.createElement('time');
    date.dateTime = row.date;
    date.textContent = row.date.split('-').reverse().join('/');
    li.append(person, status, date);
    list.append(li);
  }
  one('#empty').hidden = rows.length !== 0;
}
one('#code-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!lookup || !check(one('#code'), one('#code').value === '246810', 'Use o código de exemplo 246810.')) return;
  renderRows(examples.get(lookup) || []);
  one('#code-form').reset();
  show('lista');
});
