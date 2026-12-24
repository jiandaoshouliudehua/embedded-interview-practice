'use strict';

(() => {
  const style = `
    .fw-plot { width:100%; height:auto; display:block; font: 14px system-ui, sans-serif; fill:var(--ink); }
    .fw-plot .fw-muted { fill:var(--muted); }
    .fw-plot .fw-box { fill:var(--paper); stroke:var(--line); stroke-width:1.5; }
    .fw-plot .fw-active { fill:#274561; stroke:#83c5f4; stroke-width:2; }
    .fw-plot .fw-dest { fill:#47392b; stroke:#e5b878; stroke-width:2; }
    .fw-plot .fw-pass { fill:#294636; stroke:#91cfa4; stroke-width:2; }
    .fw-plot .fw-trace { fill:none; stroke:#83c5f4; stroke-width:2; stroke-linejoin:round; }
    .fw-plot .fw-warm { fill:none; stroke:#e5b878; stroke-width:2; stroke-linejoin:round; }
    .fw-plot .fw-grid { fill:none; stroke:var(--line); stroke-width:1; }
    .fw-plot .fw-dash { stroke-dasharray:4 4; }
    .fw-plot .fw-index { font-size:12px; fill:var(--muted); }
    .fw-plot .fw-mono { font-family:Consolas, "Cascadia Mono", monospace; }
    .fw-figure { display:grid; gap:12px; margin:0; min-width:0; }
    .fw-figure figcaption { font-weight:700; color:var(--ink); }
    .fw-figure .fw-stage { background:#1b1f25; border:1px solid var(--line); border-radius:8px; padding:5px; overflow-x:auto; }
    .fw-figure .fw-controls { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
    .fw-figure .fw-controls label { display:flex; flex-wrap:wrap; align-items:center; gap:6px; }
    .fw-figure button:disabled { opacity:.55; cursor:default; }
    .fw-figure input[type=range] { accent-color:#83c5f4; width:min(245px,100%); }
    .fw-figure input[type=number] { width:70px; }
    .fw-figure .fw-status { color:var(--ink); min-height:2.8em; }
    .fw-figure .fw-data { display:flex; flex-wrap:wrap; align-items:center; gap:5px; padding:0; margin:0; }
    .fw-figure .fw-byte { font:14px Consolas,monospace; padding:3px 6px; min-width:31px; text-align:center; border:1px solid var(--line); border-radius:5px; color:var(--muted); background:var(--paper); }
    .fw-figure .fw-byte[data-seen] { color:var(--ink); }
    .fw-figure .fw-byte[data-current] { border-color:#83c5f4; color:#abdaff; background:#274561; font-weight:700; }
    .fw-figure .fw-byte[data-batch] { margin-left:6px; }
    .fw-figure .fw-output { overflow-wrap:anywhere; padding:5px 0; line-height:1.75; }
    @media(max-width:520px) { .fw-figure .fw-controls { gap:5px; } .fw-figure .fw-stage { padding:2px; } }
  `;

  function shell(host, title, label) {
    if (!document.querySelector('#practice-firmware-style')) {
      const stylesheet = document.createElement('style');
      stylesheet.id = 'practice-firmware-style';
      stylesheet.textContent = style;
      document.head.append(stylesheet);
    }
    const figure = document.createElement('figure');
    figure.className = 'fw-figure';
    figure.innerHTML = `<figcaption>${title}</figcaption>
      <div class="fw-controls"></div>
      <div class="fw-stage"></div>
      <p class="fw-status" role="status" aria-live="polite"></p>`;
    host.replaceChildren(figure);
    return {
      figure,
      controls: figure.querySelector('.fw-controls'),
      stage: figure.querySelector('.fw-stage'),
      status: figure.querySelector('.fw-status'),
      label,
    };
  }

  function plot(view, width, height, body, description = view.label) {
    view.stage.innerHTML = `<svg class="fw-plot" viewBox="0 0 ${width} ${height}" style="min-width:${Math.round(width * .76)}px" role="img" aria-label="${description}">
      ${body}</svg>`;
  }

  function choose(view, label, options, action) {
    const wrapper = document.createElement('label');
    const select = document.createElement('select');
    wrapper.append(label, select);
    select.replaceChildren(...options.map(([value, title]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = title;
      return option;
    }));
    select.addEventListener('change', () => action(select.value));
    view.controls.append(wrapper);
    return select;
  }

  function press(view, text, action, primary = false) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.className = primary ? 'button primary' : 'button';
    button.addEventListener('click', action);
    view.controls.append(button);
    return button;
  }

  function range(view, label, max, current, action) {
    const wrapper = document.createElement('label');
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = String(max);
    slider.value = String(current);
    wrapper.append(label, slider);
    slider.addEventListener('input', () => action(slider.valueAsNumber));
    view.controls.append(wrapper);
    return slider;
  }

  function memoryMove(host) {
    const view = shell(host, '逐字节执行重叠搬移', '同一数组内复制，蓝色框为当前读取位置，橙色框为写入位置');
    const initial = ['A', 'B', 'C', 'D', 'E'];
    let bytes = [...initial];
    let toRight = true;
    let descending = true;
    let cursor = 0;
    let last = null;

    function reset() {
      bytes = [...initial];
      cursor = 0;
      last = null;
      render();
    }

    choose(view, '区间', [['right', '右移一格'], ['left', '左移一格']], value => {
      toRight = value === 'right';
      descending = toRight;
      direction.value = descending ? 'back' : 'forward';
      reset();
    });
    const direction = choose(view, '复制顺序', [['back', '下标递减'], ['forward', '下标递增']], value => {
      descending = value === 'back';
      reset();
    });
    const next = press(view, '复制一字节', () => {
      const offset = descending ? 3 - cursor : cursor;
      const from = (toRight ? 0 : 1) + offset;
      const to = (toRight ? 1 : 0) + offset;
      last = { from, to, read: bytes[from], lost: bytes[from] !== initial[from] };
      bytes[to] = last.read;
      cursor++;
      render();
    }, true);
    press(view, '重置', reset);

    function row(values, y, fill) {
      return values.map((byte, index) => {
        const x = 113 + index * 58;
        return `<rect class="${fill(index)}" x="${x}" y="${y}" width="47" height="40" rx="6" />
          <text class="fw-mono" x="${x + 23.5}" y="${y + 26}" text-anchor="middle">${byte}</text>`;
      }).join('');
    }

    function render() {
      next.disabled = cursor === 4;
      const indices = initial.map((_, index) => `<text class="fw-index" x="${136.5 + index * 58}" y="23" text-anchor="middle">${index}</text>`).join('');
      const top = row(initial, 32, i => (toRight ? i < 4 : i > 0) ? 'fw-active' : 'fw-box');
      const bottom = row(bytes, 120, i => last?.from === i ? 'fw-active' : last?.to === i ? 'fw-dest' : 'fw-box');
      let links = '';
      if (last) {
        const from = 136.5 + last.from * 58;
        const to = 136.5 + last.to * 58;
        const tip = to > from ? to - 7 : to + 7;
        links = `<path d="M${from} 119 V99 H${to} V115" class="fw-warm"/>
          <path d="M${to - 5} 111 L${to} 117 L${to + 5} 111" class="fw-warm"/>
          <circle cx="${from}" cy="118" r="3" fill="#83c5f4"/>
          <text x="${tip}" y="94" text-anchor="${to > from ? 'end' : 'start'}" class="fw-index">读出 ${last.read}</text>`;
      }
      plot(view, 420, 180, `<text x="13" y="58" class="fw-muted">初始／源区</text>
        <text x="13" y="145" class="fw-muted">当前数组</text>${indices}${top}${bottom}${links}`,
        `初始数组 ${initial.join(' ')}，当前数组 ${bytes.join(' ')}`);
      if (!last) {
        view.status.textContent = toRight ? '源区 [0, 3] 搬到 [1, 4]。试试不同复制方向。' : '源区 [1, 4] 搬到 [0, 3]。试试不同复制方向。';
      } else {
        const expected = toRight ? 'AABCD' : 'BCDEE';
        const result = cursor === 4 ? ` 结果 ${bytes.join('')}，期望 ${expected}。` : '';
        const loss = last.lost ? ' 读到的已经是被覆盖后的值。' : '';
        view.status.textContent = `第 ${cursor} 步，读取 buf[${last.from}] 的 ${last.read}，写入 buf[${last.to}]。${loss}${result}`;
      }
    }
    render();
  }

  function bufferFigure(host, uart = false) {
    const view = shell(host, uart ? '中断写入、任务读取和丢弃' : '8 个槽的环形 FIFO',
      '按顺时针方向排列的八个队列槽，蓝色标记读指针，橙色标记写指针');
    const slots = Array(8).fill(null);
    let head = 0;
    let count = 0;
    let sequence = 1;
    let dropped = 0;
    let consumed = [];
    const tail = () => (head + count) % slots.length;

    function pushOne() {
      if (count === slots.length) {
        if (uart) ++dropped;
        return false;
      }
      slots[tail()] = sequence % 256;
      ++count;
      return true;
    }

    function produce(times = 1) {
      let accepted = 0;
      const value = sequence % 256;
      const initialTail = tail();
      for (let i = 0; i < times; i++) {
        const pushed = pushOne();
        accepted += Number(pushed);
        if (uart || pushed) ++sequence;
      }
      const text = times === 1
        ? (accepted ? `把 ${value} 写入槽 ${initialTail}。` : `FIFO 已满，拒绝新字节 ${value}。旧数据仍在原位。`)
        : `中断连续收到 ${times} 个字节，入队 ${accepted} 个，丢弃 ${times - accepted} 个。`;
      render(text);
    }

    function pop() {
      if (count === 0) {
        render('FIFO 为空，读取失败，没有改变输出。');
        return;
      }
      const value = slots[head];
      const oldHead = head;
      slots[head] = null;
      head = (head + 1) % slots.length;
      --count;
      consumed = [...consumed.slice(-7), value];
      render(`从槽 ${oldHead} 取出 ${value}，下一次读取位置为 ${head}。`);
    }

    const push = press(view, '', () => produce(), true);
    press(view, uart ? '任务取一字节' : '出队', pop);
    if (uart) press(view, '中断连续收 10 个', () => produce(10));
    press(view, '重置', () => {
      slots.fill(null);
      head = count = dropped = 0;
      consumed = [];
      sequence = 1;
      render('已清空 FIFO。');
    });

    const output = document.createElement('div');
    output.className = 'fw-output';
    view.stage.before(output);

    function render(message) {
      push.textContent = uart ? `中断收 ${sequence % 256}` : `入队 ${sequence % 256}`;
      const trackRadius = 82;
      const [centerX, centerY] = [178, 122];
      const cells = slots.map((value, index) => {
        const radians = (index * 45 - 90) * Math.PI / 180;
        const x = (centerX + trackRadius * Math.cos(radians)).toFixed(1);
        const y = (centerY + trackRadius * Math.sin(radians)).toFixed(1);
        const marks = [index === head ? '读' : '', index === tail() ? '写' : ''].filter(Boolean).join('/');
        const cls = index === head ? 'fw-active' : index === tail() ? 'fw-dest' : value === null ? 'fw-box' : 'fw-pass';
        return `<g transform="translate(${x} ${y})">
          <rect class="${cls}" x="-22" y="-20" width="44" height="40" rx="7" />
          <text x="0" y="-6" text-anchor="middle" class="fw-index">${index}</text>
          <text class="fw-mono" x="0" y="11" text-anchor="middle">${value ?? '·'}</text>
          ${marks ? `<text x="27" y="5" fill="${index === head ? '#abdaff' : '#e5b878'}" class="fw-mono">${marks}</text>` : ''}
        </g>`;
      }).join('');
      plot(view, 360, 246, `<circle class="fw-grid" cx="${centerX}" cy="${centerY}" r="${trackRadius}"/>
        <text x="${centerX}" y="122" text-anchor="middle" style="font-size:24px;font-weight:700">${count} / 8</text>
        <text x="${centerX}" y="145" text-anchor="middle" class="fw-muted">${count === 8 ? '已满' : count === 0 ? '空队列' : '字节'}</text>
        ${cells}`, `当前有 ${count} 个字节，读槽 ${head}，写槽 ${tail()}`);
      output.textContent = `读指针 ${head} · 写指针 ${tail()}${uart ? ` · 丢弃数 ${dropped}` : ''} · 最近读出 ${consumed.join(' → ') || '—'}`;
      view.status.textContent = message;
    }
    render(uart ? '先让中断连续收 10 个，再让任务逐个读取，观察哪两个字节被丢弃。' : '先入队几个字节，再取出并继续入队，观察槽位如何回绕。');
  }

  function parser(host) {
    const view = shell(host, '字节如何推动解析状态', '串口帧解析的四个状态，实心标记当前状态');
    const scenarios = {
      normal: [[0xAA, 2, 0x10], [0x20, 0x32]],
      payload: [[0xAA, 2, 0xAA, 1, 0xA9]],
      check: [[0xAA, 2, 0x10, 0x20, 0x33], [0xAA, 0, 0]],
      length: [[0xAA, 9], [0xAA, 0, 0]],
    };
    const hex = byte => byte.toString(16).toUpperCase().padStart(2, '0');
    let stream = scenarios.normal.flat();
    let batchEnd = scenarios.normal.map((_, i) => scenarios.normal.slice(0, i + 1).flat().length);
    let position = 0;
    let state = 0;
    let length = 0;
    let payload = [];
    let checksum = 0;
    let reported = [];
    let summary = '';

    function reset() {
      position = state = length = checksum = 0;
      payload = [];
      reported = [];
      summary = '等待第一个 0xAA。每次只把新到达的字节交给解析器。';
      render();
    }

    choose(view, '输入流', [['normal', '正常分批'], ['payload', '载荷含 AA'], ['check', '错误校验后恢复'], ['length', '非法长度后恢复']], value => {
      stream = scenarios[value].flat();
      batchEnd = scenarios[value].map((_, i) => scenarios[value].slice(0, i + 1).flat().length);
      reset();
    });
    const byte = press(view, '送入一字节', () => {
      feed(stream[position++]);
      render();
    }, true);
    const batch = press(view, '送入本批余下字节', () => {
      const end = batchEnd.find(edge => edge > position);
      while (position < end) feed(stream[position++]);
      render();
    });
    press(view, '重置', reset);
    const bar = document.createElement('div');
    bar.className = 'fw-data';
    bar.setAttribute('aria-label', '输入流中的字节');
    view.stage.before(bar);

    function feed(input) {
      const label = `0x${hex(input)}`;
      if (state === 0) {
        if (input === 0xAA) state = 1;
        summary = input === 0xAA ? '识别到帧头 0xAA，下一字节是长度。' : `寻找帧头时忽略 ${label}。`;
      } else if (state === 1) {
        if (input > 8) {
          state = 0;
          summary = `长度 ${input} 超过 8，丢弃当前帧并重新找帧头。`;
        } else {
          length = checksum = input;
          payload = [];
          state = input === 0 ? 3 : 2;
          summary = input === 0 ? '长度为 0，下一字节直接校验。' : `长度为 ${input}，开始收载荷。`;
        }
      } else if (state === 2) {
        payload.push(input);
        checksum ^= input;
        if (payload.length === length) state = 3;
        summary = `把 ${label} 存入载荷，已收 ${payload.length}/${length}，累计 XOR 为 0x${hex(checksum)}。`;
      } else {
        if (input === checksum) {
          reported.push([...payload]);
          summary = `校验正确，报告帧 [${payload.map(hex).join(' ')}]。`;
        } else {
          summary = `收到 ${label}，期望 0x${hex(checksum)}。丢弃当前帧。`;
        }
        state = 0;
      }
    }

    function render() {
      const done = position === stream.length;
      byte.disabled = batch.disabled = done;
      bar.innerHTML = stream.map((value, i) => {
        const seen = i < position ? ' data-seen' : '';
        const active = i + 1 === position ? ' data-current' : '';
        const newBatch = batchEnd.includes(i) ? ' data-batch' : '';
        return `<span class="fw-byte"${seen}${active}${newBatch}>${hex(value)}</span>`;
      }).join('');
      const states = ['等待帧头', '读长度', '收载荷', '验校验'];
      const progress = state === 0 ? '等待 AA'
        : state === 1 ? '下一字节是 LEN'
        : `载荷 ${payload.length}/${length} · XOR ${hex(checksum)}`;
      const nodes = states.map((text, i) => {
        const x = 12 + i * 100;
        return `<rect class="${i === state ? 'fw-active' : 'fw-box'}" x="${x}" y="47" width="80" height="34" rx="6"/>
          <text x="${x + 40}" y="69" text-anchor="middle">${text}</text>
          ${i < 3 ? `<path d="M${x + 81} 64 h15 m-5 -4 l5 4 l-5 4" class="fw-grid"/>` : ''}`;
      }).join('');
      plot(view, 416, 153, `${nodes}
        <path d="M152 45 V26 H352 V43 m-4 -5 l4 5 l4 -5" class="fw-warm fw-dash" />
        <text x="252" y="19" text-anchor="middle" class="fw-index">LEN = 0</text>
        <path d="M352 83 v17 H52 V84 m-4 5 l4 -5 l4 5 M152 83 V100" class="fw-grid fw-dash" />
        <text x="205" y="117" text-anchor="middle" class="fw-index">校验结束或长度非法后重新找帧头</text>
        <text x="205" y="141" text-anchor="middle" fill="#a8d2f5">${progress}</text>`,
        `状态 ${states[state]}，已报告 ${reported.length} 个完整帧`);
      view.status.textContent = `${summary} 累计报告 ${reported.length} 帧。`;
    }
    reset();
  }

  function tick(host) {
    const view = shell(host, '回绕前后，经过了几毫秒？', '刻度显示计数器从最大值回到零的过程');
    let start = 0xFFFFFFFD;
    let time = 0;
    let wait = 4;
    choose(view, '起点', [['wrap', '回绕前 2 格'], ['normal', '普通起点 10']], value => {
      start = value === 'wrap' ? 0xFFFFFFFD : 10;
      slider.value = '0';
      time = 0;
      render();
    });
    const slider = range(view, '经过毫秒', 7, time, value => { time = value; render(); });
    range(view, '超时阈值', 7, wait, value => { wait = value; render(); });

    function fmt(value) {
      return value > 0xFFFFF000 ? value.toString(16).toUpperCase() : String(value);
    }

    function render() {
      const now = (start + time) >>> 0;
      const observed = (now - start) >>> 0;
      const deadline = (start + wait) >>> 0;
      const expired = observed >= wait;
      const naive = now >= deadline;
      const cells = Array.from({ length: 8 }, (_, i) => {
        const x = 14 + 67 * i;
        const value = (start + i) >>> 0;
        const cls = i === time ? 'fw-active' : i === wait ? 'fw-dest' : 'fw-box';
        return `<rect class="${cls}" x="${x}" y="39" width="62" height="44" rx="6"/>
          <text x="${x + 31}" y="65" text-anchor="middle" class="fw-mono" style="font-size:11px">${fmt(value)}</text>
          <text x="${x + 31}" y="100" text-anchor="middle" class="fw-index">+${i} ms</text>
          ${i === wait ? `<text x="${x + 31}" y="122" text-anchor="middle" fill="#e5b878">阈值</text>` : ''}
          ${value === 0 ? `<path d="M${x - 2} 32 v56" class="fw-warm fw-dash" />
            <text x="${x - 2}" y="24" text-anchor="middle" fill="#e5b878" class="fw-index">回到 0</text>` : ''}`;
      }).join('');
      plot(view, 560, 137, cells, `现在计数为 ${fmt(now)}，已过 ${observed} 毫秒，阈值 ${wait} 毫秒`);
      const comparison = naive !== expired ? ` 直接比较 now ≥ ${fmt(deadline)} 会误判为${naive ? '已到期' : '未到期'}。` : '';
      view.status.textContent = `已过 ${observed} ms，阈值 ${wait} ms，当前${expired ? '已到期' : '未到期'}。${comparison}`;
    }
    render();
  }

  function debounce(host) {
    const view = shell(host, '原始 GPIO 与消抖后的稳定状态', '两行阶梯波形分别表示原始电平与稳定电平');
    const samples = {
      held: [...Array(19).fill(1), 0, ...Array(26).fill(1), ...Array(20).fill(0)],
      bounce: [1, 0, 1, 0, 1, 0, ...Array(14).fill(1), ...Array(24).fill(0)],
    };
    let raw = samples.held;
    let position = 0;
    choose(view, '样本', [['held', '19 次中断后长按再释放'], ['bounce', '短按夹杂抖动']], key => {
      raw = samples[key];
      slider.max = String(raw.length);
      slider.value = '0';
      position = 0;
      render();
    });
    const slider = range(view, '观察采样点', raw.length, position, value => { position = value; render(); });
    const step = press(view, '下一次采样', () => {
      slider.value = String(++position);
      render();
    }, true);
    press(view, '看到末尾', () => {
      position = raw.length;
      slider.value = String(position);
      render();
    });

    function render() {
      const states = [0];
      const counts = [0];
      const events = [];
      let candidate = 0;
      let run = 0;
      raw.forEach((sample, i) => {
        if (sample !== candidate) {
          candidate = sample;
          run = 1;
        } else if (run < 20) {
          run++;
        }
        const previous = states[i];
        const stable = run >= 20 ? candidate : previous;
        states.push(stable);
        counts.push(run);
        if (stable !== previous) events.push({ index: i + 1, text: stable ? '按下' : '释放' });
      });
      const width = 462;
      const start = 66;
      const chartWidth = width - start - 14;
      const x = at => (start + at / raw.length * chartWidth).toFixed(1);
      const at = Number(x(position));
      const waveform = (values, base, end = raw.length) => {
        let path = `M${x(0)} ${base - values[0] * 21}`;
        for (let i = 1; i <= end; i++) path += ` H${x(i)} V${base - values[i] * 21}`;
        return path;
      };
      const markers = events.filter(event => event.index <= position).map(event => `<line x1="${x(event.index)}" x2="${x(event.index)}" y1="71" y2="117" class="fw-warm fw-dash"/>
        <text x="${x(event.index)}" y="137" text-anchor="${event.index > raw.length - 3 ? 'end' : 'middle'}" fill="#e5b878">${event.text}</text>`).join('');
      plot(view, width, 152, `<text x="12" y="46" class="fw-muted">原始</text><text x="12" y="100" class="fw-muted">稳定</text>
        <path d="M${start} 56 H${width - 13} M${start} 110 H${width - 13}" class="fw-grid"/>
        <path d="${waveform([0, ...raw], 56)}" class="fw-trace" opacity=".35" />
        <path d="${waveform([0, ...raw], 56, position)}" class="fw-trace" />
        <path d="${waveform(states, 110, position)}" class="fw-warm" />
        ${markers}<line x1="${at}" x2="${at}" y1="13" y2="116" stroke="#abb2bf" stroke-width="1" stroke-dasharray="3 3"/>
        <text x="${Math.min(at + 5, width - 46)}" y="17" class="fw-index">${position} ms</text>`);
      step.disabled = position >= raw.length;
      if (position === 0) {
        view.status.textContent = '初始状态是释放。拖动滑块，对比原始和稳定电平。';
      } else {
        const event = events.find(item => item.index === position);
        view.status.textContent = `第 ${position} 次采样，原始电平 ${raw[position - 1]}，连续计数 ${counts[position]}，稳定电平 ${states[position]}。${event ? ` 发出${event.text}事件。` : ''}`;
      }
    }
    render();
  }

  window.practiceFirmwareFigures = {
    '03': memoryMove,
    '13': host => bufferFigure(host),
    '15': parser,
    '17': tick,
    '18': debounce,
    '21': host => bufferFigure(host, true),
  };
})();
