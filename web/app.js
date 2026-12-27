'use strict';

const content = window.practiceContent;
const app = document.querySelector('#app');
const notice = document.querySelector('#notice');
const key = 'embedded-interview-practice-v1';
const modes = { programming: '编程题库', interview: '面试问答', plan: '8 周计划', mock: '模拟面试' };
const intervals = [1, 3, 7, 14];
const filters = { programming: {}, interview: {} };
const timers = new Map();
let records = {};
let noticeTimer;

try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) records = saved;
} catch {
  // Storage can be disabled, including in some browser configurations for local files.
}

function message(text) {
  notice.textContent = text;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 3000);
}

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(records));
    return true;
  } catch {
    message('浏览器存储不可用，本次练习记录仅保留到关闭页面。');
    return false;
  }
}

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function inline(text) {
  const tokens = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g;
  let output = '';
  let cursor = 0;
  for (const match of text.matchAll(tokens)) {
    output += escapeHtml(text.slice(cursor, match.index));
    const [, code, bold, label, url] = match;
    if (code) output += `<code>${escapeHtml(code)}</code>`;
    if (bold) output += `<strong>${inline(bold)}</strong>`;
    if (url) output += `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${inline(label)}</a>`;
    cursor = match.index + match[0].length;
  }
  return output + escapeHtml(text.slice(cursor));
}

function markdown(source) {
  const lines = source.trim().split('\n');
  const output = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index++];
    if (!line.trim()) continue;
    if (line.startsWith('```')) {
      const code = [];
      while (index < lines.length && !lines[index].startsWith('```')) code.push(lines[index++]);
      index++;
      output.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
    } else if (line.startsWith('## ')) {
      output.push(`<h2>${inline(line.slice(3))}</h2>`);
      if (line === '## C 接口') output.push('<button class="button" type="button" data-copy="C 接口">复制 C 接口</button>');
    } else if (line.startsWith('<summary>')) {
      const title = line.slice(9, -10);
      const body = [];
      while (index < lines.length && lines[index] !== '</details>') body.push(lines[index++]);
      index++;
      output.push(`<details><summary>${inline(title)}</summary>${markdown(body.join('\n'))}</details>`);
    } else if (line.startsWith('| ')) {
      const rows = [line];
      while (index < lines.length && lines[index].startsWith('| ')) rows.push(lines[index++]);
      const row = (value, element) => '<tr>' + value.slice(2, -2).split(' | ')
        .map(cell => `<${element}>${inline(cell)}</${element}>`).join('') + '</tr>';
      output.push(`<div class="table-wrap"><table><thead>${row(rows[0], 'th')}</thead><tbody>${rows.slice(2).map(value => row(value, 'td')).join('')}</tbody></table></div>`);
    } else if (/^\d+\. /.test(line)) {
      const items = [line];
      while (index < lines.length && /^\d+\. /.test(lines[index])) items.push(lines[index++]);
      output.push('<ol>' + items.map(item => `<li>${inline(item.replace(/^\d+\. /, ''))}</li>`).join('') + '</ol>');
    } else if (line !== '<details>') {
      output.push(`<p>${inline(line)}</p>`);
    }
  }
  return output.join('');
}

function route() {
  const [mode, id] = location.hash.slice(1).split('/');
  return [Object.hasOwn(modes, mode) ? mode : 'programming', id];
}

function getRecord(mode, id) {
  return records[`${mode}/${id}`] || {};
}

function updateRecord(mode, id, record) {
  records[`${mode}/${id}`] = record;
  return save();
}

function completion(mode) {
  const all = content[mode];
  return [all.filter(item => getRecord(mode, item.id).completed).length, all.length];
}

function hero(title, description, extra = '', right = '') {
  return `<section class="hero"><div><h1>${title}</h1><p>${description}</p>${extra}</div>${right}</section>`;
}

function select(label, field, values, current) {
  return `<label class="control">${label}<select name="${field}">${values.map(([value, caption]) =>
    `<option value="${escapeHtml(value)}" ${value === current ? 'selected' : ''}>${escapeHtml(caption)}</option>`).join('')}</select></label>`;
}

function searchable(value) {
  return value.toLowerCase().replaceAll('`', '').replace(/\s+/g, '');
}

function options(mode) {
  const all = content[mode];
  const topics = [...new Set(all.map(item => item.topic))];
  const settings = filters[mode];
  const level = mode === 'programming'
    ? select('难度', 'level', [['', '全部难度'], ...['简单', '中等', '困难'].map(value => [value, value])], settings.level)
    : select('复习范围', 'level', [['', '全部题目'], ['priority', '首轮重点']], settings.level);
  return `<form class="toolbar" id="filters" role="search">
    <label class="control">搜索题目<input type="search" name="query" value="${escapeHtml(settings.query || '')}" placeholder="题号、题名、标签" autocomplete="off"></label>
    ${select('专题', 'topic', [['', '全部专题'], ...topics.map(value => [value, value])], settings.topic)}
    ${level}
    ${select('状态', 'state', [['', '全部状态'], ['pending', '待练习'], ['done', '已完成'], ['review', '到期复习']], settings.state)}
  </form>`;
}

function dueDate(completed, days) {
  const date = new Date(completed);
  date.setDate(date.getDate() + days);
  date.setHours(0, 0, 0, 0);
  return date;
}

function due(record, days) {
  return record.completed && !record.reviews?.[days] && dueDate(record.completed, days).getTime() <= Date.now();
}

function entries(mode) {
  const settings = filters[mode];
  const all = content[mode];
  const terms = (settings.query || '').trim().split(/\s+/).map(searchable).filter(Boolean);
  const found = all.filter(item => {
    const record = getRecord(mode, item.id);
    const haystack = searchable(`${item.id} ${item.title} ${item.tags || ''} ${item.topic}`);
    return terms.every(term => haystack.includes(term))
      && (!settings.topic || item.topic === settings.topic)
      && (!settings.level || (mode === 'programming' ? item.level === settings.level : item.priority))
      && (settings.state !== 'done' || record.completed)
      && (settings.state !== 'pending' || !record.completed)
      && (settings.state !== 'review' || intervals.some(days => due(record, days)));
  });
  const header = `<div class="list-caption" role="status">${found.length} / ${all.length} 道题</div>`;
  if (!found.length) return `${header}<p class="empty">没有符合条件的题目。 <button type="button" class="button" data-clear>清除筛选</button></p>`;
  const rows = found.map(item => {
    const record = getRecord(mode, item.id);
    const hasReview = intervals.some(days => due(record, days));
    const label = mode === 'programming'
      ? `<span class="tag ${item.level === '困难' ? 'hard' : item.level === '中等' ? 'medium' : ''}">${item.level}</span>`
      : item.priority ? '<span class="tag">首轮重点</span>' : '';
    return `<tr><td class="num">${item.id}</td><td><a href="#${mode}/${item.id}">${inline(item.title)}</a><span class="subtle">${escapeHtml(item.tags || item.topic)}</span></td>
      <td>${label}</td><td><span class="state ${record.completed && !hasReview ? '' : 'pending'}">${hasReview ? '到期复习' : record.completed ? '已完成' : '待练习'}</span></td></tr>`;
  }).join('');
  return `${header}<div class="table-wrap"><table class="questions"><thead><tr><th scope="col">题号</th><th scope="col">题目</th><th scope="col">${mode === 'programming' ? '难度' : '复习范围'}</th><th scope="col">状态</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function listPage(mode) {
  const [done, total] = completion(mode);
  const next = content[mode].find(item => !getRecord(mode, item.id).completed);
  const reviewCount = content[mode].filter(item => intervals.some(days => due(getRecord(mode, item.id), days))).length;
  const subtitle = mode === 'programming' ? '从 C 手写基础练到 UART、状态机和 RTOS。' : '先认识题目里的概念，再口述或查看参考答案。';
  const offlineLauncher = mode === 'programming' && location.protocol === 'file:'
    ? ' <a class="button" href="http://127.0.0.1:8765/">本地编译练习</a>' : '';
  const nextLink = next ? `<a class="button" href="#${mode}/${next.id}">${done ? '继续练习' : '开始练习'} · ${next.id}</a>` : '';
  return hero(modes[mode], subtitle, nextLink + offlineLauncher,
    `<div class="metric"><span>完成进度</span><strong>${done} / ${total}</strong><progress value="${done}" max="${total}" aria-label="完成进度"></progress><span class="review-count">${reviewCount} 道题到期复习</span></div>`) +
    `<section class="panel" aria-label="题目列表">${options(mode)}<div id="entries">${entries(mode)}</div></section>`;
}

function progressPanel(record) {
  const review = record.completed ? `<ul class="review">${intervals.map(days => {
    const date = dueDate(record.completed, days).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
    return `<li><label><input type="checkbox" data-review="${days}" ${record.reviews?.[days] ? 'checked' : ''}> D+${days}</label><span class="subtle">${date}${due(record, days) ? ' · 已到期' : ''}</span></li>`;
  }).join('')}</ul>` : '<p class="subtle">标记完成后安排 D+1、D+3、D+7 和 D+14 复习。</p>';
  return `<aside class="stack"><section class="card"><h2>复习安排</h2>${review}</section>
    <section class="card stack"><label for="practice-note"><strong>练习笔记</strong></label><textarea id="practice-note" placeholder="记录写错的边界或下一次要练的变式。">${escapeHtml(record.note || '')}</textarea><button type="button" class="button" data-save-note>保存笔记</button></section></aside>`;
}

function detailPage(mode, item) {
  const record = getRecord(mode, item.id);
  const all = content[mode];
  const current = all.indexOf(item);
  const previous = all[current - 1];
  const next = all[current + 1];
  const caption = window.practiceFigureCaption(mode, item.id);
  const figure = `<figure class="interactive-figure"><figcaption>${caption}</figcaption><div class="figure-host" data-practice-figure></div></figure>`;
  let body;
  if (mode === 'programming') {
    body = markdown(item.body.replace(/^## 题目描述\s*/, ''));
  } else {
    const followTitle = item.followLabel.replace(/^追问 · /, '');
    const lesson = item.lesson.replace(/\n?```text\n[\s\S]*?\n```\s*$/, '');
    body = `<section class="question-intro" aria-label="先认识题目里的概念">
      <h3>先认识题目里的概念</h3>${markdown(item.intro)}
    </section><details><summary>展开参考答案</summary>${markdown(item.answer)}</details>
      <details class="interview-lesson"><summary>原理讲解与图示</summary><div class="prose">${markdown(lesson)}${figure}</div></details>
      <details><summary>查看追问</summary><p>${inline(followTitle)}</p><details><summary>展开追问答案</summary>${markdown(item.follow)}</details></details>`;
  }
  const workspace = mode === 'programming'
    ? `<div class="coding-workspace">
        <section class="coding-description panel" aria-label="题目与复习">
          <div class="pane-tabs" aria-label="题目面板">
            <button type="button" data-problem-pane="description" aria-pressed="true">题目描述</button>
            <button type="button" data-problem-pane="figure" aria-pressed="false">交互图</button>
            <button type="button" data-problem-pane="solution" aria-pressed="false">题解</button>
            <button type="button" data-problem-pane="notes" aria-pressed="false">复习与笔记</button>
          </div>
          <article class="prose pane-body" data-problem-body="description">${body}</article>
          <div class="pane-body" data-problem-body="figure" hidden>${figure}</div>
          <article class="prose pane-body" data-problem-body="solution" hidden>
            ${markdown(item.explanation)}
            <details><summary>展开参考实现</summary>
              <div class="reference-code prose">
                <button class="button" type="button" data-run-reference>用本题用例运行参考实现</button>
                <button class="button" type="button" data-copy="参考实现">复制参考实现</button>
                <pre><code>${escapeHtml(item.solution)}</code></pre>
              </div>
            </details>
          </article>
          <div class="pane-body" data-problem-body="notes" hidden>${progressPanel(record)}</div>
        </section>
        <section id="practice-runner" class="coding-editor panel" aria-label="代码编辑区"></section>
      </div>`
    : `<div class="detail-grid"><article class="card prose">${body}</article>${progressPanel(record)}</div>`;
  return `<header class="detail-header"><div class="breadcrumbs"><a href="#${mode}">← ${modes[mode]}</a><span class="subtle">${escapeHtml(item.topic)}</span></div>
    <h1><span class="num">${item.id}.</span> ${inline(item.title)}</h1>
    <div class="actions"><button type="button" class="button ${record.completed ? '' : 'primary'}" data-complete aria-pressed="${Boolean(record.completed)}">${record.completed ? '✓ 已完成 · 撤销' : '标记完成'}</button>
      ${mode === 'programming' ? '<a class="button mobile-editor-link" href="#practice-runner" data-editor-link>去写代码</a>' : ''}
      ${previous ? `<a class="button" href="#${mode}/${previous.id}">上一题</a>` : ''}${next ? `<a class="button" href="#${mode}/${next.id}">下一题</a>` : ''}</div></header>
    ${workspace}`;
}

function mountVisibleFigure(mode, id) {
  const host = app.querySelector('[data-practice-figure]');
  if (!host || !host.checkVisibility() || host.dataset.mounted) return;
  host.dataset.mounted = 'true';
  window.mountPracticeFigure(host, mode, id, content.figures[mode]?.[id]);
}

function planPage() {
  return hero('8 周练习计划', '每周 6–7 小时，从限时手写开始，最后一周做面试彩排。') +
    `<div class="plan-grid">${content.weeks.map(([week, items, review, goal], index) => {
      const [num, topic] = week.split(' · ');
      const questionIds = [];
      const exercises = items.split('、').map(exercise => {
        const match = exercise.match(/^(\d\d) (.*)$/);
        if (!match) return inline(exercise);
        questionIds.push(match[1]);
        return `<a href="#programming/${match[1]}">${escapeHtml(exercise)}</a>`;
      }).join('、');
      const completed = questionIds.filter(id => getRecord('programming', id).completed).length;
      const count = questionIds.length ? ` · ${completed}/${questionIds.length} 题完成` : '';
      return `<article class="card"><div class="week-label">第 ${num} 周${count}</div><h2>${escapeHtml(topic)}</h2>
        <p>${exercises}</p><p><strong>限时练习</strong> ${inline(review)}</p><p class="muted"><strong>验收</strong> ${inline(goal)}</p>
        ${index >= 6 ? '<a class="button" href="#mock">打开模拟面试</a>' : ''}</article>`;
    }).join('')}</div><section class="card prose guide">${markdown(content.guide)}</section>`;
}

function getTimer(id, minutes) {
  if (!timers.has(id)) timers.set(id, { duration: minutes * 60, remaining: minutes * 60, deadline: null });
  return timers.get(id);
}

function timerText(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function tick() {
  for (const [id, timer] of timers) {
    if (timer.deadline !== null) {
      timer.remaining = Math.max(0, Math.ceil((timer.deadline - Date.now()) / 1000));
      if (timer.remaining === 0) {
        timer.deadline = null;
        message(`模拟 ${id} 计时结束。`);
      }
    }
    const clock = document.querySelector(`[data-clock="${id}"]`);
    if (clock) clock.textContent = timerText(timer.remaining);
    const button = document.querySelector(`[data-start="${id}"]`);
    if (button) button.textContent = timer.deadline !== null ? '暂停' : timer.remaining === timer.duration ? '开始计时' : timer.remaining === 0 ? '重新计时' : '继续计时';
  }
}

function mockPage() {
  const minutes = text => Number.parseInt(text, 10);
  return hero('模拟面试', inline(content.mockIntro)) + `<div class="mock-grid">${content.mocks.map(([id, time, task, criteria]) => {
    const timer = getTimer(id, minutes(time));
    return `<article class="card"><span class="tag">${escapeHtml(time)}</span><h2>模拟 ${id}</h2><p>${inline(task)}</p>
      <details><summary>查看必验项</summary><p>${inline(criteria)}</p></details>
      <p class="clock" data-clock="${id}" role="timer" aria-label="模拟 ${id} 剩余时间">${timerText(timer.remaining)}</p>
      <div class="actions"><button class="button primary" type="button" data-start="${id}">开始计时</button><button class="button" type="button" data-reset="${id}">重置</button></div></article>`;
  }).join('')}</div>`;
}

function render(focus = false) {
  const [mode, id] = route();
  const item = content[mode]?.find(entry => entry.id === id);
  app.classList.toggle('coding-page', mode === 'programming' && Boolean(item));
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === `#${mode}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (item) app.innerHTML = detailPage(mode, item);
  else if (mode === 'plan') app.innerHTML = planPage();
  else if (mode === 'mock') app.innerHTML = mockPage();
  else app.innerHTML = listPage(mode);
  if (mode === 'programming' && item) window.mountPracticeRunner(document.querySelector('#practice-runner'), item);
  if (mode === 'interview' && item) {
    const lesson = app.querySelector('.interview-lesson');
    lesson.addEventListener('toggle', () => { if (lesson.open) mountVisibleFigure(mode, id); });
  }
  document.title = `${item ? item.title.replaceAll('`', '') : modes[mode]} · 嵌入式面试训练`;
  if (focus) {
    window.scrollTo(0, 0);
    app.focus({ preventScroll: true });
  }
  tick();
}

function filterChange(event) {
  const form = event.target.closest('#filters');
  if (!form) return;
  const [mode] = route();
  filters[mode] = Object.fromEntries(new FormData(form));
  document.querySelector('#entries').innerHTML = entries(mode);
}

async function copyInterface(button) {
  const code = button.nextElementSibling?.textContent;
  if (!code) return;
  try {
    await navigator.clipboard.writeText(code);
    message(`已复制${button.dataset.copy}。`);
  } catch {
    const range = document.createRange();
    range.selectNodeContents(button.nextElementSibling);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    message(`已选中${button.dataset.copy}，请按 Ctrl+C 或 ⌘C 复制。`);
  }
}

app.addEventListener('input', filterChange);
app.addEventListener('submit', event => event.preventDefault());
app.addEventListener('change', event => {
  const input = event.target;
  if (input.dataset.review) {
    const [mode, id] = route();
    const record = getRecord(mode, id);
    const reviews = { ...record.reviews, [input.dataset.review]: input.checked };
    updateRecord(mode, id, { ...record, reviews });
    const days = Number(input.dataset.review);
    const date = dueDate(record.completed, days).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
    input.closest('li').querySelector('.subtle').textContent = date + (due({ ...record, reviews }, days) ? ' · 已到期' : '');
  }
});

app.addEventListener('click', event => {
  if (event.target.closest('[data-editor-link]')) {
    event.preventDefault();
    document.querySelector('#practice-runner').scrollIntoView({ block: 'start' });
    document.querySelector('[data-source]').focus({ preventScroll: true });
    return;
  }
  const button = event.target.closest('button');
  if (!button) return;
  const [mode, id] = route();
  const record = getRecord(mode, id);
  if (button.hasAttribute('data-clear')) {
    filters[mode] = {};
    render();
    document.querySelector('[name="query"]').focus();
  } else if (button.hasAttribute('data-complete')) {
    const note = document.querySelector('#practice-note').value;
    const completed = record.completed ? null : Date.now();
    const saved = updateRecord(mode, id, { ...record, note, completed, reviews: {} });
    render();
    document.querySelector('[data-complete]').focus({ preventScroll: true });
    if (saved) message(completed ? '已完成，复习日期已安排。' : '已撤销完成状态。');
  } else if (button.hasAttribute('data-save-note')) {
    const note = document.querySelector('#practice-note').value;
    if (updateRecord(mode, id, { ...record, note })) message('练习笔记已保存。');
  } else if (button.hasAttribute('data-copy')) {
    void copyInterface(button);
  } else if (button.hasAttribute('data-run-reference')) {
    if (location.origin !== 'http://127.0.0.1:8765') {
      message('请先打开 start-practice.cmd 启动本地运行器。');
    } else {
      const runner = document.querySelector('#practice-runner');
      runner.dispatchEvent(new Event('run-reference'));
      if (window.matchMedia('(max-width: 850px)').matches) runner.scrollIntoView({ block: 'start' });
    }
  } else if (button.dataset.problemPane) {
    for (const tab of app.querySelectorAll('[data-problem-pane]')) {
      const selected = tab === button;
      tab.setAttribute('aria-pressed', String(selected));
      app.querySelector(`[data-problem-body="${tab.dataset.problemPane}"]`).hidden = !selected;
    }
    button.closest('.coding-description').scrollTop = 0;
    if (button.dataset.problemPane === 'figure') mountVisibleFigure(mode, id);
  } else if (button.dataset.start) {
    const timer = timers.get(button.dataset.start);
    if (timer.deadline !== null) {
      timer.remaining = Math.max(0, Math.ceil((timer.deadline - Date.now()) / 1000));
      timer.deadline = null;
    } else {
      if (!timer.remaining) timer.remaining = timer.duration;
      timer.deadline = Date.now() + timer.remaining * 1000;
    }
    tick();
  } else if (button.dataset.reset) {
    const timer = timers.get(button.dataset.reset);
    timer.remaining = timer.duration;
    timer.deadline = null;
    tick();
  }
});

window.addEventListener('hashchange', () => render(true));
setInterval(tick, 250);
render();
