'use strict';

(() => {
  const styles = `
    .question-diagram { display: grid; gap: 12px; color: var(--ink); }
    .question-diagram .qd-caption { color: var(--muted); font-size: 13px; }
    .qd-layout { display: grid; gap: 7px; min-width: 0; }
    .qd-heading { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 3px 10px; }
    .qd-heading output { color: var(--figure-gold); font-variant-numeric: tabular-nums; }
    .qd-cell-strip { display: grid; grid-template-columns: repeat(var(--qd-cells), minmax(0, 1fr)); gap: 3px; }
    .qd-cell { display: grid; place-items: center; gap: 3px; padding: 4px 2px; border: 1px solid var(--qd-accent, var(--figure-blue)); border-radius: 4px;
      background: color-mix(in srgb, var(--qd-accent, var(--figure-blue)) 13%, var(--paper)); text-align: center; }
    .qd-cell span { color: var(--muted); font-size: 11px; font-variant-numeric: tabular-nums; }
    .qd-cell strong { font-family: Consolas, monospace; font-size: 12px; }
    .qd-pad { --qd-accent: var(--muted); border-style: dashed; background: repeating-linear-gradient(135deg, var(--paper) 0 5px, var(--line) 5px 6px); }
    .qd-type { --qd-accent: var(--figure-green); }
    .qd-value { --qd-accent: var(--figure-blue); }
    .qd-pointer { display: inline-grid; grid-template-columns: auto auto; justify-self: start; align-items: center; gap: 0 8px;
      padding: 5px 9px; border: 1px solid var(--figure-gold); border-radius: 5px; background: var(--paper); }
    .qd-pointer strong { color: var(--figure-gold); }
    .qd-pointer-line { color: var(--figure-gold); margin-inline-start: 10px; font-size: 15px; line-height: 1.3; }
    .qd-pointer-line span { color: var(--muted); font-size: 12px; }
    .qd-legend { display: flex; flex-wrap: wrap; gap: 4px 12px; color: var(--muted); font-size: 12px; }
    .qd-legend span::before { display: inline-block; vertical-align: middle; content: ''; width: 10px; height: 10px; margin-inline-end: 4px;
      border: 1px solid var(--qd-accent, var(--figure-blue)); border-radius: 2px; background: color-mix(in srgb, var(--qd-accent, var(--figure-blue)) 24%, var(--paper)); }
    .qd-tree { display: grid; gap: 7px; }
    .qd-branch { display: grid; gap: 7px; margin-inline-start: 12px; padding-inline-start: 12px; border-inline-start: 1px solid var(--line); }
    .qd-tree-node, .qd-mem-block { display: grid; gap: 2px; min-width: 0; padding: 7px 9px; border: 1px solid var(--line); border-inline-start: 3px solid var(--qd-accent, var(--figure-blue)); border-radius: 6px; background: var(--bg); }
    .qd-tree-node p, .qd-mem-block p { color: var(--muted); font-size: 12px; }
    .qd-tree-node code { justify-self: start; }
    .qd-address-space { display: grid; gap: 7px; padding: 9px; border: 1px solid var(--figure-blue); border-radius: 7px; }
    .qd-thread-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
    .qd-thread-a { --qd-accent: var(--figure-green); }
    .qd-thread-b { --qd-accent: var(--figure-purple); }
    .qd-context { display: grid; gap: 5px; }
    @media (max-width: 450px) {
      .qd-branch { margin-inline-start: 7px; padding-inline-start: 8px; }
      .qd-cell-strip { gap: 2px; }
      .qd-cell strong { font-size: 11px; }
    }
  `;

  function render(host, diagram) {
    if (!document.getElementById('question-diagram-styles')) {
      const style = document.createElement('style');
      style.id = 'question-diagram-styles';
      style.textContent = styles;
      document.head.append(style);
    }
    host.innerHTML = `<div class="question-diagram">${diagram}</div>`;
  }

  function byteStrip(cells) {
    return `<div class="qd-cell-strip" style="--qd-cells:${cells.length}">${cells.map(([offset, value, marker = '']) =>
      `<div class="qd-cell ${marker}"><span>${offset}</span><strong>${value}</strong></div>`).join('')}</div>`;
  }

  function arrayDecay(host) {
    const elements = Array.from({ length: 10 }, (_, index) => [index, 17 + index]);
    render(host, `
      <div class="qd-layout">
        <div class="qd-heading"><strong>定义处的数组 <code>int a[10]</code></strong><output>sizeof a = 40 B</output></div>
        <div class="qd-pointer"><code>int *data</code><strong>8 B 的指针值</strong></div>
        <div class="qd-pointer-line" aria-hidden="true">↓ <span>函数收到的地址指向 a[0]</span></div>
        ${byteStrip(elements)}
        <p class="qd-caption">图中每格是一个 <code>int</code>。调用 <code>f(a)</code> 时，形参拿到首元素地址；整个数组仍留在调用方。</p>
      </div>
      <p class="qd-caption">示例假设 <code>int</code> 占 4 B，指针占 8 B。函数里的 <code>sizeof data</code> 只量指针大小；元素数要随地址传入。</p>
    `);
  }

  function structPadding(host) {
    const memory = [[0, '02', 'qd-type'], [1, '··', 'qd-pad'], [2, '··', 'qd-pad'], [3, '··', 'qd-pad'],
      [4, '44', 'qd-value'], [5, '33', 'qd-value'], [6, '22', 'qd-value'], [7, '11', 'qd-value']];
    const wire = [[0, '02', 'qd-type'], [1, '11', 'qd-value'], [2, '22', 'qd-value'],
      [3, '33', 'qd-value'], [4, '44', 'qd-value']];
    render(host, `
      <p class="qd-caption">字段值 <code>type = 0x02</code>、<code>value = 0x11223344</code>。格子上方为字节偏移，下方为十六进制字节。</p>
      <div class="qd-layout">
        <div class="qd-heading"><strong>内存布局（示例为小端、四字节对齐）</strong><output>8 B</output></div>
        ${byteStrip(memory)}
      </div>
      <div class="qd-layout">
        <div class="qd-heading"><strong>线上编码（协议要求大端）</strong><output>5 B</output></div>
        ${byteStrip(wire)}
      </div>
      <div class="qd-legend"><span class="qd-type">type</span><span class="qd-pad">填充字节</span><span class="qd-value">value</span></div>
      <p class="qd-caption">发送端逐字段写出，跳过内存填充，并按协议顺序写高位字节。</p>
    `);
  }

  function gattHierarchy(host) {
    render(host, `
      <div class="qd-tree">
        <div class="qd-tree-node"><strong>服务 · Sampling Service</strong><p>将采样相关属性组织在一起。</p></div>
        <div class="qd-branch">
          <div class="qd-tree-node"><strong>特征 · Sample Period</strong><p>想要读取或修改的功能。</p></div>
          <div class="qd-branch">
            <div class="qd-tree-node"><strong>特征声明 · 属性记录</strong><p>包含属性标志、值句柄和特征 UUID。</p></div>
            <div class="qd-tree-node qd-thread-a"><strong>特征值 · 属性记录</strong><code>例：C8 00</code><p>读取值句柄对应的记录得到这些字节。若应用约定为小端毫秒数，这里表示 200 ms。</p></div>
            <div class="qd-tree-node qd-thread-b"><strong>描述符 · 可选属性记录</strong><p>例如对支持通知的特征，客户端可写配置描述符来订阅。</p></div>
          </div>
        </div>
      </div>
      <p class="qd-caption">UUID 说明是什么类型；句柄定位当前服务器数据库里是哪一条记录。</p>
    `);
  }

  function threadMemory(host) {
    render(host, `
      <div class="qd-address-space">
        <strong>同一进程的虚拟地址空间</strong>
        <div class="qd-mem-block"><strong>共享代码、全局变量和堆</strong><p>线程 A 和 B 使用同一套地址映射。</p></div>
        <div class="qd-thread-pair">
          <div class="qd-mem-block qd-thread-a"><strong>A 的调用栈</strong><p>A 的局部变量与调用现场。</p></div>
          <div class="qd-mem-block qd-thread-b"><strong>B 的调用栈</strong><p>B 的局部变量与调用现场。</p></div>
        </div>
      </div>
      <div class="qd-context">
        <strong>线程各自的执行上下文</strong>
        <div class="qd-thread-pair">
          <div class="qd-mem-block qd-thread-a"><strong>线程 A</strong><p>寄存器、栈指针、调度状态。</p></div>
          <div class="qd-mem-block qd-thread-b"><strong>线程 B</strong><p>寄存器、栈指针、调度状态。</p></div>
        </div>
      </div>
      <p class="qd-caption">B 拿到有效指针时，仍可能访问 A 栈上的对象。A 的函数返回后，栈上的自动局部对象已经离开其生命周期。</p>
    `);
  }

  window.practiceInterviewDiagrams = {
    '03': arrayDecay,
    '04': structPadding,
    '22': gattHierarchy,
    '31': threadMemory,
  };
})();
