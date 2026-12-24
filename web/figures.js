'use strict';

(() => {
  const svgNS = 'http://www.w3.org/2000/svg';

  function element(tag, properties = {}) {
    return Object.assign(document.createElement(tag), properties);
  }

  function shape(tag, attributes) {
    const node = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    return node;
  }

  function escape(value) {
    const el = element('span', { textContent: String(value) });
    return el.innerHTML.replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  }

  function control(title) {
    return element('button', { type: 'button', className: 'button', textContent: title });
  }

  function drawSignal(kind, color) {
    const svg = shape('svg', { viewBox: '0 0 88 26', fill: 'none', 'aria-hidden': 'true',
      class: 'scene-glyph', style: `--scene-color:var(--figure-${color})` });
    if (kind === 'memory') {
      for (let i = 0; i < 4; i++) {
        svg.append(shape('rect', { x: 2 + i * 22, y: 4, width: 17, height: 18, rx: 2,
          fill: i < 2 ? 'currentColor' : 'none', opacity: i < 2 ? '.48' : '.75', stroke: 'currentColor' }));
      }
    } else if (kind === 'lane') {
      svg.append(shape('path', { d: 'M2 20 H23 V8 H53 V20 H86', stroke: 'currentColor', 'stroke-width': 2 }),
        shape('circle', { cx: 53, cy: 8, r: 3, fill: 'currentColor' }));
    } else {
      svg.append(shape('path', { d: 'M6 13 H81 M74 7 L81 13 L74 19', stroke: 'currentColor', 'stroke-width': 2 }),
        shape('circle', { cx: 10, cy: 13, r: 5, fill: 'currentColor' }));
    }
    return svg;
  }

  function mountScenario(host, scenario) {
    const { labels, frames, kind } = scenario;
    let current = 0;
    const timeline = element('div', { className: 'scene-timeline', role: 'group', ariaLabel: '选择演示步骤' });
    const buttons = frames.map(([name], index) => {
      const button = control(name);
      button.classList.add('scene-step');
      button.addEventListener('click', () => select(index));
      timeline.append(button);
      return button;
    });
    const previous = control('上一步');
    const next = control('下一步');
    const position = element('output', { className: 'figure-caption' });
    const toolbar = element('div', { className: 'figure-controls scene-controls' });
    toolbar.append(previous, next, position);
    const stage = element('div', { className: `figure-stage scene-stage scene-${kind}` });
    const colors = ['blue', 'purple', 'green'];
    const readings = labels.map((label, index) => {
      const node = element('div', { className: 'scene-node' });
      node.style.setProperty('--scene-color', `var(--figure-${colors[index]})`);
      const value = element('strong', { className: 'scene-reading' });
      node.append(drawSignal(kind, colors[index]), element('span', { className: 'scene-label', textContent: label }), value);
      stage.append(node);
      return value;
    });
    const note = element('p', { className: 'figure-note' });
    note.setAttribute('aria-live', 'polite');
    host.append(timeline, stage, note, toolbar);
    previous.addEventListener('click', () => select(current - 1));
    next.addEventListener('click', () => select(current + 1));

    function select(index) {
      if (index < 0 || index >= frames.length) return;
      const original = frames[current];
      current = index;
      const [name, ...values] = frames[current];
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
      readings.forEach((value, i) => {
        value.textContent = values[i];
        value.parentElement.classList.toggle('scene-changed', current !== 0 && original[i + 1] !== values[i]);
      });
      note.textContent = values.at(-1);
      position.textContent = `${current + 1} / ${frames.length} · ${name}`;
      previous.disabled = current === 0;
      next.disabled = current === frames.length - 1;
    }

    select(0);
  }

  const structureIds = new Set(['03', '04', '22', '31']);
  const processes = {
    '08': [['向量表', '读取初始 MSP 和复位入口'], ['Reset_Handler', '准备内存段和运行环境'], ['main()', '执行应用代码']],
    '09': [['UART 外设', '接收事件到达'], ['ISR', '立刻取走字节，放入 FIFO'], ['接收任务', '取出数据，解析及处理']],
    '24': [['手机', '写入采样周期'], ['BLE 回调', '解码、校验并投递事件'], ['采样任务', '在约定时机应用新周期']],
    '25': [['异常栈帧', '保存 PC、LR 和故障寄存器'], ['固件 ELF', '用对应版本定位指令'], ['寄存器和地址', '结合访问现场判断根因']],
    '27': [['串口线', '确认线上帧序号'], ['DMA / FIFO', '记录搬运进度与丢弃数'], ['解析器', '检查校验失败和发布序号']],
    '34': [['Boot ROM', '从启动介质取得引导程序'], ['引导程序', '加载内核与设备树'], ['Linux 内核', '初始化驱动和根文件系统'], ['PID 1', '启动用户态服务']],
    '35': [['设备树节点', '例如 reg 描述 I²C 地址'], ['驱动匹配', '按 compatible 查找支持的驱动'], ['probe', '识别设备并申请中断等资源']],
    '38': [['ELF 架构 / ABI', '与开发板系统匹配'], ['动态加载器', '核对 ELF 指定的解释器路径'], ['共享库', '检查依赖与符号版本'], ['应用入口', '开始执行 main()']],
    '41': [['Linux 应用', '经 SocketCAN 写 CAN 帧'], ['can0 与 CAN 控制器', '把发送交给驱动和收发器'], ['CAN 总线', '按位时序传输'], ['MCU RX FIFO', '收到帧，再由任务消费']],
    '46': [['空闲内存块', '生产者申请块'], ['生产者', '入队成功则移交；失败则自己归还'], ['消费者', '接收、使用，再归还内存池']],
    '54': [['Modbus RTU', '定义地址、功能码、数据和 CRC'], ['UART', '发送起始位、数据与停止位'], ['RS-485', '收发器在 A/B 线上驱动差分电平']],
    '57': [['缓存输入字节', '一次读取可能只有部分 MBAP'], ['检查长度', '头部齐全后计算完整消息边界'], ['消费完整消息', '从缓冲区移除该帧，继续检查余量']],
    '62': [['路由查找', '根据目标 IP 选择下一跳'], ['ARP', '解析下一跳的 MAC'], ['本地链路', '目标直连时发给目标，否则发给网关']],
    '63': [['DHCP', '设备取得地址、网关和 DNS 配置'], ['DNS', '域名解析得到服务地址'], ['设备连接', '向服务地址的业务端口发起连接']],
  };
  const timelineIds = new Set(['13', '15', '18', '19', '26', '32', '33', '43', '47', '51', '52', '67', '70', '71']);
  const packetSequence = [
    ['→', 'SYN，seq = x', '客户端提出自己的初始序号'],
    ['←', 'SYN + ACK，seq = y，ack = x + 1', '服务端确认 x，并提出初始序号 y'],
    ['→', 'ACK，ack = y + 1', '客户端确认 y，双方进入已建立状态'],
  ];

  function interviewFormat(id) {
    if (id === '60') return 'sequence';
    if (structureIds.has(id)) return 'structure';
    if (window.practiceSystemFigures?.[id] || window.practiceProtocolFigures?.[id]) return 'simulation';
    if (Object.hasOwn(processes, id)) return 'process';
    return timelineIds.has(id) ? 'timeline' : 'comparison';
  }

  function mountProcess(host, steps) {
    const list = element('ol', { className: 'static-process' });
    for (const [name, detail] of steps) {
      const item = element('li');
      item.append(element('strong', { textContent: name }), element('p', { textContent: detail }));
      list.append(item);
    }
    host.append(list);
  }

  function mountTimeline(host, scenario) {
    const timeline = element('ol', { className: 'static-timeline' });
    for (const [name, ...values] of scenario.frames) {
      const item = element('li');
      const pairs = element('dl', { className: 'timeline-values' });
      scenario.labels.forEach((label, index) => {
        const pair = element('div');
        pair.append(element('dt', { textContent: label }), element('dd', { textContent: values[index] }));
        pairs.append(pair);
      });
      item.append(element('h3', { textContent: name }), pairs, element('p', { className: 'figure-caption', textContent: values.at(-1) }));
      timeline.append(item);
    }
    host.append(timeline);
  }

  function mountComparison(host, scenario) {
    const table = element('table', { className: 'static-comparison' });
    const header = table.createTHead().insertRow();
    for (const label of ['场景', ...scenario.labels]) {
      header.append(element('th', { scope: 'col', textContent: label }));
    }
    const body = table.createTBody();
    for (const [name, ...values] of scenario.frames) {
      const row = body.insertRow();
      row.append(element('th', { scope: 'row', textContent: name }));
      scenario.labels.forEach((label, index) => {
        const cell = row.insertCell();
        const shortLabel = element('span', { className: 'comparison-label', textContent: label });
        shortLabel.setAttribute('aria-hidden', 'true');
        cell.append(shortLabel, values[index]);
      });
    }
    host.append(table);
  }

  function mountHandshake(host) {
    const diagram = element('div', { className: 'handshake-diagram' });
    diagram.append(element('header', { className: 'handshake-endpoints', textContent: '' }));
    diagram.firstChild.append(element('strong', { textContent: '客户端' }), element('strong', { textContent: '服务端' }));
    const list = element('ol', { className: 'handshake-sequence' });
    for (const [direction, name, note] of packetSequence) {
      const step = element('li', { className: direction === '→' ? 'toward-server' : 'toward-client' });
      step.setAttribute('aria-label', `${direction === '→' ? '客户端发往服务端' : '服务端发往客户端'}，${name}`);
      step.append(element('code', { textContent: name }), element('span', { className: 'packet-arrow' }),
        element('p', { className: 'figure-caption', textContent: note }));
      list.append(step);
    }
    diagram.append(list);
    host.append(diagram);
  }

  window.practiceFigureCaption = (mode, id) => mode === 'programming' ? '交互演示' : {
    simulation: '交互演示', structure: '结构图', process: '流程图', sequence: '报文时序图', timeline: '时序图', comparison: '场景对照',
  }[interviewFormat(id)];

  window.mountPracticeFigure = (host, mode, id, scenario) => {
    const helpers = { element, escape };
    if (mode === 'programming') {
      const specialized = window.practiceFirmwareFigures?.[id];
      if (specialized) specialized(host, helpers);
      else if (scenario) mountScenario(host, scenario);
      return;
    }

    const format = interviewFormat(id);
    if (format === 'simulation') {
      const specialized = window.practiceSystemFigures?.[id] || window.practiceProtocolFigures?.[id];
      specialized(host, helpers);
    } else if (format === 'structure' && window.practiceInterviewDiagrams?.[id]) {
      window.practiceInterviewDiagrams[id](host);
    } else if (format === 'process') mountProcess(host, processes[id]);
    else if (format === 'sequence') mountHandshake(host);
    else if (format === 'timeline') mountTimeline(host, scenario);
    else if (scenario) mountComparison(host, scenario);
  };
})();
