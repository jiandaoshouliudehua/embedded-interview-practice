'use strict';

const practiceDrafts = new Map();
const practiceResults = new Map();
const activeRuns = new Set();
let refreshMountedRunner;

function mountPracticeRunner(container, item) {
  const storageKey = `embedded-c-draft/${item.id}`;
  const localRunner = location.origin === 'http://127.0.0.1:8765';
  const initial = { mode: 'cases', code: item.starter + '\n\n/* 在这里实现上面的接口。 */\n', cases: '', main: '', stdin: '' };
  let draft = practiceDrafts.get(item.id);
  if (!draft) {
    try { draft = { ...initial, ...JSON.parse(localStorage.getItem(storageKey)) }; }
    catch { draft = initial; }
  }
  practiceDrafts.set(item.id, draft);

  container.innerHTML = `<div class="runner-inner">
      ${localRunner ? '' : '<p class="runner-notice">运行代码需要先双击工程根目录的 <code>start-practice.cmd</code>。<a data-local>打开本地运行器中的这道题</a></p>'}
      <div class="runner-bar">
        <label>运行方式 <select data-mode><option value="cases">函数测试</option><option value="main">自己的 main</option></select></label>
        <button class="button" type="button" data-import>一键导入本题用例</button>
        <button class="button" type="button" data-download>下载代码</button>
        <button class="button primary" type="button" data-run>▶ 运行 C 代码</button>
      </div>
      <div class="editor-pane solution-pane"><label for="solution-source"><strong>solution.c</strong></label><textarea id="solution-source" spellcheck="false" autocapitalize="off" data-source></textarea></div>
      <div class="runner-console">
        <div class="pane-tabs" aria-label="测试面板">
          <button type="button" data-console-tab="input" aria-pressed="true" data-input-label>测试用例</button>
          <button type="button" data-console-tab="results" aria-pressed="false">运行结果</button>
        </div>
        <div class="pane-body editor-pane" data-console-body="input">
          <textarea id="solution-input" aria-label="测试用例" spellcheck="false" autocapitalize="off" data-input></textarea>
        </div>
        <div class="pane-body stack" data-console-body="results" data-results aria-live="polite" hidden>
          <p class="muted">运行后这里会显示编译信息、每个用例的状态和输出。</p>
        </div>
      </div>
      <p class="subtle" data-hint></p>
    </div>`;
  const get = name => container.querySelector(`[data-${name}]`);
  const mode = get('mode');
  const source = get('source');
  const input = get('input');
  const sourceEditor = window.attachCEditor(source, item.starter);
  const caseEditor = window.attachCEditor(input, item.starter);
  const result = get('results');
  const run = get('run');
  if (!localRunner) get('local').href = `http://127.0.0.1:8765/#programming/${item.id}`;

  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(draft)); }
    catch { get('hint').textContent = '浏览器存储不可用。可以下载代码保存到本地。'; }
  }

  function showConsole(which) {
    for (const tab of container.querySelectorAll('[data-console-tab]')) {
      const selected = tab.dataset.consoleTab === which;
      tab.setAttribute('aria-pressed', String(selected));
      container.querySelector(`[data-console-body="${tab.dataset.consoleTab}"]`).hidden = !selected;
    }
    if (which === 'input') caseEditor.refresh();
  }

  for (const tab of container.querySelectorAll('[data-console-tab]')) {
    tab.addEventListener('click', () => showConsole(tab.dataset.consoleTab));
  }

  function showDraft() {
    mode.value = draft.mode;
    const usingCases = draft.mode === 'cases';
    source.value = usingCases ? draft.code : draft.main;
    input.value = usingCases ? draft.cases : draft.stdin;
    sourceEditor.refresh(true);
    caseEditor.setCodeMode(usingCases);
    get('input-label').textContent = usingCases ? 'cases.c' : '标准输入 stdin';
    input.setAttribute('aria-label', usingCases ? '测试用例' : '标准输入');
    input.placeholder = usingCases ? '点击“一键导入本题用例”，也可以填写自己的 // CASE 和 assert。' : '粘贴程序需要读取的输入。';
    source.placeholder = '在这里写你的 C 代码。';
    get('hint').textContent = usingCases
      ? '实现题目接口即可。Ctrl+Space 查看补全，Tab 接受建议，Ctrl+Enter 运行。'
      : '在左侧写完整程序和 main，右侧填写输入。输出会显示在下面。';
  }

  function append(tag, text, parent = result) {
    const element = document.createElement(tag);
    element.textContent = text;
    parent.append(element);
    return element;
  }

  function showResults() {
    run.disabled = !localRunner || activeRuns.has(item.id);
    run.textContent = activeRuns.has(item.id) ? '正在编译和运行…' : '▶ 运行 C 代码';
    if (!practiceResults.has(item.id)) return;
    const data = practiceResults.get(item.id);
    result.replaceChildren();
    if (data.error) {
      append('p', data.error);
      return;
    }
    const build = data.build;
    if (build.timeout || build.exitCode !== 0) {
      append('strong', build.timeout ? '编译超时' : `编译或链接失败 · 退出码 ${build.exitCode}`);
      if (build.output) append('pre', build.output);
      return;
    }
    const passed = data.results.filter(row => !row.timeout && row.exitCode === 0).length;
    const subject = data.reference ? '参考实现 · ' : '';
    append('strong', data.mode === 'cases' ? `${subject}${passed} / ${data.results.length} 组用例通过` : '编译成功，运行结果如下');
    if (build.output) {
      const info = append('details', '');
      append('summary', '编译器消息', info);
      append('pre', build.output, info);
    }
    for (const row of data.results) {
      const test = append('details', '');
      const status = row.timeout ? '超时' : row.exitCode === 0 ? '通过' : `失败 · 退出码 ${row.exitCode}`;
      test.open = row.timeout || row.exitCode !== 0 || data.mode === 'main';
      append('summary', `${status} · ${row.label}`, test);
      append('pre', row.output || '没有标准输出。', test);
    }
  }

  mode.addEventListener('change', () => {
    draft.mode = mode.value;
    showDraft();
    showConsole('input');
    persist();
  });
  source.addEventListener('input', () => {
    draft[draft.mode === 'cases' ? 'code' : 'main'] = source.value;
    persist();
  });
  input.addEventListener('input', () => {
    draft[draft.mode === 'cases' ? 'cases' : 'stdin'] = input.value;
    persist();
  });
  get('import').addEventListener('click', () => {
    if (draft.cases && draft.cases !== item.cases && !window.confirm('导入会替换右侧已编辑的用例。继续吗？')) return;
    draft.mode = 'cases';
    draft.cases = item.cases;
    showDraft();
    showConsole('input');
    persist();
    source.focus();
  });
  get('download').addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([source.value], { type: 'text/plain' }));
    link.download = `${item.id}-solution.c`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });

  async function execute(reference = false) {
    if (!localRunner || activeRuns.has(item.id)) return;
    const currentMode = reference ? 'cases' : draft.mode;
    showConsole('results');
    if (!reference && currentMode === 'cases' && !draft.cases.trim()) {
      practiceResults.set(item.id, { error: '请先点击“一键导入本题用例”，或填入自定义用例。' });
      showResults();
      return;
    }
    activeRuns.add(item.id);
    result.replaceChildren();
    run.disabled = true;
    run.textContent = '正在编译和运行…';
    append('p', '正在编译和运行…');
    try {
      const response = await fetch('/api/run', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: currentMode, code: reference ? item.solution : source.value,
          input: reference ? item.cases : input.value }) });
      practiceResults.set(item.id, { ...await response.json(), mode: currentMode, reference });
    } catch {
      practiceResults.set(item.id, { error: '本地运行器未响应。请确认 start-practice.cmd 窗口仍然打开。' });
    } finally {
      activeRuns.delete(item.id);
      refreshMountedRunner?.(item.id);
    }
  }

  run.addEventListener('click', () => { void execute(); });
  container.addEventListener('run-reference', () => { void execute(true); });
  for (const editor of [source, input]) {
    editor.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        void execute();
      }
    });
  }
  refreshMountedRunner = id => {
    if (container.isConnected && id === item.id) showResults();
  };
  showDraft();
  showResults();
}
