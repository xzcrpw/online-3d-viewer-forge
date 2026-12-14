import { view } from '@forge/bridge';
import { FILE_PARAMS, listPageAttachments } from '../confluence.js';

const LABELS = {
  file1: 'Main model file',
  file2: 'Additional model file 1',
  file3: 'Additional model file 2',
  file4: 'Additional model file 3',
  file5: 'Additional model file 4',
};
const DEFAULTS = { canvaswidth: 'auto', canvasheight: '400px', backgroundcolor: 'ffffff', defaultcolor: 'eeeeee' };

function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => { if (k === 'text') e.textContent = v; else e.setAttribute(k, v); });
  children.forEach((c) => e.appendChild(c));
  return e;
}

async function run() {
  const root = document.getElementById('content');
  const context = await view.getContext();
  const ext = context.extension || {};
  // On the first edit of a macro created by the Connect app, its old parameters arrive here.
  const current = { ...DEFAULTS, ...(ext.config || {}) };
  let attachments = [];
  try {
    attachments = await listPageAttachments(ext.content.id);
  } catch (e) {
    console.error(e);
  }

  const form = el('form', { class: 'form' });
  FILE_PARAMS.forEach((p, i) => {
    const select = el('select', { name: p });
    select.appendChild(el('option', { value: '', text: i === 0 ? 'Choose an attachment' : 'None' }));
    const names = attachments.map((a) => a.title);
    if (current[p] && !names.includes(current[p])) names.unshift(current[p]);
    names.forEach((n) => {
      const o = el('option', { value: n, text: n });
      if (n === current[p]) o.selected = true;
      select.appendChild(o);
    });
    const hint = i === 0
      ? 'The main 3D file. Add textures or material files below if the model needs them.'
      : '';
    form.appendChild(el('label', {}, [el('span', { text: LABELS[p] }), select].concat(hint ? [el('span', { class: 'hint', text: hint })] : [])));
  });
  if (attachments.length === 0) {
    form.appendChild(el('p', { class: 'hint', text: 'No attachments found. Upload a 3D file to this page first.' }));
  }
  const field = (name, label) => el('label', {}, [el('span', { text: label }), el('input', { name, value: current[name] || '' })]);
  form.appendChild(el('div', { class: 'row' }, [field('canvaswidth', 'Width'), field('canvasheight', 'Height')]));
  form.appendChild(el('div', { class: 'row' }, [field('backgroundcolor', 'Background color (hex)'), field('defaultcolor', 'Default color (hex)')]));

  const err = el('p', { class: 'hint', style: 'color:#de350b' });
  form.appendChild(err);
  const cancel = el('button', { type: 'button', text: 'Cancel' });
  const save = el('button', { type: 'submit', class: 'primary', text: 'Save' });
  form.appendChild(el('div', { class: 'actions' }, [cancel, save]));
  cancel.addEventListener('click', () => view.close());
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(form);
    if (!data.get('file1')) { err.textContent = 'Choose the main model file.'; return; }
    const config = {};
    for (const [k, v] of data.entries()) { if (v !== '') config[k] = String(v); }
    view.submit({ config });
  });
  root.appendChild(form);
}

window.addEventListener('load', () => { run(); });
