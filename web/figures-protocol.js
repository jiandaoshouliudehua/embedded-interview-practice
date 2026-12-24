(() => {
  'use strict';

  const blue = 'var(--figure-blue, #61afef)';
  const green = 'var(--figure-green, #98c379)';
  const gold = 'var(--figure-gold, #e5c07b)';
  const red = 'var(--figure-red, #e06c75)';
  const purple = 'var(--figure-purple, #c678dd)';
  const ink = 'var(--ink)';
  const muted = 'var(--muted)';
  const border = 'var(--line)';
  const bg = 'var(--bg)';
  const esc = text => String(text).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);

  function panel(host, controls, caption) {
    host.innerHTML = `<div class="figure-controls">${controls}</div>
      <div class="figure-stage figure-scroll" tabindex="0" aria-label="图形区域"></div>
      <p class="figure-note" aria-live="polite"></p><p class="figure-caption">${caption}</p>`;
    return {
      stage: host.querySelector('.figure-stage'),
      note: host.querySelector('.figure-note'),
      get: name => host.querySelector(`[data-visual-control="${name}"]`),
    };
  }

  function button(name, label) {
    return `<button type="button" class="button" data-visual-control="${name}">${label}</button>`;
  }

  function svg(label, height, body, minWidth = 440) {
    return `<svg viewBox="0 0 680 ${height}" role="img" aria-label="${esc(label)}"
      style="display:block;width:100%;min-width:${minWidth}px;height:auto" font-size="15">${body}</svg>`;
  }

  function word(x, y, text, { color = ink, size = 15, anchor = 'middle', bold = false, mono = false } = {}) {
    return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}"
      ${bold ? 'font-weight="700"' : ''} ${mono ? 'font-family="Consolas, monospace"' : ''}>${esc(text)}</text>`;
  }

  function line(x1, y1, x2, y2, color = border, width = 1, dashed = false) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}"
      stroke-width="${width}" ${dashed ? 'stroke-dasharray="5 4"' : ''}/>`;
  }

  function rect(x, y, w, h, color = border, fill = bg, radius = 5, opacity = 1) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}"
      stroke="${color}" fill="${fill}" opacity="${opacity}"/>`;
  }

  function arrow(x1, y1, x2, y2, color = blue) {
    const length = Math.hypot(x2 - x1, y2 - y1) || 1;
    const dx = (x2 - x1) / length;
    const dy = (y2 - y1) / length;
    const bx = x2 - 10 * dx;
    const by = y2 - 10 * dy;
    return line(x1, y1, bx, by, color, 2)
      + `<polygon points="${x2},${y2} ${bx - 4 * dy},${by + 4 * dx} ${bx + 4 * dy},${by - 4 * dx}" fill="${color}"/>`;
  }

  function i2cAcknowledge(host) {
    const view = panel(host, `<label>通信场景 <select data-visual-control="sample">
      <option value="ack">地址被应答</option><option value="missing">地址没有应答</option>
      <option value="last">主机读完最后一个字节</option></select></label>
      <label>观察到第几拍 <input type="range" min="1" max="9" value="9" data-visual-control="pulse"></label>`,
      'SCL 高电平期间采样 SDA。图中只显示一个字节和应答时钟。');
    const sample = view.get('sample');
    const pulse = view.get('pulse');
    function update() {
      const mode = sample.value;
      const count = Number(pulse.value);
      const last = mode === 'last';
      const ack = mode === 'ack';
      const color = ack || last ? green : red;
      const bits = (last ? '10100101' : '10010001').split('').map(Number).concat(ack ? 0 : 1);
      const start = 82;
      const unit = 62;
      const limit = start + count * unit;
      const labels = Array.from({ length: 9 }, (_, i) => word(start + (i + 0.5) * unit, 53,
        i === 8 ? '第 9 拍' : `${i + 1}`, { size: 13, bold: i === 8, color: i === 8 ? color : muted })).join('');
      let clock = `M${start},112`;
      let data = `M${start},${bits[0] ? 145 : 181}`;
      for (let i = 0; i < count; ++i) {
        const x = start + i * unit;
        clock += ` H${x + 16} V78 H${x + 47} V112 H${x + unit}`;
        data += ` H${x} V${bits[i] ? 145 : 181} H${x + unit}`;
      }
      const art = rect(start + 8 * unit, 34, unit, 158, color, bg, 6)
        + word(start + 4 * unit, 27, last ? '传感器 → 主机：数据 0xA5' : '主机 → 传感器：0x48 + R/W = 1', { color: blue, bold: true })
        + labels + word(26, 96, 'SCL', { color: blue, mono: true }) + word(26, 168, 'SDA', { color: gold, mono: true })
        + line(start, 112, start + 9 * unit, 112, border, 1, true)
        + line(start, 181, start + 9 * unit, 181, border, 1, true)
        + `<path d="${clock}" fill="none" stroke="${blue}" stroke-width="2.5"/><path d="${data}" fill="none" stroke="${gold}" stroke-width="2.5"/>`
        + line(limit - unit / 2, 65, limit - unit / 2, 192, color, 1, true)
        + word(340, 220, count < 9 ? `第 ${count} 拍采到 ${bits[count - 1]}` : `${ack ? 'ACK' : 'NACK'}：SDA = ${bits[8]}`, { bold: true, color });
      view.stage.innerHTML = svg(`I²C 时序，当前第 ${count} 拍，SDA 为 ${bits[count - 1]}`, 237, art);
      view.note.textContent = count < 9 ? '前 8 拍携带地址和方向位，或携带一个数据字节。把滑块移到第 9 拍观察应答。'
        : ack ? '第 9 拍，传感器把 SDA 拉低，表示接受地址。'
          : last ? '第 9 拍，读取数据的主机释放 SDA，让它保持高电平，以 NACK 结束读取。'
            : '第 9 拍，SDA 没被拉低，主机收到地址 NACK。先核对地址格式、供电和连线。';
      pulse.setAttribute('aria-valuetext', `第 ${count} 拍`);
    }
    pulse.addEventListener('input', update);
    sample.addEventListener('change', update);
    update();
  }

  function arbitration(host) {
    const view = panel(host,
      `<label>发送场景 <select data-visual-control="pair">
        <option value="rival">A 0x123 · B 0x127</option>
        <option value="reverse">A 0x160 · B 0x140</option>
        <option value="equal">A 0x123 · B 0x123</option>
      </select></label><label>发送进度 <input type="range" min="1" max="11" value="1" data-visual-control="step"></label>
      ${button('next', '下一位')}${button('reset', '回到起点')}`,
      '标准 11 位数据帧，从 ID 的最高位开始比较。下方轨迹表示显性和隐性状态，省略位填充。');
    const ids = { rival: [0x123, 0x127], reverse: [0x160, 0x140], equal: [0x123, 0x123] };
    const pair = view.get('pair');
    const slider = view.get('step');
    const next = view.get('next');
    function update() {
      const frames = ids[pair.value].map(id => id.toString(2).padStart(11, '0').split(''));
      const index = Number(slider.value) - 1;
      const firstDifferent = frames[0].findIndex((bit, n) => bit !== frames[1][n]);
      const winner = firstDifferent === -1 ? -1 : frames[0][firstDifferent] === '0' ? 0 : 1;
      const loser = winner < 0 ? -1 : 1 - winner;
      const bus = frames[0].map((bit, n) => winner >= 0 && n > firstDifferent
        ? frames[winner][n] : bit === '0' || frames[1][n] === '0' ? '0' : '1');
      const labels = ['节点 A', '节点 B', '总线'];
      const colors = [blue, purple, green];
      const boxWidth = 45;
      const start = 130;
      const xAt = n => start + n * (boxWidth + 3);
      const steps = Array.from({ length: 11 }, (_, n) => word(xAt(n) + boxWidth / 2, 28, `ID${10 - n}`, {
        color: n === index ? gold : muted, size: 13,
      })).join('');
      const cells = [...frames, bus].map((bits, row) => {
        const y = 41 + row * 57;
        return word(18, y + 25, labels[row], { anchor: 'start', color: colors[row], bold: true })
          + bits.map((bit, n) => {
            const x = xAt(n);
            const unreached = n > index;
            const stopped = row === loser && n > firstDifferent && !unreached;
            const highlight = index === n;
            const deciding = n === firstDifferent && !unreached;
            return rect(x, y, boxWidth, 39, deciding ? gold : highlight ? colors[row] : border, bg, 5)
              + word(x + boxWidth / 2, y + 26, unreached ? '·' : stopped ? '—' : bit,
                { color: unreached || stopped ? muted : highlight || deciding ? gold : colors[row], size: 20, bold: true, mono: true });
          }).join('');
      }).join('');
      const end = xAt(10) + boxWidth;
      const refY = bit => bit === '1' ? 259 : 227;
      let trace = `M${start},${refY(bus[0])}`;
      for (let n = 0; n <= index; ++n) {
        trace += ` V${refY(bus[n])} H${n === 10 ? end : xAt(n + 1)}`;
      }
      const waveform = word(18, 232, '显性 0', { color: gold, anchor: 'start', size: 13 })
        + word(18, 263, '隐性 1', { color: muted, anchor: 'start', size: 13 })
        + line(start, 227, end, 227, border, 1, true) + line(start, 259, end, 259, border, 1, true)
        + `<path d="${trace}" fill="none" stroke="${green}" stroke-width="3"/>`;
      view.stage.innerHTML = svg('节点 A、节点 B 和总线的标识符位，以及总线显性与隐性状态变化', 279, steps + cells + waveform);
      if (winner < 0) {
        view.note.textContent = index === 10 ? '两个 ID 完全相同，ID 仲裁没有分出胜负。' : `第 ${index + 1} 位相同，A 和 B 都继续发送。`;
      } else if (index < firstDifferent) {
        view.note.textContent = `第 ${index + 1} 位相同，A 和 B 都继续发送。`;
      } else if (index === firstDifferent) {
        view.note.textContent = `${labels[winner]}发出显性 0，总线是 0。${labels[loser]}发出隐性 1 却读到 0，退出仲裁。`;
      } else {
        view.note.textContent = `${labels[winner]}继续发送。横线表示${labels[loser]}已经退出，不再驱动总线。`;
      }
      slider.setAttribute('aria-valuetext', `第 ${index + 1} 位，共 11 位`);
      next.disabled = index === 10;
    }
    slider.addEventListener('input', update);
    pair.addEventListener('change', () => { slider.value = '1'; update(); });
    next.addEventListener('click', () => { slider.stepUp(); update(); });
    view.get('reset').addEventListener('click', () => { slider.value = '1'; update(); });
    update();
  }

  function rtuTiming(host) {
    const view = panel(host,
      `<label>波特率 <select data-visual-control="baud"><option value="9600">9600</option>
        <option value="19200">19200</option><option value="38400">38400</option></select></label>
      <label>静默间隔 <input type="range" min="0" max="6" step="0.01" value="2" data-visual-control="gap"></label>
      ${button('short', '连续字符')}${button('bad', '帧内中断')}${button('frame', '完整帧间隔')}`,
      '示例为 8E1，每字符 11 位。大于 19200 baud 时，采用规范建议的 0.75 ms 和 1.75 ms。');
    const baud = view.get('baud');
    const slider = view.get('gap');
    const thresholds = () => {
      const speed = Number(baud.value);
      const ms = 11000 / speed;
      return speed > 19200 ? [0.75, 1.75] : [ms * 1.5, ms * 3.5];
    };
    function update() {
      const ms = Number(slider.value);
      const [t15, t35] = thresholds();
      const sameFrame = ms <= t15;
      const frameBoundary = ms >= t35;
      const status = frameBoundary ? green : sameFrame ? blue : red;
      const x = value => 130 + value * 79;
      const x15 = x(t15);
      const x35 = x(t35);
      const xGap = x(ms);
      const diagram = word(16, 23, '前一段', { anchor: 'start' })
        + word(xGap + 29, 23, '后续字节', { color: status, size: 13 })
        + rect(17, 37, 113, 35, purple, bg) + word(73, 60, '串口字节')
        + line(130, 55, xGap, 55, status, 3)
        + rect(xGap, 37, 57, 35, status, bg) + word(xGap + 29, 60, '字节', { color: status, size: 13 })
        + word(Math.max(175, Math.min(xGap - 4, 580)), 94, `${ms.toFixed(2)} ms 静默`, { color: status, bold: true, anchor: 'end' })
        + rect(x(0), 122, x15 - x(0), 15, 'none', blue, 0, 0.65)
        + rect(x15, 122, x35 - x15, 15, 'none', red, 0, 0.65)
        + rect(x35, 122, x(6) - x35, 15, 'none', green, 0, 0.65)
        + line(x15, 105, x15, 147, ink, 1, true) + line(x35, 105, x35, 147, ink, 1, true)
        + line(xGap, 106, xGap, 142, status, 3)
        + word(x15, 167, `t1.5 = ${t15.toFixed(2)} ms`, { color: muted, size: 13 })
        + word(x35, 189, `t3.5 = ${t35.toFixed(2)} ms`, { color: muted, size: 13 });
      view.stage.innerHTML = svg(`静默 ${ms.toFixed(2)} 毫秒，两个阈值分别为 ${t15.toFixed(2)} 和 ${t35.toFixed(2)} 毫秒`, 207, diagram);
      view.note.textContent = frameBoundary
        ? '静默达到 t3.5，可以划出帧边界。是否为有效帧仍需检查地址、长度和 CRC。'
        : sameFrame
          ? '静默未超过 t1.5，后续字节可以继续进入当前帧。'
          : '静默超过 t1.5，却未达到 t3.5。这次帧内断开不符合时序，接收器应丢弃不完整帧并等待重新同步。';
      slider.setAttribute('aria-valuetext', `${ms.toFixed(2)} 毫秒`);
    }
    const change = gap => { slider.value = gap.toFixed(2); update(); };
    baud.addEventListener('change', update);
    slider.addEventListener('input', update);
    view.get('short').addEventListener('click', () => { change(thresholds()[0] * 0.5); });
    view.get('bad').addEventListener('click', () => { const [lo, hi] = thresholds(); change((lo + hi) / 2); });
    view.get('frame').addEventListener('click', () => { change(thresholds()[1] + 0.25); });
    update();
  }

  function tcpReads(host) {
    const view = panel(host,
      `<label>每次读取的字节数 <select data-visual-control="pattern"><option value="split">2 + 5</option>
        <option value="grouped">7</option><option value="separate">4 + 3</option><option value="header">1 + 2 + 4</option>
      </select></label>${button('next', '读取下一批')}${button('reset', '重来')}`,
      '演示协议使用一个字节表示载荷长度。读取大小只影响到达节奏，协议边界由长度字段决定。');
    const stream = [3, 'a', 'b', 'c', 2, 'd', 'e'];
    const patterns = { split: [2, 5], grouped: [7], separate: [4, 3], header: [1, 2, 4] };
    const pattern = view.get('pattern');
    const next = view.get('next');
    let readCount = 0;
    function cell(value, x, y, color) {
      return rect(x, y, 39, 35, color) + word(x + 19.5, y + 23, value, { size: 17, color, mono: true, bold: true });
    }
    function update() {
      const batches = patterns[pattern.value];
      const consumed = batches.slice(0, readCount).reduce((sum, n) => sum + n, 0);
      const previous = consumed - (batches[readCount - 1] || 0);
      const remaining = stream.slice(0, consumed);
      const payloads = [];
      let decoded = 0;
      while (remaining.length && remaining.length >= remaining[0] + 1) {
        const length = remaining.shift();
        payloads.push(remaining.splice(0, length).join(''));
        decoded += length + 1;
      }
      const left = 164;
      const xAt = n => left + n * 48;
      let art = word(16, 37, '发送字节流', { anchor: 'start', bold: true })
        + word(16, 117, '接收缓冲', { anchor: 'start', bold: true })
        + word(16, 188, '已交付消息', { anchor: 'start', bold: true });
      art += stream.map((value, n) => cell(value, xAt(n), 14,
        n >= previous && n < consumed ? gold : n < consumed ? muted : typeof value === 'number' ? purple : blue)).join('');
      art += arrow(left + 12, 58, left + 12, 90, gold);
      art += word(left + 27, 75, readCount ? `第 ${readCount} 次读取 ${batches[readCount - 1]} 字节` : '等待第一次读取', { anchor: 'start', color: gold, size: 14 });
      art += remaining.length ? remaining.map((value, n) => cell(value, xAt(n), 94, typeof value === 'number' ? purple : blue)).join('')
        : word(left, 116, '空', { anchor: 'start', color: muted });
      art += arrow(left + 12, 137, left + 12, 164, green);
      art += word(left + 27, 151, '按长度字段解析', { anchor: 'start', color: green, size: 14 });
      art += payloads.length ? payloads.map((value, n) => rect(left + n * 125, 164, 110, 34, green) + word(left + 55 + n * 125, 187, value, { color: green, bold: true, mono: true })).join('')
        : word(left, 187, '等待完整消息', { anchor: 'start', color: muted });
      view.stage.innerHTML = svg(`读入 ${consumed} 字节，缓冲中 ${remaining.length} 字节，已交付 ${payloads.length} 条消息`, 214, art, 420);
      view.note.textContent = !readCount ? '先选择读法，再点「读取下一批」。紫色数字是消息头中的长度字段。'
        : remaining.length ? `已解析 ${decoded} 个字节，缓冲区保留 ${remaining.length} 个字节。当前消息还缺 ${remaining[0] + 1 - remaining.length} 个字节。`
          : `已交付 ${payloads.length} 条消息：${payloads.join('、')}。${readCount === batches.length ? '所有读法得到相同的两条消息。' : '缓冲区暂时为空，等待下一批。'}`;
      next.disabled = readCount === batches.length;
    }
    const reset = () => { readCount = 0; update(); };
    pattern.addEventListener('change', reset);
    view.get('reset').addEventListener('click', reset);
    next.addEventListener('click', () => { ++readCount; update(); });
    update();
  }

  function bleUpdates(host) {
    const view = panel(host,
      `<label>发送方式 <select data-visual-control="mode"><option value="notify">Notify</option>
      <option value="indicate">Indicate</option></select></label>
      ${button('subscription', '开启订阅')}${button('send', '发送特征值')}${button('confirm', '客户端确认')}${button('reset', '重置')}`,
      '图示为单个 ATT 承载。灯已点亮等业务结果应由应用层另外报告。');
    const mode = view.get('mode');
    const subscription = view.get('subscription');
    const send = view.get('send');
    const confirm = view.get('confirm');
    let enabled = false;
    let sent = 0;
    let pending = false;
    let feedback = '';
    function update() {
      const indicating = mode.value === 'indicate';
      let art = rect(42, 14, 190, 57, blue) + rect(448, 14, 190, 57, purple)
        + word(137, 38, 'MG24 设备', { color: blue, bold: true }) + word(137, 58, 'GATT Server', { color: muted, size: 13 })
        + word(543, 38, '手机', { color: purple, bold: true }) + word(543, 58, 'GATT Client', { color: muted, size: 13 })
        + line(137, 71, 137, 254, border, 2, true) + line(543, 71, 543, 254, border, 2, true);
      if (enabled) art += arrow(543, 110, 137, 110, purple) + word(340, 101, '写 CCCD 开启订阅', { color: purple });
      else art += word(340, 109, 'CCCD 未订阅', { color: muted });
      if (sent) art += arrow(137, 168, 543, 168, blue) + word(340, 158, `${indicating ? 'Indication' : 'Notification'}  值 #${sent}`, { color: blue, mono: true });
      else art += word(340, 167, '尚未发送特征值', { color: muted });
      if (indicating && sent) {
        if (pending) art += line(137, 225, 543, 225, gold, 1, true) + word(340, 214, '等待 ATT Confirmation', { color: gold });
        else art += arrow(543, 225, 137, 225, green) + word(340, 214, 'ATT Confirmation', { color: green });
      } else if (sent) art += word(340, 225, 'Notify 不需要 ATT 确认', { color: green });
      view.stage.innerHTML = svg(`${enabled ? '已订阅' : '未订阅'}，已发 ${sent} 个值${pending ? '，等待确认' : ''}`, 266, art, 390);
      subscription.textContent = enabled ? '关闭订阅' : '开启订阅';
      subscription.setAttribute('aria-pressed', String(enabled));
      confirm.disabled = !pending;
      view.note.textContent = feedback || '先模拟手机写入 CCCD，或直接点击发送观察未订阅时的结果。';
    }
    const reset = () => { enabled = false; sent = 0; pending = false; feedback = ''; update(); };
    mode.addEventListener('change', reset);
    view.get('reset').addEventListener('click', reset);
    subscription.addEventListener('click', () => {
      enabled = !enabled;
      feedback = enabled ? '订阅已开启，设备可以用当前方式发送。' : '已关闭订阅，后续发送会被拒绝。';
      update();
    });
    send.addEventListener('click', () => {
      if (!enabled) feedback = '客户端还没为所选方式开启订阅，这次没有发送。';
      else if (pending) feedback = '上一条 Indication 还在等确认，当前不能再发一条 Indication。';
      else {
        ++sent;
        pending = mode.value === 'indicate';
        feedback = pending ? 'Indication 已发送，请模拟客户端回送 ATT 确认。' : 'Notification 已发送，可以继续发送新的值。';
      }
      update();
    });
    confirm.addEventListener('click', () => { pending = false; feedback = '设备收到了 ATT 确认，可以发下一条 Indication。'; update(); });
    update();
  }

  window.practiceProtocolFigures = {
    '12': i2cAcknowledge,
    '23': bleUpdates,
    '49': arbitration,
    '55': rtuTiming,
    '61': tcpReads,
  };
})();
