'use strict';

(() => {
  const colors = {
    blue: 'var(--figure-blue, #61afef)',
    green: 'var(--figure-green, #98c379)',
    gold: 'var(--figure-gold, #e5c07b)',
    red: 'var(--figure-red, #e06c75)',
    purple: 'var(--figure-purple, #c678dd)',
  };

  function escape(value) {
    return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  }

  function text(x, y, value, { size = 14, fill = 'var(--ink)', align = 'start', weight = 500 } = {}) {
    return `<text x="${x}" y="${y}" text-anchor="${align}" font-size="${size}" font-weight="${weight}" fill="${fill}">${escape(value)}</text>`;
  }

  function box(x, y, width, height, border = 'var(--line)', fill = 'var(--bg)', opacity = 1) {
    return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="8" fill="${fill}" stroke="${border}" opacity="${opacity}"/>`;
  }

  function tinted(color, percentage = 12) {
    return `color-mix(in srgb, ${color} ${percentage}%, var(--paper))`;
  }

  function line(x1, y1, x2, y2, color, dashed = false) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2" ${dashed ? 'stroke-dasharray="5 4"' : ''}/>`;
  }

  function arrow(x1, y1, x2, y2, color, dashed = false) {
    const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    return line(x1, y1, x2, y2, color, dashed) + `<path d="M-7 -4 L0 0 L-7 4" transform="translate(${x2} ${y2}) rotate(${angle})" fill="none" stroke="${color}" stroke-width="2"/>`;
  }

  function art(height, label, shape) {
    return `<svg viewBox="0 0 620 ${height}" role="img" aria-label="${escape(label)}" style="display:block;width:100%;min-width:455px;font-family:system-ui,'Microsoft YaHei UI',sans-serif">${shape}</svg>`;
  }

  function valueBox(x, y, width, label, value, detail, color, selected = false) {
    const border = selected ? color : 'var(--line)';
    const fill = selected ? tinted(color) : 'var(--paper)';
    return box(x, y, width, 94, border, fill)
      + text(x + 13, y + 22, label, { fill: color, size: 13, weight: 700 })
      + text(x + 13, y + 53, value, { size: 20, weight: 700 })
      + text(x + 13, y + 76, detail, { fill: 'var(--muted)', size: 12 });
  }

  function timeline(host, { title, controlLabel = '演示步骤', modes, draw }) {
    host.innerHTML = `<h3>${escape(title)}</h3>
      <div class="figure-controls">
        ${modes.length > 1 ? `<label class="control">${escape(modes.label || '选择场景')}<select data-sys-mode>${modes.map(([label], index) => `<option value="${index}">${escape(label)}</option>`).join('')}</select></label>` : ''}
        <button type="button" class="button" data-sys-prev>上一步</button>
        <button type="button" class="button" data-sys-next>下一步</button>
        <label class="control">${escape(controlLabel)}<input type="range" min="0" step="1" aria-label="${escape(controlLabel)}" data-sys-range></label>
        <output class="figure-caption" data-sys-count></output>
      </div>
      <div class="figure-stage figure-scroll" data-sys-stage></div>
      <p class="figure-note" aria-live="polite" data-sys-note></p>`;

    const mode = host.querySelector('[data-sys-mode]');
    const range = host.querySelector('[data-sys-range]');
    const previous = host.querySelector('[data-sys-prev]');
    const next = host.querySelector('[data-sys-next]');
    const count = host.querySelector('[data-sys-count]');
    const stage = host.querySelector('[data-sys-stage]');
    const note = host.querySelector('[data-sys-note]');
    let step = 0;

    function update() {
      const modeIndex = Number(mode?.value || 0);
      const frames = modes[modeIndex][1];
      const frame = frames[step];
      range.max = frames.length - 1;
      range.value = step;
      range.setAttribute('aria-valuetext', `${step + 1} / ${frames.length}，${frame.title}`);
      previous.disabled = step === 0;
      next.disabled = step === frames.length - 1;
      count.textContent = `${step + 1} / ${frames.length}`;
      stage.innerHTML = draw(frame, step, frames, modeIndex);
      note.textContent = `${frame.title}。${frame.note}`;
    }

    mode?.addEventListener('change', () => { step = 0; update(); });
    range.addEventListener('input', () => { step = Number(range.value); update(); });
    previous.addEventListener('click', () => { --step; update(); });
    next.addEventListener('click', () => { ++step; update(); });
    update();
  }

  function race(host) {
    const common = { title: '初始值为 5', task: '—', irq: '—', count: 5, side: '', note: '任务和中断各执行一次 count++。完整执行两次时结果应该是 7。' };
    const unsafe = [
      common,
      { title: '任务读取共享计数', task: '读取 5', irq: '—', count: 5, side: 'task-read', note: '任务已经把 5 读进本地寄存器，还没有写回。' },
      { title: 'IRQ 在读写之间抢占', task: '暂停，保留 5', irq: '读取 5', count: 5, side: 'irq-read', note: 'ISR 看到的共享值还是 5，任务的本地寄存器也仍然是 5。' },
      { title: 'ISR 将 6 写回共享内存', task: '暂停，保留 5', irq: '5 + 1 = 6', count: 6, side: 'irq-write', note: '第一次写回完成。任务恢复后不会自动刷新已经读进寄存器的 5。' },
      { title: '任务用旧值再次写入 6', task: '5 + 1 = 6', irq: '执行完毕', count: 6, side: 'task-write', note: '两次写回都是 6，丢了一个计数。仅添加 volatile 不会让这三步合成一个不可分割的动作。' },
    ];
    const guarded = [
      common,
      { title: '任务屏蔽写入 IRQ 并读取计数', task: '读取 5', irq: '暂时屏蔽', count: 5, side: 'task-read', note: '示意只屏蔽访问同一计数器的写入 IRQ。' },
      { title: 'IRQ 到来，保持待处理', task: '本地仍为 5', irq: '等待放行', count: 5, side: '', note: '任务的读改写还没结束，ISR 此时不会修改这个值。' },
      { title: '任务写回 6，随后恢复中断', task: '5 + 1 = 6', irq: '可以执行', count: 6, side: 'task-write', note: '任务完整提交了自己的更新，随后恢复之前的中断屏蔽状态。' },
      { title: 'ISR 读到新值并写回 7', task: '执行完毕', irq: '6 + 1 = 7', count: 7, side: 'irq-write', note: '两次更新都计入了结果。这里的保护范围取决于平台和计数器的实际写入者。' },
    ];

    timeline(host, {
      title: '把 count++ 拆成读、加、写', modes: [['volatile，无同步', unsafe], ['用短临界区保护', guarded]],
      draw(frame, index, frames, mode) {
        const task = frame.side.startsWith('task');
        const irq = frame.side.startsWith('irq');
        const lost = mode === 0 && index === frames.length - 1;
        const activeColor = task ? colors.blue : colors.purple;
        const from = task ? 169 : 451;
        const to = task ? 225 : 395;
        const isRead = frame.side.endsWith('read');
        const counts = lost ? colors.red : colors.green;
        return art(145, frame.title,
          valueBox(9, 20, 160, '任务寄存器', frame.task, '任务上下文独有', colors.blue, task)
          + valueBox(225, 20, 170, '共享内存', frame.count, lost ? '期望 7，实际 6' : '全局 count', counts, Boolean(frame.side))
          + valueBox(451, 20, 160, 'ISR 寄存器', frame.irq, '中断上下文独有', colors.purple, irq)
          + (task || irq ? arrow(isRead ? to : from, 65, isRead ? from : to, 65, activeColor) : ''));
      },
    });
  }

  function priority(host) {
    const noInherit = [
      { title: 'L 获得互斥锁', cpu: 'L', owner: 'L', note: '低优先级 L 先进入临界区。' },
      { title: 'H 试图拿锁，发现 L 还持有', cpu: 'H', owner: 'L', note: 'H 在这一拍发起请求后阻塞。' },
      { title: 'M 抢占 L', cpu: 'M', owner: 'L', note: 'M 不用锁。它的优先级高于 L，运行时 L 无法继续走到解锁。' },
      { title: 'M 仍在运行，H 仍然等待', cpu: 'M', owner: 'L', note: '注意 H 等的是持锁的 L，但被不使用这把锁的 M 间接拖住了。' },
      { title: 'M 最后一拍', cpu: 'M', owner: 'L', note: 'H 的等待时间仍在增长。' },
      { title: 'L 恢复并释放锁', cpu: 'L', owner: 'L', note: '这拍结束时解锁，H 转回就绪。' },
      { title: 'H 拿锁继续执行', cpu: 'H', owner: 'H', note: '在这组示意中，H 从第 1 拍提出请求，到第 6 拍拿锁，差 5 拍。' },
    ];
    const inherit = [
      noInherit[0],
      { title: 'H 因锁阻塞，L 临时继承 H 的优先级', cpu: 'H', owner: 'L', note: 'H 在这一拍发起请求。继承只帮助持锁者尽快完成临界区。' },
      { title: 'L 临时高优先级运行并释放锁', cpu: 'L', owner: 'L', boosted: true, note: 'M 此时也就绪，但 L 继承了 H 的优先级，先完成临界区。' },
      { title: 'H 拿锁，L 恢复原优先级', cpu: 'H', owner: 'H', note: 'H 从第 1 拍提出请求，到第 3 拍拿锁，差 2 拍。' },
      { title: 'H 结束后，M 可以运行', cpu: 'M', owner: '—', note: '提高 L 的优先级是暂时的。M 的普通工作随后继续。' },
      { title: 'M 继续普通工作', cpu: 'M', owner: '—', note: '锁已经不影响 H。' },
      { title: 'M 完成普通工作', cpu: 'M', owner: '—', note: '示意时轴只比较这一种就绪顺序，实际等待时间仍取决于临界区和调度。' },
    ];
    const taskColors = { H: colors.red, M: colors.gold, L: colors.blue };

    timeline(host, {
      title: '高优先级任务为什么会被间接拖住', controlLabel: '调度时刻',
      modes: [['不开启优先级继承', noInherit], ['开启优先级继承', inherit]],
      draw(frame, index, frames, mode) {
        const x = 119;
        const width = 69;
        const acquire = mode === 0 ? 6 : 3;
        let shape = text(13, 22, '单核调度 · 时间向右', { size: 12, fill: 'var(--muted)' });
        for (const [row, task] of ['H', 'M', 'L'].entries()) {
          const y = 54 + 40 * row;
          const label = { H: 'H 高优先级', M: 'M 中优先级', L: 'L 低优先级' }[task];
          shape += text(13, y + 21, label, { fill: taskColors[task], size: 13, weight: 700 });
          for (const [time, cell] of frames.entries()) {
            const cx = x + time * width;
            const isRunning = cell.cpu === task;
            const waiting = task === 'H' && time > 1 && time < acquire;
            const highlight = index === time;
            const opacity = index < time ? 0.4 : 1;
            const color = isRunning ? taskColors[task] : waiting ? colors.gold : 'var(--line)';
            const fill = isRunning || waiting ? tinted(color, isRunning ? 22 : 8) : 'var(--paper)';
            const caption = isRunning ? cell.boosted ? '继承运行' : '运行' : waiting ? '等锁' : '·';
            shape += `<g opacity="${opacity}">` + box(cx, y, width - 5, 33, color, fill)
              + text(cx + (width - 5) / 2, y + 22, caption, { align: 'middle', size: 12, fill: isRunning || waiting ? color : 'var(--muted)', weight: highlight ? 750 : 500 }) + '</g>';
          }
        }
        for (let t = 0; t < frames.length; ++t) {
          shape += text(x + t * width + 32, 43, t, { align: 'middle', size: 12, weight: t === index ? 750 : 500,
            fill: t === index ? colors.blue : 'var(--muted)' });
        }
        shape += box(x + index * width - 2, 50, width - 1, 121, colors.blue, 'none');
        shape += text(13, 198, `本拍占用 CPU：${frame.cpu}　　本拍锁持有者：${frame.owner}　　H 申请到获得：${acquire - 1} 拍`, { size: 14, weight: 650 });
        return art(209, frame.title, shape);
      },
    });
  }

  function memory(host) {
    host.innerHTML = `<h3>修改、保存，再断电重启</h3>
      <div class="figure-controls">
        <button type="button" class="button" data-ram-edit>修改运行参数 +5</button>
        <button type="button" class="button" data-ram-save>保存至 Flash</button>
        <button type="button" class="button" data-ram-off>断电</button>
        <button type="button" class="button" data-ram-on>重新上电</button>
      </div>
      <div class="figure-stage figure-scroll" data-ram-stage></div>
      <p class="figure-note" aria-live="polite" data-ram-note></p>`;
    const buttons = Object.fromEntries(['edit', 'save', 'off', 'on'].map(action => [action, host.querySelector(`[data-ram-${action}]`)]));
    const stage = host.querySelector('[data-ram-stage]');
    const note = host.querySelector('[data-ram-note]');
    let flash = 20;
    let ram = 20;
    let action = 'on';
    let powered = true;

    function update() {
      const dirty = powered && ram !== flash;
      const ramColor = powered ? colors.blue : 'var(--muted)';
      buttons.edit.disabled = !powered;
      buttons.save.disabled = !dirty;
      buttons.off.disabled = !powered;
      buttons.on.disabled = powered;
      const caption = {
        edit: `RAM 已改为 ${ram}，Flash 仍为 ${flash}。现在断电，运行中的修改会丢失。`,
        save: `参数 ${flash} 已完成一次持久化保存。下次上电会读回这个值。此图只模拟保存成功后的状态。`,
        off: `掉电后 SRAM 工作副本消失。Flash 记录仍保留上次保存的 ${flash}。`,
        on: `上电后从 Flash 读取 ${flash}，复制到 RAM。试试只修改后直接断电，再与保存后断电对比。`,
      }[action];
      let shape = valueBox(15, 26, 233, 'Flash · 持久记录', `${flash} °C`, '掉电仍保留', colors.purple, action === 'save' || action === 'off')
        + valueBox(372, 26, 233, 'SRAM · 工作副本', powered ? `${ram} °C` : '—', powered ? dirty ? '有未保存的修改' : '当前运行值' : '已断电，数据不可用', ramColor, powered)
        + text(310, 44, action === 'save' ? '提交' : action === 'on' ? '载入' : '', { size: 12, align: 'middle', fill: 'var(--muted)' });
      if (action === 'on') shape += arrow(257, 72, 362, 72, colors.blue);
      if (action === 'save') shape += arrow(362, 72, 257, 72, colors.purple);
      if (action === 'edit' || action === 'off') shape += line(264, 72, 357, 72, 'var(--line)', true);
      shape += text(15, 150, powered ? '设备电源：开启' : '设备电源：关闭', { fill: powered ? colors.green : colors.gold, size: 13, weight: 700 });
      stage.innerHTML = art(163, caption, shape);
      note.textContent = caption;
    }

    buttons.edit.addEventListener('click', () => { ram += 5; action = 'edit'; update(); });
    buttons.save.addEventListener('click', () => { flash = ram; action = 'save'; update(); });
    buttons.off.addEventListener('click', () => { ram = null; powered = false; action = 'off'; update(); });
    buttons.on.addEventListener('click', () => { ram = flash; powered = true; action = 'on'; update(); });
    update();
  }

  function tlb(host) {
    const access = { title: 'CPU 访问一个虚拟地址', node: 'cpu', note: '示例把虚拟地址 0x4120 拆成虚拟页号 0x4 和页内偏移 0x120，假设页大小为 4 KiB。' };
    const hit = [access,
      { title: 'TLB 命中，访问权限有效', node: 'tlb', note: '页号 0x4 在 TLB 中已有到物理页框 0xB 的转换。' },
      { title: '使用转换结果访问 RAM', node: 'ram', note: '页框基址 0xB000 加上原来的页内偏移 0x120，得到物理地址 0xB120。' },
    ];
    const mapped = [access,
      { title: 'TLB 未命中', node: 'tlb', note: '没有缓存转换。未命中本身并不意味着发生缺页。' },
      { title: '页表中已有有效映射', node: 'table', note: '页表给出物理页框 0xB。转换可填入 TLB，访问继续。' },
      hit[2],
    ];
    const missing = [access, mapped[1],
      { title: '页表指示该页尚未驻留', node: 'table', note: '这是已合法映射的页，但目前没有对应的物理页框。CPU 触发异常，交给内核处理。' },
      { title: '内核处理缺页', node: 'fault', note: '此例为允许访问的按需分配，内核准备物理页框、更新页表，再让原访存指令重新执行。' },
      { title: '访问重试成功', node: 'ram', note: '现在映射已经有效，访问到物理地址 0xB120。未映射的非法地址不会沿这个成功分支继续。' },
    ];

    timeline(host, {
      title: '沿虚拟地址的转换路径走一遍', modes: [['TLB 命中', hit], ['未命中，页已在内存', mapped], ['未命中且需要缺页处理', missing]],
      draw(frame, index, frames, mode) {
        const nodes = {
          cpu: [12, 24, 'CPU', '0x4120'],
          tlb: [225, 24, 'TLB', mode === 0 ? '缓存 0x4 → 0xB' : '查找页号 0x4'],
          ram: [442, 24, 'RAM', frame.node === 'ram' ? '物理地址 0xB120' : '等待完成地址转换'],
          table: [225, 117, '页表', mode === 2 && frame.node !== 'ram' ? '尚未驻留' : '页框 0xB'],
          fault: [442, 117, '内核异常处理', '建立映射并重试'],
        };
        const current = frame.node;
        const passed = new Set(frames.slice(0, index + 1).map(item => item.node));
        let shape = '';
        const connect = (from, to, [x1, y1, x2, y2]) => {
          const visited = passed.has(from) && passed.has(to);
          return arrow(x1, y1, x2, y2, visited ? colors.blue : 'var(--line)', !visited);
        };
        shape += connect('cpu', 'tlb', [178, 51, 225, 51]);
        if (mode === 0) shape += connect('tlb', 'ram', [391, 51, 442, 51]);
        else {
          shape += connect('tlb', 'table', [308, 77, 308, 117]);
          if (mode === 1) shape += connect('table', 'ram', [391, 139, 442, 66]);
          else {
            shape += connect('table', 'fault', [391, 144, 442, 144]);
            shape += connect('fault', 'ram', [525, 117, 525, 77]);
          }
        }
        for (const [key, [x, y, label, value]] of Object.entries(nodes)) {
          if ((key === 'table' && mode === 0) || (key === 'fault' && mode !== 2)) continue;
          const color = key === 'fault' ? colors.gold : key === 'ram' ? colors.green : colors.blue;
          shape += box(x, y, 166, 53, current === key ? color : 'var(--line)', current === key ? tinted(color, 18) : 'var(--paper)')
            + text(x + 11, y + 20, label, { size: 13, fill: passed.has(key) ? color : 'var(--muted)', weight: 700 })
            + text(x + 11, y + 40, value, { size: 13, fill: passed.has(key) ? 'var(--ink)' : 'var(--muted)' });
        }
        return art(mode === 0 ? 103 : 185, frame.title, shape);
      },
    });
  }

  function dma(host) {
    const begin = { title: 'CPU 已缓存旧值', cpu: '—', cache: '0x11', ram: '0x11', link: '', note: '这是非硬件一致性 D-Cache 的简化示意。RAM 和缓存起初都存着旧字节。' };
    const received = { title: 'DMA 把新字节写进 RAM', cpu: '—', cache: '0x11', ram: '0x22', link: 'dma', note: 'DMA 改的是内存；CPU 缓存里的 0x11 不会因为这个写入自动消失。' };
    const readStale = [begin, received,
      { title: 'CPU 读中缓存，看到旧值', cpu: '0x11', cache: '0x11', ram: '0x22', link: 'stale', note: 'CPU 命中了仍有效的缓存行。现在 CPU 读到 0x11，内存的实际值是 0x22。' },
    ];
    const invalidate = [begin, received,
      { title: '驱动使接收缓冲的缓存行无效', cpu: '—', cache: '无效', ram: '0x22', link: '', note: '示意缓冲区独占缓存行，DMA 已经完成，接收前也已按目标平台规范处理缓存状态。' },
      { title: 'CPU 读 RAM，并填充缓存', cpu: '0x22', cache: '0x22', ram: '0x22', link: 'fresh', note: '缓存未命中后重新从内存读入，CPU 拿到 0x22。具体维护时机和对齐要求以目标芯片和驱动为准。' },
    ];

    timeline(host, {
      title: '同一个地址，CPU 和 DMA 看到的值', modes: [['读取前不维护缓存', readStale], ['DMA 完成后按要求失效接收缓存', invalidate]],
      draw(frame) {
        const cacheColor = frame.link === 'stale' ? colors.red : colors.purple;
        let shape = valueBox(13, 69, 147, 'CPU 读取结果', frame.cpu, '应用程序看到的值', colors.blue, frame.cpu !== '—')
          + valueBox(235, 69, 147, 'D-Cache 缓存行', frame.cache, 'CPU 优先查找', cacheColor, frame.link === 'stale' || frame.link === 'fresh')
          + valueBox(457, 69, 147, 'RAM 缓冲区', frame.ram, 'DMA 直接访问', colors.green, frame.link === 'dma' || frame.link === 'fresh')
          + text(531, 25, 'DMA', { align: 'middle', size: 14, fill: colors.gold, weight: 750 });
        shape += arrow(531, 32, 531, 63, frame.link === 'dma' ? colors.gold : 'var(--line)', frame.link !== 'dma');
        if (frame.link === 'fresh') shape += arrow(449, 114, 390, 114, colors.green);
        if (frame.link === 'fresh' || frame.link === 'stale') shape += arrow(227, 114, 168, 114, cacheColor);
        return art(177, frame.title, shape);
      },
    });
  }

  function epoll(host) {
    const initial = { title: '接收缓冲为空', count: 0, signal: '—', note: '设想一个非阻塞 socket。下一步到达八字节，应用第一次只读三个。' };
    const ready = { title: '数据到达，产生可读通知', count: 8, signal: '可读', note: '缓冲区由空变为有数据，LT 和 ET 在这个场景里都能通知。' };
    const partial = { title: '应用只取走前三个字节', count: 5, signal: '—', note: '缓冲区还剩五个字节，描述符仍然可读。' };
    const readAll = { title: '继续读取，直到暂时无数据', count: 0, signal: 'EAGAIN', note: '把已有字节取完后再等待。对于非阻塞 socket，这一路读到 EAGAIN 表示目前没有更多字节。' };
    const lt = [initial, ready, partial,
      { title: 'LT 再次报告可读', count: 5, signal: '可读', note: '只要仍处于可读状态，后续等待就可以再次报告可读。' }, readAll];
    const et = [initial, ready, partial,
      { title: 'ET 可能没有新的可读通知', count: 5, signal: '无新通知', note: '这里没有新的数据到达，也没有新的就绪变化。五个字节仍在队列里。实际代码应在第一次通知后继续读空。' }, readAll];

    timeline(host, {
      title: '一次只读了三个字节，下一次会通知吗？', modes: [['LT · 水平触发', lt], ['ET · 边缘触发', et]],
      draw(frame, index) {
        let shape = text(14, 24, 'socket 接收缓冲', { fill: 'var(--muted)', size: 13 });
        const data = 'ABCDEFGH';
        const hasData = index > 0 && index < 4;
        const consumed = index >= 2 ? 8 - frame.count : 0;
        for (let position = 0; position < data.length; ++position) {
          const x = 14 + position * 54;
          const full = hasData && position >= consumed;
          const label = full ? data[position] : '·';
          shape += box(x, 36, 47, 48, full ? colors.blue : 'var(--line)', full ? tinted(colors.blue, 18) : 'var(--paper)')
            + text(x + 23.5, 67, label, { align: 'middle', weight: 750, size: 19, fill: full ? colors.blue : 'var(--muted)' });
        }
        const signal = frame.signal;
        const active = signal === '可读';
        const notifyColor = active ? colors.green : signal === '无新通知' ? colors.gold : 'var(--muted)';
        shape += box(454, 36, 149, 48, notifyColor, tinted(notifyColor, 12));
        shape += text(528, 66, signal, { align: 'middle', size: 15, weight: 750, fill: notifyColor });
        shape += text(528, 24, '等待结果 / 状态', { align: 'middle', fill: 'var(--muted)', size: 13 });
        shape += text(14, 113, `还有 ${frame.count} 字节可读`, { size: 14, weight: 750 });
        return art(127, frame.title, shape);
      },
    });
  }

  function deadlock(host) {
    const initial = { title: '两把锁都空闲', owners: ['', ''], pending: {}, note: '锁可一次由一个线程持有。观察线程各自的请求方向和锁的持有方向。' };
    const aHasOne = { title: '线程 A 获得锁 1', owners: ['A', ''], pending: {}, note: '锁 1 指向 A，表示 A 是它的持有者。线程 A 执行到需要第二把锁之前，可以被 B 抢占。' };
    const differentOrder = [initial, aHasOne,
      { title: '线程 B 获得锁 2', owners: ['A', 'B'], pending: {}, note: 'B 先申请锁 2，也成功了。现在两个线程各持一把锁。' },
      { title: '线程 A 请求锁 2', owners: ['A', 'B'], pending: { A: 2 }, note: '虚线表示线程正在等锁。A 还持有锁 1，只能等 B 释放锁 2。' },
      { title: '线程 B 请求锁 1，形成循环等待', owners: ['A', 'B'], pending: { A: 2, B: 1 }, cycle: true, note: 'B 在等 A，A 也在等 B。只要双方都坚持先拿齐锁再释放，这个状态就不能靠线程自行前进。' },
    ];
    const sameOrder = [initial, aHasOne,
      { title: '线程 B 先请求锁 1', owners: ['A', ''], pending: { B: 1 }, note: 'B 在等待 A，但 B 手里什么锁都没有。A 不会为 B 持有的锁停下来。' },
      { title: '线程 A 获得空闲的锁 2', owners: ['A', 'A'], pending: { B: 1 }, note: '线程 A 已经集齐所需的锁，可以完成工作后释放两把锁。' },
      { title: 'A 完成，B 可以获得两把锁', owners: ['B', 'B'], pending: {}, note: '都先取锁 1 再取锁 2，等待链没有闭环。在这个示例里，A 和 B 都能完成。' },
    ];

    timeline(host, {
      title: '顺着箭头追踪谁持锁、谁等锁',
      modes: [['A、B 加锁顺序相反', differentOrder], ['两者都按锁 1、锁 2 的顺序', sameOrder]],
      draw(frame) {
        const edge = frame.cycle ? colors.red : colors.gold;
        let shape = '';
        for (const [index, owner] of frame.owners.entries()) {
          const x = index === 0 ? 15 : 383;
          const ownerColor = owner === 'A' ? colors.blue : colors.purple;
          shape += valueBox(x, 12, 222, `锁 ${index + 1}`, owner ? `由 ${owner} 持有` : '空闲', '互斥资源', owner ? ownerColor : colors.green, Boolean(owner));
        }
        for (const [index, task] of ['A', 'B'].entries()) {
          const x = index === 0 ? 15 : 383;
          const color = task === 'A' ? colors.blue : colors.purple;
          const waiting = frame.pending[task];
          const count = frame.owners.filter(owner => owner === task).length;
          shape += valueBox(x, 198, 222, `线程 ${task}`, waiting ? `等待锁 ${waiting}` : count ? '可继续执行' : '尚未持锁', `持有资源：${count} 把`, color, Boolean(waiting) || count > 0);
        }
        for (const [index, owner] of frame.owners.entries()) {
          if (owner) {
            const x = index === 0 ? 120 : 490;
            const target = owner === 'A' ? 110 : 510;
            shape += arrow(x, 111, target, 193, owner === 'A' ? colors.blue : colors.purple);
          }
        }
        for (const [task, lock] of Object.entries(frame.pending)) {
          const source = task === 'A' ? 197 : 429;
          const target = lock === 1 ? 197 : 429;
          shape += arrow(source, 193, target, 111, edge, true);
        }
        shape += text(16, 320, '实线：锁已被持有　虚线：线程等待锁', { size: 13, fill: 'var(--muted)' });
        if (frame.cycle) shape += text(604, 320, '形成循环等待', { align: 'end', size: 13, fill: colors.red, weight: 750 });
        return art(334, frame.title, shape);
      },
    });
  }

  function polling(host) {
    const initial = { ready: 0, plain: '—', qualified: '—', reads: 0, outcome: '还没读取寄存器' };
    let state = { ...initial };
    host.innerHTML = `<h3>UART 就绪位轮询</h3>
      <div class="figure-controls">
        <button type="button" class="button" data-poll="cpu">执行一次循环判断</button>
        <button type="button" class="button" data-poll="uart">UART 收到字节</button>
        <button type="button" class="button" data-poll="reset">重置</button>
      </div><div class="figure-stage figure-scroll" data-poll-stage></div>
      <p class="figure-note" data-poll-note aria-live="polite"></p>`;
    const stage = host.querySelector('[data-poll-stage]');
    const note = host.querySelector('[data-poll-note]');
    const received = host.querySelector('[data-poll="uart"]');

    function refresh() {
      const plainDone = state.plain === 1;
      const qualifiedDone = state.qualified === 1;
      received.disabled = state.ready === 1;
      host.querySelector('[data-poll="cpu"]').disabled = plainDone && qualifiedDone;
      stage.innerHTML = art(145, 'UART 实际就绪位与两种 CPU 读取结果',
        valueBox(9, 22, 170, 'UART 硬件', state.ready, '状态寄存器 bit 0', colors.purple, state.ready === 1) +
        valueBox(225, 22, 172, '普通读取', state.plain, plainDone ? '退出等待' : '读取结果', colors.gold) +
        valueBox(444, 22, 167, 'volatile 读取', state.qualified, qualifiedDone ? '退出等待' : '读取结果', colors.blue, qualifiedDone) +
        (state.reads === 1 ? arrow(179, 65, 224, 65, colors.gold) : '') +
        (state.reads > 0 ? line(95, 116, 95, 130, colors.blue, true) + line(95, 130, 528, 130, colors.blue, true) +
          arrow(528, 130, 528, 116, colors.blue, true) : ''));
      note.textContent = state.outcome;
    }

    host.querySelector('[data-poll="cpu"]').addEventListener('click', () => {
      if (state.reads === 0) state.plain = state.ready;
      state.qualified = state.ready;
      state.reads++;
      state.outcome = state.plain === 0 && state.qualified === 1
        ? '普通写法继续判断第一次读到的 0。volatile 写法读到现在的 1 并退出。'
        : state.ready ? '第一次读取时就绪位已是 1，两种写法都退出。重置后先读 0，再触发 UART 到达试试。'
          : '目前两边看到的都是 0。让 UART 收到字节，再执行一次循环判断。';
      refresh();
    });
    received.addEventListener('click', () => {
      state.ready = 1;
      state.outcome = 'UART 已把就绪位从 0 改成 1。CPU 在下面一次循环判断时才会观察到。';
      refresh();
    });
    host.querySelector('[data-poll="reset"]').addEventListener('click', () => {
      state = { ...initial };
      refresh();
    });
    refresh();
  }

  function volatileFigure(host) {
    host.innerHTML = `<div class="figure-controls" role="group" aria-label="选择 volatile 演示">
      <button type="button" class="button" data-volatile-view="polling">串口轮询</button>
      <button type="button" class="button" data-volatile-view="race">中断计数</button>
    </div><div class="figure-host" data-volatile-stage></div>`;
    const stage = host.querySelector('[data-volatile-stage]');
    const buttons = [...host.querySelectorAll('[data-volatile-view]')];
    function choose(view) {
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.volatileView === view)));
      (view === 'polling' ? polling : race)(stage);
    }
    buttons.forEach(button => button.addEventListener('click', () => choose(button.dataset.volatileView)));
    choose('polling');
  }

  window.practiceSystemFigures = { '01': volatileFigure, '14': dma, '17': priority, '37': epoll, '42': memory, '48': tlb, '69': deadlock };
})();
