// The Add picker for the grocery list: opens when Add is tapped with nothing typed. Ready-made items by aisle (js/groceries.js)
// plus "My items" (the family's own, each with an icon, kept by the backend). Tap a tile to put it on the list; tap it again
// to take it back off, as long as the picker is still open. Items already on the list show a tick.
import { svg, hasIcon } from './icons.js';
import { api } from './api.js';
import { esc, $ } from './util.js';
import { openSheet, closeSheet } from './modal.js';
import { AISLES, CUSTOM_ICONS } from './groceries.js';

const key = name => name.trim().toLowerCase();

// list: 'grocery'; title: shown in the sheet; items()/custom(): what is on the list and the family's own items right now;
// reload(): fetch both again (resolves when done).
export function openPicker({ list, title, items, custom, reload }) {
  const added = new Map();  // key -> { id, wasDone }: put on the list in this picker, so a second tap can take it back off
  let editing = false;
  const sheet = openSheet({ title, close: () => reload() });

  const onList = name => items().some(i => i.list === list && !i.done && key(i.name) === key(name));
  const tile = (name, icon, mine) => `<button class="pk-t ${onList(name) ? 'on' : ''}" data-name="${esc(name)}"${mine ? ` data-mine="${mine.id}"` : ''}>
      <span class="pk-i">${svg(hasIcon(icon) ? icon : 'tag')}</span><span class="pk-n">${esc(name)}</span>
      <span class="pk-ok">${svg('check')}</span>${mine ? `<span class="pk-x">${svg('close')}</span>` : ''}</button>`;

  const mineHtml = () => `
    <div class="pk-sh"><h4>My items</h4>${custom().length ? `<button class="pk-edit" data-edit>${editing ? 'Done editing' : 'Edit'}</button>` : ''}</div>
    <div class="pk-grid">${custom().map(c => tile(c.name, c.icon, c)).join('')}
      <button class="pk-t pk-new" data-new><span class="pk-i">${svg('plus')}</span><span class="pk-n">New item</span></button></div>`;

  function showPicker() {
    sheet.setTitle(title);
    sheet.body.innerHTML = `
      <nav class="pk-tabs"><button data-jump="mine">My items</button>${AISLES.map(a => `<button data-jump="${a.id}">${esc(a.name)}</button>`).join('')}</nav>
      <section class="pk-sec ${editing ? 'editing' : ''}" data-sec="mine">${mineHtml()}</section>
      ${AISLES.map(a => `<section class="pk-sec" data-sec="${a.id}"><div class="pk-sh"><h4>${esc(a.name)}</h4></div>
        <div class="pk-grid">${a.items.map(i => tile(i.name, i.icon)).join('')}</div></section>`).join('')}`;
    sheet.setFoot(`<span class="pk-hint">Tap to add. Tap again to take it off.</span><span class="spacer"></span><button class="primary" data-close>Done</button>`);
  }

  const redrawMine = () => {
    const sec = $('[data-sec="mine"]', sheet.body);
    if (!sec) return;
    sec.classList.toggle('editing', editing);
    sec.innerHTML = mineHtml();
  };
  const refreshTicks = () => sheet.body.querySelectorAll('.pk-t[data-name]').forEach(t => t.classList.toggle('on', onList(t.dataset.name)));

  async function toggle(t) {
    const name = t.dataset.name, k = key(name), mine = added.get(k);
    if (mine) {  // added a moment ago: take it back off (a checked item goes back to checked)
      added.delete(k); t.classList.remove('on');
      try { mine.wasDone ? await api.checkShopping(mine.id, true) : await api.deleteShopping(mine.id); } catch (err) { console.error(err); }
    } else {
      if (onList(name)) return;  // already on the list from before: leave it
      const wasDone = items().some(i => i.list === list && i.done && key(i.name) === k);
      t.classList.add('on');
      try { const r = await api.addShopping(name, list); added.set(k, { id: r.id, wasDone }); }
      catch (err) { console.error(err); t.classList.remove('on'); }
    }
    await reload();
    refreshTicks();
  }

  // Make (or, with `item`, change) one of your own. Saving also puts a new one on the list.
  function showForm(item) {
    const f = { name: item?.name ?? '', icon: item?.icon && hasIcon(item.icon) ? item.icon : 'tag' };
    sheet.setTitle(item ? 'Change item' : 'New item');
    sheet.body.innerHTML = `
      <div class="f"><label>Item</label><input id="pk-name" value="${esc(f.name)}" maxlength="60" placeholder="Name" autocomplete="off" enterkeyhint="done"></div>
      <div class="f"><label>Icon</label><div class="pk-icons">${CUSTOM_ICONS.map(n =>
        `<button class="pk-ic ${n === f.icon ? 'on' : ''}" data-icon="${n}" aria-label="${n}">${svg(n)}</button>`).join('')}</div></div>
      <div id="pk-err" class="stale"></div>`;
    sheet.setFoot(`<button data-back>Back</button><span class="spacer"></span><button class="primary" data-save>${item ? 'Save' : 'Save and add'}</button>`);
    const input = $('#pk-name', sheet.body);
    if (!item) input.focus();
    input.oninput = () => { f.name = input.value; };
    sheet.body.onclick = e => {
      const b = e.target.closest('[data-icon]');
      if (!b) return;
      f.icon = b.dataset.icon;
      sheet.body.querySelectorAll('.pk-ic').forEach(x => x.classList.toggle('on', x === b));
    };
    sheet.foot.onclick = async e => {
      if (e.target.closest('[data-back]')) return back();
      if (!e.target.closest('[data-save]')) return;
      const name = f.name.trim(), err = m => { $('#pk-err', sheet.body).textContent = m; };
      if (!name) return err('Please enter a name.');
      try {
        if (item && key(item.name) !== key(name)) await api.deleteCustom(item.id);  // renamed: replace it
        await api.addCustom(name, f.icon, list);
        if (!item && !onList(name)) {
          const wasDone = items().some(i => i.list === list && i.done && key(i.name) === key(name));
          const r = await api.addShopping(name, list);
          added.set(key(name), { id: r.id, wasDone });
        }
        await reload();
        back();
      } catch (ex) { err(String(ex.message).slice(0, 120)); }
    };
  }

  function back() {
    sheet.body.onclick = null; sheet.foot.onclick = null;
    document.activeElement?.blur?.();
    showPicker(); wire();
  }

  function wire() {
    sheet.body.onclick = async e => {
      const t = e.target;
      const jump = t.closest('[data-jump]');
      if (jump) {
        const sec = $(`[data-sec="${jump.dataset.jump}"]`, sheet.body), tabs = $('.pk-tabs', sheet.body);
        sheet.body.scrollTop += sec.getBoundingClientRect().top - tabs.getBoundingClientRect().bottom;
        return;
      }
      if (t.closest('[data-edit]')) { editing = !editing; return redrawMine(); }
      if (t.closest('[data-new]')) return showForm();
      const tl = t.closest('.pk-t[data-name]');
      if (!tl) return;
      if (editing && tl.dataset.mine) {
        const mine = custom().find(c => c.id === +tl.dataset.mine);
        if (t.closest('.pk-x')) {
          await api.deleteCustom(+tl.dataset.mine).catch(console.error);
          await reload();
          if (!custom().length) editing = false;
          return redrawMine();
        }
        return mine && showForm(mine);
      }
      toggle(tl);
    };
    sheet.foot.onclick = null;
  }

  showPicker(); wire();
  return { close: closeSheet };
}
