'use strict';

const cKeywords = new Set('auto break case const continue default do else enum extern for goto if inline register restrict return sizeof static struct switch typedef union volatile while _Alignas _Alignof _Atomic _Generic _Static_assert _Thread_local'.split(' '));
const cTypes = new Set('bool char double float int long short signed unsigned void size_t ptrdiff_t int8_t int16_t int32_t int64_t uint8_t uint16_t uint32_t uint64_t'.split(' '));
const cConstants = new Set(['NULL', 'true', 'false', 'SIZE_MAX', 'UINT32_MAX', 'INT32_MIN', 'INT32_MAX']);
const cLibrary = ['assert', 'printf', 'snprintf', 'scanf', 'puts', 'putchar', 'memcmp', 'memcpy', 'memmove', 'memset', 'strlen', 'strcmp', 'malloc', 'calloc', 'free'];
const cSnippets = [
  { label: 'if', text: 'if (|) {\n    \n}', detail: '条件分支' },
  { label: 'for', text: 'for (size_t i = 0; i < |; ++i) {\n    \n}', detail: '循环' },
  { label: 'while', text: 'while (|) {\n    \n}', detail: '循环' },
  { label: 'main', text: 'int main(void) {\n    |\n    return 0;\n}', detail: '程序入口' },
  { label: '#include', text: '#include <|>', detail: '包含头文件' },
];
const cTokens = /\/\*[\s\S]*?(?:\*\/|$)|\/\/[^\n]*|"(?:\\[^\n]|[^"\\\n])*"?|'(?:\\[^\n]|[^'\\\n])*'?|\b(?:0[xX][0-9A-Fa-f]+|\d+(?:\.\d*)?)(?:[uUlLfF]+)?\b|[A-Za-z_]\w*|#[ \t]*[A-Za-z_]\w*/g;
let cEditorCount = 0;

function attachCEditor(textarea, starter) {
  const shell = document.createElement('div');
  shell.className = 'c-editor';
  textarea.before(shell);
  shell.innerHTML = '<div class="code-gutter" aria-hidden="true"></div><div class="code-surface"><pre aria-hidden="true" class="code-layer"></pre></div><div class="code-suggestions" role="listbox" hidden></div>';
  const surface = shell.querySelector('.code-surface');
  const layer = shell.querySelector('.code-layer');
  const gutter = shell.querySelector('.code-gutter');
  const listbox = shell.querySelector('.code-suggestions');
  surface.append(textarea);
  textarea.wrap = 'off';
  const id = `c-suggestions-${++cEditorCount}`;
  listbox.id = id;
  textarea.setAttribute('aria-controls', id);
  textarea.setAttribute('aria-autocomplete', 'list');
  const symbols = [...new Set(starter.match(/[A-Za-z_]\w*/g) || [])];
  let codeMode = true;
  let matches = [];
  let active = 0;
  let composing = false;

  function prefix() {
    return textarea.value.slice(0, textarea.selectionStart).match(/#?[A-Za-z_]\w*$|#$/)?.[0] || '';
  }

  function tokenParts(text) {
    return [...text.matchAll(cTokens)];
  }

  function inLiteral() {
    const before = textarea.value.slice(0, textarea.selectionStart);
    const last = tokenParts(before).at(-1);
    if (!last || last.index + last[0].length !== before.length) return false;
    const word = last[0];
    return word.startsWith('//') || (word.startsWith('/*') && !word.endsWith('*/')) ||
      ((word[0] === '"' || word[0] === "'") && (word.length === 1 || !word.endsWith(word[0]) || /(?:^|[^\\])(?:\\\\)*\\["']$/.test(word)));
  }

  function color(token, following) {
    if (token.startsWith('//') || token.startsWith('/*')) return 'comment';
    if (token[0] === '"' || token[0] === "'") return 'string';
    if (cTypes.has(token)) return 'type';
    if (cKeywords.has(token) || token.startsWith('#')) return 'keyword';
    if (/^\d/.test(token) || cConstants.has(token)) return 'constant';
    if (/^\s*\(/.test(following)) return 'function';
    return '';
  }

  function highlight() {
    const text = textarea.value;
    const fragment = document.createDocumentFragment();
    let start = 0;
    for (const match of tokenParts(text)) {
      const token = match[0];
      fragment.append(text.slice(start, match.index));
      start = match.index + token.length;
      const kind = color(token, text.slice(start, start + 64));
      if (kind) {
        const span = document.createElement('span');
        span.className = `syntax-${kind}`;
        span.textContent = token;
        fragment.append(span);
      } else fragment.append(token);
    }
    fragment.append(text.slice(start) + '\n');
    layer.replaceChildren(fragment);
    gutter.textContent = text.split('\n').map((_, index) => index + 1).join('\n');
    syncScroll();
  }

  function syncScroll() {
    layer.scrollTop = textarea.scrollTop;
    layer.scrollLeft = textarea.scrollLeft;
    gutter.scrollTop = textarea.scrollTop;
  }

  function hideSuggestions() {
    listbox.hidden = true;
    textarea.removeAttribute('aria-activedescendant');
    matches = [];
  }

  function pick(index) {
    if (!matches.length) return;
    active = (index + matches.length) % matches.length;
    for (const [position, option] of [...listbox.children].entries()) {
      option.setAttribute('aria-selected', String(position === active));
    }
    const selected = listbox.children[active];
    textarea.setAttribute('aria-activedescendant', selected.id);
    if (selected.offsetTop < listbox.scrollTop) listbox.scrollTop = selected.offsetTop;
    const bottom = selected.offsetTop + selected.offsetHeight;
    if (bottom > listbox.scrollTop + listbox.clientHeight) listbox.scrollTop = bottom - listbox.clientHeight;
  }

  function showSuggestions(manual = false) {
    const word = prefix();
    if (!codeMode || composing || (!manual && word.length < 2) || inLiteral() || textarea.selectionStart !== textarea.selectionEnd) {
      hideSuggestions();
      return;
    }
    const identifiers = textarea.value.match(/[A-Za-z_]\w*/g) || [];
    const words = new Set([...cTypes, ...cKeywords, ...cConstants, ...cLibrary, ...symbols, ...identifiers]);
    matches = [...cSnippets, ...[...words].filter(value => value !== word).map(value => ({ label: value, text: value, detail: cLibrary.includes(value) ? 'C 标准库' : '标识符' }))]
      .filter(candidate => candidate.label.startsWith(word)).slice(0, 8);
    if (!matches.length) {
      hideSuggestions();
      return;
    }
    listbox.replaceChildren(...matches.map((candidate, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.tabIndex = -1;
      button.id = `${id}-${index}`;
      button.setAttribute('role', 'option');
      const name = document.createElement('span');
      const meta = document.createElement('small');
      name.textContent = candidate.label;
      meta.textContent = candidate.detail;
      button.append(name, meta);
      button.addEventListener('pointerdown', event => event.preventDefault());
      button.addEventListener('click', () => accept(index));
      return button;
    }));
    const before = textarea.value.slice(0, textarea.selectionStart);
    const lines = before.split('\n');
    const row = lines.length - 1;
    const column = lines[row].slice(0, lines[row].length - word.length).replaceAll('\t', '    ').length;
    const width = Math.min(350, shell.clientWidth - 48);
    const offset = 44 + 12 + column * 9.63 - textarea.scrollLeft;
    const height = Math.min(200, matches.length * 34);
    const y = Math.min(textarea.clientHeight, Math.max(24, 10 + (row + 1) * 24 - textarea.scrollTop));
    const bottom = shell.getBoundingClientRect().top + y + height;
    listbox.style.left = `${Math.max(44, Math.min(offset, shell.clientWidth - width - 3))}px`;
    listbox.style.top = `${bottom > innerHeight && y > height ? y - height - 24 : y}px`;
    listbox.hidden = false;
    pick(0);
  }

  function replace(start, end, text, caret = text.length) {
    textarea.setSelectionRange(start, end);
    const edited = text ? document.execCommand('insertText', false, text) : document.execCommand('delete');
    if (!edited) {
      textarea.setRangeText(text, start, end, 'end');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }
    textarea.setSelectionRange(start + caret, start + caret);
    hideSuggestions();
  }

  function accept(index) {
    const candidate = matches[index];
    if (!candidate) return;
    const position = textarea.selectionStart;
    const word = prefix();
    const line = textarea.value.slice(0, position).split('\n').at(-1);
    const indent = line.match(/^\s*/)[0];
    let text = candidate.text.replaceAll('\n', '\n' + indent);
    const marker = text.indexOf('|');
    if (marker !== -1) text = text.slice(0, marker) + text.slice(marker + 1);
    replace(position - word.length, textarea.selectionEnd, text, marker === -1 ? text.length : marker);
    textarea.focus();
  }

  textarea.addEventListener('scroll', () => { syncScroll(); hideSuggestions(); });
  textarea.addEventListener('input', () => {
    if (!codeMode) return;
    highlight();
    showSuggestions();
  });
  textarea.addEventListener('blur', hideSuggestions);
  textarea.addEventListener('click', hideSuggestions);
  textarea.addEventListener('compositionstart', () => { composing = true; hideSuggestions(); });
  textarea.addEventListener('compositionend', () => { composing = false; });
  textarea.addEventListener('keydown', event => {
    if (!codeMode || composing || event.isComposing) return;
    const pressed = event.key;
    if ((event.ctrlKey || event.metaKey) && event.code === 'Space') {
      event.preventDefault();
      showSuggestions(true);
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (!listbox.hidden) {
      if (pressed === 'ArrowDown' || pressed === 'ArrowUp') {
        event.preventDefault();
        pick(active + (pressed === 'ArrowDown' ? 1 : -1));
        return;
      }
      if ((pressed === 'Tab' && !event.shiftKey) || pressed === 'Enter') {
        event.preventDefault();
        accept(active);
        return;
      }
      if (pressed === 'Escape' || ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(pressed)) hideSuggestions();
      if (pressed === 'Escape') return;
    }
    const { selectionStart: start, selectionEnd: end, value } = textarea;
    const line = value.slice(0, start).split('\n').at(-1);
    const indent = line.match(/^\s*/)[0];
    const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
    const next = value[start];
    const previous = value[start - 1];
    if (pressed === 'Tab' && !event.shiftKey) {
      event.preventDefault();
      replace(start, end, '    ');
    } else if (pressed === 'Enter' && !inLiteral()) {
      event.preventDefault();
      const padding = previous === '{' ? indent + '    ' : indent;
      replace(start, end, '\n' + padding + (previous === '{' && next === '}' ? '\n' + indent : ''), 1 + padding.length);
    } else if (start === end && pressed === 'Backspace' && pairs[previous] === next && previous && next) {
      event.preventDefault();
      replace(start - 1, start + 1, '');
    } else if (start === end && pressed === next && Object.values(pairs).includes(pressed)) {
      event.preventDefault();
      textarea.setSelectionRange(start + 1, start + 1);
    } else if (Object.hasOwn(pairs, pressed) && !inLiteral()) {
      event.preventDefault();
      const selection = value.slice(start, end);
      replace(start, end, pressed + selection + pairs[pressed], 1 + selection.length);
    }
  });

  function refresh(reset = false) {
    hideSuggestions();
    if (reset) textarea.scrollTop = textarea.scrollLeft = 0;
    if (codeMode) highlight();
  }

  return { refresh, setCodeMode(enabled) {
    codeMode = enabled;
    shell.classList.toggle('plain-input', !codeMode);
    refresh(true);
  } };
}
