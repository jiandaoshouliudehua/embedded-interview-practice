window.practiceContent = {
  "programming": [
    {
      "id": "01",
      "title": "有界字符串长度",
      "level": "简单",
      "topic": "C 字符串与内存",
      "tags": "数组 · 字符串",
      "body": "## 题目描述\n\n实现 `size_t bounded_strlen(const char *s, size_t max)`。在最多 `max` 个可读字节中找到第一个 `\\0`，返回它的下标；找不到时返回 `max`。`max == 0` 时允许 `s == NULL`，其余情况由调用者保证指针指向至少 `max` 个可读字节，或在此之前已有结尾。\n\n## 示例 1\n\n**输入**\n\n```text\ns = ['a', 'b', 'c', 'd'], max = 4\n```\n\n**输出**\n\n```text\n4\n```\n\n检查完允许读取的 4 个字节，仍未遇到 `\\0`。\n\n## 示例 2\n\n**输入**\n\n```text\ns = ['a', '\\0', 'b'], max = 3\n```\n\n**输出**\n\n```text\n1\n```\n\n第一个 `\\0` 在下标 1，函数返回 1。\n\n## 约束\n\n`max == 0` 时允许空指针。读取到 `\\0` 或读完 `max` 个字节后停止。\n\n## C 接口\n\n```c\n#include <stddef.h>\n\nsize_t bounded_strlen(const char *s, size_t max);\n```\n\n## 更多自测用例\n\n`(\"abc\", 4) → 3`，`(\"abc\", 2) → 2`，`(NULL, 0) → 0`，`({'a','b','c','d'}, 4) → 4`。\n\n<details>\n<summary>面试追问</summary>\n\n能否通过 `len == max` 判断 `s[max]` 是不是 `\\0`？为什么？\n\n</details>",
      "starter": "#include <stddef.h>\n\nsize_t bounded_strlen(const char *s, size_t max);",
      "cases": "// CASE Ordinary and truncated strings\nassert(bounded_strlen(\"abc\", 4) == 3);\nassert(bounded_strlen(\"abc\", 2) == 2);\nassert(bounded_strlen(\"\", 1) == 0);\n// CASE No terminator and zero capacity\nconst char bytes[] = {'a', 'b', 'c', 'd'};\nassert(bounded_strlen(bytes, sizeof bytes) == sizeof bytes);\nassert(bounded_strlen(NULL, 0) == 0);\n",
      "explanation": "## 解题思路\n\n先检查 `len < max` 再读取 `s[len]`。每次循环开始时，前 `len` 个字节已经确定都不是结束符。\n\n## 手推一遍\n\n`s = ['a','b','c','d'], max = 4` 时依次读下标 0、1、2、3。下标变成 4 后左边条件为假，右边不会求值，直接返回 4。\n\n## 复盘检查\n\n时间 O(min(首个结束符位置 + 1, max))，空间 O(1)。试把两个条件交换，解释 `bounded_strlen(NULL, 0)` 为什么会出错。",
      "solution": "#include <stddef.h>\n\nsize_t bounded_strlen(const char *s, size_t max);\n\nsize_t bounded_strlen(const char *s, size_t max)\n{\n    size_t len = 0;\n    while (len < max && s[len] != '\\0') {\n        ++len;\n    }\n    return len;\n}"
    },
    {
      "id": "02",
      "title": "反转字节区间",
      "level": "简单",
      "topic": "C 字符串与内存",
      "tags": "数组 · 双指针",
      "body": "## 题目描述\n\n实现 `void reverse_bytes(uint8_t *buf, size_t len)`，原地反转恰好 `len` 个字节。`len == 0` 时允许空指针，其他情况下缓冲区可写。数据中可以包含零字节。\n\n## 示例\n\n**输入**\n\n```text\nbuf = [0x11, 0x00, 0x22], len = 3\n```\n\n**输出**\n\n```text\nbuf = [0x22, 0x00, 0x11]\n```\n\n`0x00` 是数组中的一个字节，和其他元素一起参与反转。\n\n## 约束\n\n原地修改；长度为 0 时允许空指针。\n\n## C 接口\n\n```c\n#include <stddef.h>\n#include <stdint.h>\n\nvoid reverse_bytes(uint8_t *buf, size_t len);\n```\n\n## 更多自测用例\n\n`{0x11,0x00,0x22} → {0x22,0x00,0x11}`。再测长度 0、1 和 4。\n\n<details>\n<summary>面试追问</summary>\n\n怎样写循环边界，能避免无符号长度为 0 时计算 `len - 1`？\n\n</details>",
      "starter": "#include <stddef.h>\n#include <stdint.h>\n\nvoid reverse_bytes(uint8_t *buf, size_t len);",
      "cases": "#include <string.h>\n// CASE Even and odd lengths\nuint8_t odd[] = {0x11, 0, 0x22};\nconst uint8_t reversed[] = {0x22, 0, 0x11};\nreverse_bytes(odd, sizeof odd);\nassert(memcmp(odd, reversed, sizeof odd) == 0);\nuint8_t even[] = {1, 2, 3, 4};\nreverse_bytes(even, sizeof even);\nassert(even[0] == 4 && even[1] == 3 && even[2] == 2 && even[3] == 1);\n// CASE Empty and singleton\nuint8_t only = 9;\nreverse_bytes(NULL, 0);\nreverse_bytes(&only, 1);\nassert(only == 9);\n",
      "explanation": "## 解题思路\n\n每次交换左侧第 `left` 个字节与右侧对称字节，只走半个数组。\n\n## 手推一遍\n\n`[11,00,22]` 只交换下标 0 和 2。中间的 `00` 保留在原位；长度 0 时循环体也不会计算 `len - 1`。\n\n## 复盘检查\n\n时间 O(n)，空间 O(1)。试手画长度 4 时两次交换的下标。",
      "solution": "#include <stddef.h>\n#include <stdint.h>\n\nvoid reverse_bytes(uint8_t *buf, size_t len);\n\nvoid reverse_bytes(uint8_t *buf, size_t len)\n{\n    for (size_t left = 0; left < len / 2; ++left) {\n        size_t right = len - 1 - left;\n        uint8_t byte = buf[left];\n        buf[left] = buf[right];\n        buf[right] = byte;\n    }\n}"
    },
    {
      "id": "03",
      "title": "支持重叠的内存移动",
      "level": "中等",
      "topic": "C 字符串与内存",
      "tags": "数组 · 内存拷贝",
      "body": "## 题目描述\n\n**最终结果看两项。** 函数返回 `true` 或 `false`，测试再检查调用后的数组 `buf`。成功时，把复制结果直接写回 `buf` 并返回 `true`。越界时，返回 `false`，`buf` 保持原样。**不需要 `printf`，也不需要返回新数组。**\n\n例如 `buf` 一开始是 `ABCDE`，调用 `move_bytes(buf, 5, 1, 0, 4)` 后，测试应看到 **返回值为 `true`，`buf` 的内容为 `AABCD`**。\n\n在同一个字节数组中，把从 `src` 开始的 `len` 个字节复制到从 `dst` 开始的位置。**目标区间要得到调用前的源字节。** 即使两个区间重叠，每个 `buf[dst + i]`（`0 <= i < len`）也必须等于调用前的 `buf[src + i]`。只写目标区间，目标区间以外的字节原样保留。\n\n参数按 `(buf, cap, dst, src, len)` 的顺序传入。两个下标都从 0 开始。\n\n| 参数 | 含义 |\n| --- | --- |\n| `buf` | 包含源和目标的同一个字节数组 |\n| `cap` | 本次调用允许访问的字节数。下标 `i` 可访问的条件是 `0 <= i < cap` |\n| `dst` | 目标起始下标 |\n| `src` | 源起始下标 |\n| `len` | 要复制的字节数 |\n\n两个区间都合法时返回 `true`。任一区间越界时返回 `false`，整个数组保持调用前的内容。即使 `src == dst`，也要先判断区间是否合法。对于合法的同址复制，数组保持原样。\n\n## 示例\n\n**输入**\n\n```text\nbuf = ['A', 'B', 'C', 'D', 'E'], cap = 5\ndst = 1, src = 0, len = 4\n```\n\n**返回值和调用后的数组**\n\n```text\n返回值：true\n调用后的 buf：['A', 'A', 'B', 'C', 'D']\n```\n\n调用前，源区间下标 0–3 是 `ABCD`。调用后，目标区间下标 1–4 必须依次是 `ABCD`，目标区间以外的下标 0 仍是 `A`。两段区间在下标 1–3 重叠，所以这些位置允许被覆盖。\n\n## 示例 2：目标越界\n\n**输入**\n\n```text\nbuf = ['A', 'B', 'C', 'D', 'E'], cap = 5\ndst = 4, src = 0, len = 2\n```\n\n**返回值和调用后的数组**\n\n```text\n返回值：false\n调用后的 buf：['A', 'B', 'C', 'D', 'E']\n```\n\n目标需要下标 4 和 5，但最后一个可访问下标是 4。返回前连下标 4 也不能写。\n\n## 约束\n\n当 `len > 0` 时，源和目标覆盖的所有下标都必须小于 `cap`。调用方保证 `buf` 指向至少 `cap` 个可读写字节。\n\n当 `len == 0` 时，不访问 `buf`，允许传入 `NULL`。此时只检查两个起始下标是否都小于或等于 `cap`，例如 `cap = 5, src = 5, dst = 5` 返回 `true`，其中一个下标为 6 则返回 `false`。\n\n在原数组内完成，使用 O(1) 额外空间。请自己实现字节复制，不调用 `memcpy`、`memmove` 等库复制函数。数组可以包含任意字节，`0x00` 也照常复制。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n\nbool move_bytes(uint8_t *buf, size_t cap, size_t dst, size_t src, size_t len);\n```\n\n## 更多自测用例\n\n以下各行独立测试，初始数组均为 `ABCDE`，数组容量为 5。\n\n| dst | src | len | 返回值 | 调用后 |\n| --- | --- | --- | --- | --- |\n| 0 | 1 | 4 | true | BCDEE |\n| 4 | 0 | 1 | true | ABCDA |\n| 1 | 1 | 3 | true | ABCDE |\n| 5 | 5 | 0 | true | ABCDE |\n| 5 | 5 | 1 | false | ABCDE |\n| 0 | 4 | 2 | false | ABCDE |\n| SIZE_MAX | 0 | 2 | false | ABCDE |\n\n<details>\n<summary>面试追问</summary>\n\n为什么直接检查 `dst + len <= cap` 可能放过越界？\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n\nbool move_bytes(uint8_t *buf, size_t cap, size_t dst, size_t src, size_t len);",
      "cases": "#include <string.h>\n// CASE Overlap in both directions\nuint8_t a[] = \"ABCDE\", b[] = \"ABCDE\";\nassert(move_bytes(a, 5, 1, 0, 4));\nassert(memcmp(a, \"AABCD\", 5) == 0);\nassert(move_bytes(b, 5, 0, 1, 4));\nassert(memcmp(b, \"BCDEE\", 5) == 0);\n// CASE Same address, empty range and invalid bounds\nuint8_t a[] = \"ABCDE\";\nassert(move_bytes(a, 5, 1, 1, 3));\nassert(move_bytes(a, 5, 5, 5, 0));\nassert(!move_bytes(a, 5, SIZE_MAX, 1, 2));\nassert(!move_bytes(a, 5, 1, 4, 2));\nassert(memcmp(a, \"ABCDE\", 5) == 0);\n// CASE Exact capacity, binary bytes and untouched positions\nuint8_t a[] = {0x80, 0x00, 0xFF, 0x55, 0xAA};\nconst uint8_t expected[] = {0x80, 0x00, 0xFF, 0x00, 0xFF};\nassert(move_bytes(a, 5, 3, 1, 2));\nassert(memcmp(a, expected, sizeof a) == 0);\n// CASE Empty ranges and invalid destination leave input untouched\nuint8_t a[] = \"ABCDE\";\nassert(move_bytes(NULL, 0, 0, 0, 0));\nassert(move_bytes(NULL, 5, 5, 0, 0));\nassert(!move_bytes(NULL, 5, 0, 6, 0));\nassert(!move_bytes(a, 5, 4, 0, 2));\nassert(!move_bytes(a, 5, 5, 5, 1));\nassert(memcmp(a, \"ABCDE\", 5) == 0);\n",
      "explanation": "## 解题思路\n\n先验证整个源区间和目标区间，再写任何字节。对每个起始下标 `offset`，先检查 `offset <= cap`，再用 `len <= cap - offset` 判断剩余空间是否够。这样不会因为先计算 `offset + len` 而发生无符号回绕。若起始下标刚好等于 `cap`，剩余空间是 0，所以只有空区间合法。\n\n复制时要保护还没读到的源字节。目标起点大于源起点时，从高下标往低下标复制。目标起点小于源起点时，从低下标往高下标复制。同址可以直接成功，也可以像参考实现一样把每个字节写回原位。\n\n## 手推一遍\n\n`ABCDE` 的 0–3 复制到 1–4。如果先从下标 0 读 A 并写到下标 1，就会提前覆盖 B，下一步只能读到 A。因此从末尾开始，依次得到 `ABCDD → ABCCD → ABBCD → AABCD`。反过来把 1–4 复制到 0–3 时，从 B 开始向左侧落笔，结果是 `BCDEE`。\n\n## 复盘检查\n\n时间 O(len)，空间 O(1)。试先正向搬一遍重叠案例，找出最先被提前覆盖的字节。",
      "solution": "#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n\nbool move_bytes(uint8_t *buf, size_t cap, size_t dst, size_t src, size_t len);\n\nbool move_bytes(uint8_t *buf, size_t cap, size_t dst, size_t src, size_t len)\n{\n    if (dst > cap || src > cap || len > cap - dst || len > cap - src) {\n        return false;\n    }\n    if (dst > src) {\n        for (size_t i = len; i > 0; --i) {\n            buf[dst + i - 1] = buf[src + i - 1];\n        }\n    } else {\n        for (size_t i = 0; i < len; ++i) {\n            buf[dst + i] = buf[src + i];\n        }\n    }\n    return true;\n}"
    },
    {
      "id": "04",
      "title": "十进制整数解析",
      "level": "中等",
      "topic": "C 字符串与内存",
      "tags": "字符串 · 溢出",
      "body": "## 题目描述\n\n将以 `\\0` 结尾的十进制字符串转换为 `int32_t`。允许开头出现一个 `+` 或 `-`，之后至少一个 ASCII 数字，拒绝空白和其他字符。用返回值报告成功或失败，失败时保留输出参数原值。输入和输出指针有效。禁用库里的字符串转整数函数。\n\n## 示例\n\n**输入**\n\n```text\ns = \"-2147483648\"\n```\n\n**输出**\n\n```text\ntrue, value = -2147483648\n```\n\n这是 `int32_t` 的最小值，属于合法输入。\n\n## 约束\n\n可选正负号后至少有一个 ASCII 数字；失败时不写入 `out`；禁止调用库转换函数。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stdint.h>\n\nbool parse_int32(const char *s, int32_t *out);\n```\n\n## 更多自测用例\n\n`\"0\"`、`\"-0\"`、`\"+17\"`、`\"2147483647\"`、`\"-2147483648\"` 成功。`\"\"`、`\"+\"`、`\" 1\"`、`\"12x\"`、`\"2147483648\"`、`\"-2147483649\"` 失败。\n\n<details>\n<summary>面试追问</summary>\n\n怎样在乘 10 和累加之前判断溢出？最小负数为什么值得单独测？\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stdint.h>\n\nbool parse_int32(const char *s, int32_t *out);",
      "cases": "// CASE Signed limits and valid decimal\nint32_t value = 7;\nassert(parse_int32(\"-2147483648\", &value) && value == INT32_MIN);\nassert(parse_int32(\"2147483647\", &value) && value == INT32_MAX);\nassert(parse_int32(\"+0017\", &value) && value == 17);\nassert(parse_int32(\"-0\", &value) && value == 0);\n// CASE Reject malformed input and overflow\nconst char *bad[] = {\"\", \"+\", \"-\", \" 1\", \"12x\", \"2147483648\", \"-2147483649\"};\nint32_t value = 34;\nfor (size_t i = 0; i < sizeof bad / sizeof bad[0]; ++i) {\n    assert(!parse_int32(bad[i], &value));\n    assert(value == 34);\n}\n",
      "explanation": "## 解题思路\n\n用 `uint32_t` 暂存绝对值，负数多允许一个值 `2147483648`。每次累加前检查乘 10 再加 digit 会不会超过范围。\n\n## 手推一遍\n\n输入 `2147483648` 时，前缀为 `214748364`，最后一位为 8。正数上限减 8 再除以 10 得到 `214748363`，因此在累加前拒绝。\n\n## 复盘检查\n\n时间 O(n)，空间 O(1)。把 `-2147483648`、`+` 和 `12x` 放一起验证，失败时输出保留原值。",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\nbool parse_int32(const char *s, int32_t *out);\n\nbool parse_int32(const char *s, int32_t *out)\n{\n    bool negative = *s == '-';\n    if (*s == '+' || *s == '-') {\n        ++s;\n    }\n    if (*s == '\\0') {\n        return false;\n    }\n    uint32_t limit = (uint32_t)INT32_MAX + (negative ? 1u : 0u);\n    uint32_t magnitude = 0;\n    for (; *s != '\\0'; ++s) {\n        if (*s < '0' || *s > '9') {\n            return false;\n        }\n        uint32_t digit = (uint32_t)(*s - '0');\n        if (magnitude > (limit - digit) / 10u) {\n            return false;\n        }\n        magnitude = magnitude * 10u + digit;\n    }\n    if (negative && magnitude == limit) {\n        *out = INT32_MIN;\n    } else {\n        *out = negative ? -(int32_t)magnitude : (int32_t)magnitude;\n    }\n    return true;\n}"
    },
    {
      "id": "05",
      "title": "位域更新",
      "level": "中等",
      "topic": "位操作与二进制",
      "tags": "位运算 · 位域",
      "body": "## 题目描述\n\n更新一个 `uint32_t` 中从 `lsb` 起的 `width` 位，写入值超出字段容量时返回失败。支持宽度 1–32，其他位保持原值。参数非法时保留输出值。\n\n## 示例\n\n**输入**\n\n```text\noriginal = 0x000000A5, lsb = 2, width = 3, value = 3\n```\n\n**输出**\n\n```text\ntrue, result = 0x000000AD\n```\n\n下标 2 至 4 的三个位改为 `011`，其余位保留。\n\n## 约束\n\n`1 <= width <= 32`，`0 <= lsb < 32`，位域必须完全位于 32 位内。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stdint.h>\n\nbool update_field(uint32_t original, unsigned lsb, unsigned width,\n                  uint32_t value, uint32_t *out);\n```\n\n## 更多自测用例\n\n原值 `0xA5`，`lsb=2, width=3, value=3 → 0xAD`。`lsb=0, width=32` 可写入 `UINT32_MAX`。检查 `width=0`、`lsb=31, width=2`、三位字段写入 8。\n\n<details>\n<summary>面试追问</summary>\n\n为什么宽度 32 要单独考虑？\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stdint.h>\n\nbool update_field(uint32_t original, unsigned lsb, unsigned width,\n                  uint32_t value, uint32_t *out);",
      "cases": "// CASE Partial and full-width fields\nuint32_t out = 0;\nassert(update_field(0xA5, 2, 3, 3, &out) && out == 0xAD);\nassert(update_field(0, 0, 32, UINT32_MAX, &out) && out == UINT32_MAX);\n// CASE Reject invalid width, position and value\nuint32_t out = 12;\nassert(!update_field(0, 0, 0, 0, &out));\nassert(!update_field(0, 31, 2, 0, &out));\nassert(!update_field(0, 0, 3, 8, &out));\nassert(out == 12);\n",
      "explanation": "## 解题思路\n\n先用全 1 右移得到字段掩码，再左移到目标位置。先清掉目标位，再置入新值。\n\n## 手推一遍\n\n对 `0xA5` 更新三位字段，掩码是 `0x1C`；清除得到 `0xA1`，新值 `3 << 2` 是 `0x0C`，合并得到 `0xAD`。\n\n## 复盘检查\n\n时间和空间均 O(1)。`width = 32` 时右移 0 位，且合法的 `lsb` 只能为 0。",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\nbool update_field(uint32_t original, unsigned lsb, unsigned width,\n                  uint32_t value, uint32_t *out);\n\nbool update_field(uint32_t original, unsigned lsb, unsigned width,\n                  uint32_t value, uint32_t *out)\n{\n    if (lsb >= 32 || width == 0 || width > 32 - lsb) {\n        return false;\n    }\n    uint32_t field = UINT32_MAX >> (32 - width);\n    if (value > field) {\n        return false;\n    }\n    uint32_t mask = field << lsb;\n    *out = (original & ~mask) | (value << lsb);\n    return true;\n}"
    },
    {
      "id": "06",
      "title": "大端读写",
      "level": "简单",
      "topic": "位操作与二进制",
      "tags": "字节序 · 二进制",
      "body": "## 题目描述\n\n实现 16 位和 32 位无符号整数的大端序读写，用字节缓冲区、剩余长度和输出参数定义接口。处理缓冲区长度不足，失败时保留输出或目标缓冲区原值。输入指针可非对齐。\n\n## 示例\n\n**输入**\n\n```text\nbuf = [0x12, 0x34, 0xAB, 0xCD], len = 4\n```\n\n**输出**\n\n```text\nread_be32 返回 true，value = 0x1234ABCD\n```\n\n首字节是最高有效字节。\n\n## 约束\n\n指针可非对齐；读写前检查长度；失败时保留输出或目标缓冲区。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n\nbool read_be16(const uint8_t *buf, size_t len, uint16_t *out);\nbool read_be32(const uint8_t *buf, size_t len, uint32_t *out);\nbool write_be16(uint8_t *buf, size_t len, uint16_t value);\nbool write_be32(uint8_t *buf, size_t len, uint32_t value);\n```\n\n## 更多自测用例\n\n`{0x12,0x34,0xAB,0xCD} → 0x1234ABCD`，写回得到同样的四字节。在数组 `buf + 1` 处读写 16 位，三字节缓冲区拒绝 32 位写入。\n\n<details>\n<summary>面试追问</summary>\n\n把 `uint8_t *` 转成 `uint32_t *` 直接解引用会带来哪些问题？\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n\nbool read_be16(const uint8_t *buf, size_t len, uint16_t *out);\nbool read_be32(const uint8_t *buf, size_t len, uint32_t *out);\nbool write_be16(uint8_t *buf, size_t len, uint16_t value);\nbool write_be32(uint8_t *buf, size_t len, uint32_t value);",
      "cases": "#include <string.h>\n// CASE Read and write with unaligned input\nuint8_t bytes[] = {0, 0x12, 0x34, 0xAB, 0xCD};\nuint32_t wide = 0;\nuint16_t short_value = 0;\nassert(read_be32(bytes + 1, 4, &wide) && wide == UINT32_C(0x1234ABCD));\nassert(read_be16(bytes + 1, 2, &short_value) && short_value == 0x1234);\nassert(write_be16(bytes + 1, 2, 0xFF01) && bytes[1] == 0xFF && bytes[2] == 1);\nassert(write_be32(bytes + 1, 4, wide));\nassert(memcmp(bytes + 1, \"\\x12\\x34\\xAB\\xCD\", 4) == 0);\n// CASE Short buffers leave targets untouched\nuint8_t bytes[] = {7, 8, 9};\nuint32_t wide = 55;\nassert(!read_be32(bytes, 3, &wide) && wide == 55);\nassert(!write_be32(bytes, 3, 123));\nassert(bytes[0] == 7 && bytes[1] == 8 && bytes[2] == 9);\n",
      "explanation": "## 解题思路\n\n按字节读取和写回，高位字节先处理。读取时转换到无符号目标宽度后左移，可避免使用整型指针去解引用非对齐地址。\n\n## 手推一遍\n\n`12 34 AB CD` 里 `12` 放在 24–31 位、`34` 放在 16–23 位，依次按位或得到 `0x1234ABCD`。\n\n## 复盘检查\n\n固定宽度下时间、空间 O(1)。失败检查放在第一个写入动作之前。",
      "solution": "#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n\nbool read_be16(const uint8_t *buf, size_t len, uint16_t *out);\nbool read_be32(const uint8_t *buf, size_t len, uint32_t *out);\nbool write_be16(uint8_t *buf, size_t len, uint16_t value);\nbool write_be32(uint8_t *buf, size_t len, uint32_t value);\n\nbool read_be16(const uint8_t *buf, size_t len, uint16_t *out)\n{\n    if (len < 2) return false;\n    *out = (uint16_t)(((uint32_t)buf[0] << 8) | buf[1]);\n    return true;\n}\n\nbool read_be32(const uint8_t *buf, size_t len, uint32_t *out)\n{\n    if (len < 4) return false;\n    *out = ((uint32_t)buf[0] << 24) | ((uint32_t)buf[1] << 16)\n         | ((uint32_t)buf[2] << 8) | buf[3];\n    return true;\n}\n\nbool write_be16(uint8_t *buf, size_t len, uint16_t value)\n{\n    if (len < 2) return false;\n    buf[0] = (uint8_t)(value >> 8);\n    buf[1] = (uint8_t)value;\n    return true;\n}\n\nbool write_be32(uint8_t *buf, size_t len, uint32_t value)\n{\n    if (len < 4) return false;\n    buf[0] = (uint8_t)(value >> 24);\n    buf[1] = (uint8_t)(value >> 16);\n    buf[2] = (uint8_t)(value >> 8);\n    buf[3] = (uint8_t)value;\n    return true;\n}"
    },
    {
      "id": "07",
      "title": "标志位计数",
      "level": "简单",
      "topic": "位操作与二进制",
      "tags": "位运算",
      "body": "## 题目描述\n\n实现 `unsigned count_set_bits(uint32_t flags)`，统计当前有多少个状态标志为 1。先写逐位版本，再尝试每轮处理一个置位。\n\n## 示例\n\n**输入**\n\n```text\nflags = 0x80000001\n```\n\n**输出**\n\n```text\n2\n```\n\n第 31 位和第 0 位为 1。\n\n## 约束\n\n输入为任意 `uint32_t`，结果范围为 0–32。\n\n## C 接口\n\n```c\n#include <stdint.h>\n\nunsigned count_set_bits(uint32_t flags);\n```\n\n## 更多自测用例\n\n`0 → 0`，`0x80000000 → 1`，`0x80000001 → 2`，`UINT32_MAX → 32`。\n\n<details>\n<summary>面试追问</summary>\n\n两个版本循环次数分别由什么决定？\n\n</details>",
      "starter": "#include <stdint.h>\n\nunsigned count_set_bits(uint32_t flags);",
      "cases": "// CASE Zero, top bit and all bits\nassert(count_set_bits(0) == 0);\nassert(count_set_bits(UINT32_C(0x80000000)) == 1);\nassert(count_set_bits(UINT32_C(0x80000001)) == 2);\nassert(count_set_bits(UINT32_MAX) == 32);\n",
      "explanation": "## 解题思路\n\n`flags - 1` 把最低的 1 清掉，并把右边连续的 0 变成 1。与原值相与，只清除那个最低位的 1。\n\n## 手推一遍\n\n以 `1011000` 为例，`flags - 1` 是 `1010111`，相与后是 `1010000`。这样循环次数等于置位数。\n\n## 复盘检查\n\n时间 O(k)，k 是置位数，空间 O(1)。对 `0` 和 `UINT32_MAX` 分别推演循环次数。",
      "solution": "#include <stdint.h>\n\nunsigned count_set_bits(uint32_t flags);\n\nunsigned count_set_bits(uint32_t flags)\n{\n    unsigned count = 0;\n    while (flags != 0) {\n        flags &= flags - 1u;\n        ++count;\n    }\n    return count;\n}"
    },
    {
      "id": "08",
      "title": "寄存器配置值",
      "level": "中等",
      "topic": "位操作与二进制",
      "tags": "寄存器 · 位运算",
      "body": "## 题目描述\n\n给定一个普通读写的 32 位配置寄存器快照，位 2–4 是模式，位 7 是使能。实现一个根据快照计算新配置值的纯函数。模式只接受 0–5，其余位保持原值，非法模式时保留输出原值。\n\n## 示例\n\n**输入**\n\n```text\nsnapshot = 0xFFFF007F, mode = 3, enabled = true\n```\n\n**输出**\n\n```text\ntrue, result = 0xFFFF00EF\n```\n\n模式字段更新为 3，使能位置 1，其他位沿用快照。\n\n## 约束\n\n`mode` 只接受 0–5；计算使用寄存器快照；非法参数时保留 `out`。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stdint.h>\n\nbool build_config(uint32_t snapshot, unsigned mode, bool enabled, uint32_t *out);\n```\n\n## 更多自测用例\n\n快照 `0xFFFF007F`，模式 3、使能 1，结果 `0xFFFF00EF`。模式 6 返回失败。补测清除原本置位的使能位。\n\n<details>\n<summary>面试追问</summary>\n\n如果换成含写 1 清零位的状态寄存器，直接写回读改写结果会发生什么？多个执行上下文更新同一寄存器时，还需要哪些保证？\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stdint.h>\n\nbool build_config(uint32_t snapshot, unsigned mode, bool enabled, uint32_t *out);",
      "cases": "// CASE Update and clear enable\nuint32_t out = 0;\nassert(build_config(0xFFFF007F, 3, true, &out) && out == 0xFFFF00EF);\nassert(build_config(0xFFFF00EF, 3, false, &out) && out == 0xFFFF006F);\n// CASE Reject unsupported mode\nuint32_t out = 42;\nassert(!build_config(0, 6, true, &out) && out == 42);\n",
      "explanation": "## 解题思路\n\n先构造模式和使能的掩码。保留快照的其他位，把模式值移到位 2–4、使能移到位 7。\n\n## 手推一遍\n\n模式 3 是二进制 `011`，移到字段后为 `0x0C`。从 `0xFFFF007F` 清掉两个字段后再写入 `0x8C`。\n\n## 复盘检查\n\n时间和空间均 O(1)。这是普通读写配置寄存器的快照。遇到写 1 清零寄存器，应按器件手册写入需要清除的标志。",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\nbool build_config(uint32_t snapshot, unsigned mode, bool enabled, uint32_t *out);\n\nbool build_config(uint32_t snapshot, unsigned mode, bool enabled, uint32_t *out)\n{\n    if (mode > 5) return false;\n    const uint32_t mode_mask = UINT32_C(7) << 2;\n    const uint32_t enable_mask = UINT32_C(1) << 7;\n    uint32_t keep = snapshot & ~(mode_mask | enable_mask);\n    *out = keep | ((uint32_t)mode << 2) | (enabled ? enable_mask : 0);\n    return true;\n}"
    },
    {
      "id": "09",
      "title": "数组插入",
      "level": "简单",
      "topic": "常用数据结构",
      "tags": "数组 · 原地修改",
      "body": "## 题目描述\n\n在固定容量数组的下标 `pos` 插入一个元素，向后移动原有元素。参数满足 `len <= cap`，数组实际可容纳 `cap` 个元素。允许 `pos == len`，满容量或 `pos > len` 时返回失败，并保留数组与长度。\n\n## 示例\n\n**输入**\n\n```text\narray = [10, 20, 30], len = 3, cap = 4, pos = 1, value = 15\n```\n\n**输出**\n\n```text\ntrue, array = [10, 15, 20, 30], len = 4\n```\n\n新元素占原下标 1，原下标 1 及其后元素右移。\n\n## 约束\n\n初始 `*len <= cap`；允许 `pos == *len`；越界或满容量时输入保持原样。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stddef.h>\n\nbool array_insert(int *array, size_t cap, size_t *len, size_t pos, int value);\n```\n\n## 更多自测用例\n\n空数组插入、头插、尾插。容量 4 且已有 4 项时，在下标 0 插入也要失败。\n\n<details>\n<summary>面试追问</summary>\n\n为什么必须从尾向头移动？\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stddef.h>\n\nbool array_insert(int *array, size_t cap, size_t *len, size_t pos, int value);",
      "cases": "// CASE Empty, head and tail insertion\nint values[4] = {0};\nsize_t len = 0;\nassert(array_insert(values, 4, &len, 0, 20));\nassert(array_insert(values, 4, &len, 0, 10));\nassert(array_insert(values, 4, &len, 2, 30));\nassert(len == 3 && values[0] == 10 && values[1] == 20 && values[2] == 30);\n// CASE Full capacity and out-of-range position\nint values[] = {1, 2, 3, 4};\nsize_t len = 4;\nassert(!array_insert(values, 4, &len, 0, 99));\nassert(len == 4 && values[0] == 1 && values[3] == 4);\nlen = 3;\nassert(!array_insert(values, 4, &len, 4, 99) && len == 3);\n",
      "explanation": "## 解题思路\n\n容量检查用当前长度，位置检查用 `pos <= len`。然后从尾部开始移动，最后写入元素并更新长度。\n\n## 手推一遍\n\n`[10,20,30]` 下标 1 插入时，先 `3←2`，再 `2←1`，最后 `1←15`。\n\n## 复盘检查\n\n时间 O(len − pos)，空间 O(1)。补测满容量但 `pos = 0`，这个位置合法但容器已满。",
      "solution": "#include <stdbool.h>\n#include <stddef.h>\n\nbool array_insert(int *array, size_t cap, size_t *len, size_t pos, int value);\n\nbool array_insert(int *array, size_t cap, size_t *len, size_t pos, int value)\n{\n    if (*len >= cap || pos > *len) {\n        return false;\n    }\n    for (size_t i = *len; i > pos; --i) {\n        array[i] = array[i - 1];\n    }\n    array[pos] = value;\n    ++*len;\n    return true;\n}"
    },
    {
      "id": "10",
      "title": "单链表反转",
      "level": "简单",
      "topic": "常用数据结构",
      "tags": "链表 · 指针",
      "body": "## 题目描述\n\n给定无环单链表头指针，原地反转并返回新头。遍历时只使用常数数量的临时指针。口述将接口改成 `Node **head` 时调用方怎样使用。\n\n## 示例\n\n**输入**\n\n```text\nhead = [1, 2, 3]\n```\n\n**输出**\n\n```text\n[3, 2, 1]\n```\n\n返回原尾节点，原头节点成为新尾节点。\n\n## 约束\n\n输入是无环链表，可能为空；额外空间为常数。\n\n## C 接口\n\n```c\ntypedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\n\nNode *reverse_list(Node *head);\n```\n\n## 更多自测用例\n\n空表、单节点、`1 → 2 → 3`。确认旧头的 `next` 最终为空，反转两次后每个节点地址和顺序恢复。\n\n<details>\n<summary>面试追问</summary>\n\n在改写 `next` 之前必须保存哪个指针？\n\n</details>",
      "starter": "typedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\n\nNode *reverse_list(Node *head);",
      "cases": "// CASE Reverse in place and restore identity\nNode tail = {3, NULL};\nNode mid = {2, &tail};\nNode head = {1, &mid};\nassert(reverse_list(&head) == &tail);\nassert(tail.next == &mid && mid.next == &head && head.next == NULL);\nassert(reverse_list(&tail) == &head);\nassert(head.next == &mid && mid.next == &tail && tail.next == NULL);\n// CASE Empty and singleton\nNode only = {1, NULL};\nassert(reverse_list(NULL) == NULL);\nassert(reverse_list(&only) == &only && only.next == NULL);\n",
      "explanation": "## 解题思路\n\n每一步维护两段链。`previous` 指向已反转的链，`head` 指向待处理链。必须先保存 `next` 再改原节点的指向。\n\n## 手推一遍\n\n`1→2→3` 处理节点 1 后，已完成 `1→NULL`，待处理 `2→3`。再处理 2 后已完成 `2→1→NULL`。\n\n## 复盘检查\n\n时间 O(n)，空间 O(1)。反转两次应还原节点地址顺序，而不只是值顺序。",
      "solution": "typedef struct Node {\n    int value;\n    struct Node *next;\n} Node;\n\nNode *reverse_list(Node *head);\n\n#include <stddef.h>\n\nNode *reverse_list(Node *head)\n{\n    Node *previous = NULL;\n    while (head != NULL) {\n        Node *next = head->next;\n        head->next = previous;\n        previous = head;\n        head = next;\n    }\n    return previous;\n}"
    },
    {
      "id": "11",
      "title": "二分查找下界",
      "level": "简单",
      "topic": "常用数据结构",
      "tags": "数组 · 二分查找",
      "body": "## 题目描述\n\n在升序数组中，返回第一个大于等于 `key` 的位置；所有元素都更小时返回 `len`。空数组允许空指针。\n\n## 示例\n\n**输入**\n\n```text\narray = [1, 3, 3, 5], key = 3\n```\n\n**输出**\n\n```text\n1\n```\n\n返回第一个等于 3 的元素下标。\n\n## 约束\n\n数组按非降序排列；空数组允许空指针；找不到满足条件的元素时返回 `len`。\n\n## C 接口\n\n```c\n#include <stddef.h>\n\nsize_t lower_bound(const int *array, size_t len, int key);\n```\n\n## 更多自测用例\n\n对 `{1,3,3,5}`，查 `0、3、4、8`，分别返回 `0、1、3、4`。单元素和空数组各测一组。\n\n<details>\n<summary>面试追问</summary>\n\n用左闭右开区间推演两个元素的情况，说明区间为什么一定缩小。\n\n</details>",
      "starter": "#include <stddef.h>\n\nsize_t lower_bound(const int *array, size_t len, int key);",
      "cases": "// CASE Duplicates and missing values\nconst int values[] = {1, 3, 3, 5};\nassert(lower_bound(values, 4, 0) == 0);\nassert(lower_bound(values, 4, 3) == 1);\nassert(lower_bound(values, 4, 4) == 3);\nassert(lower_bound(values, 4, 8) == 4);\n// CASE Empty and singleton\nconst int only = 4;\nassert(lower_bound(NULL, 0, 4) == 0);\nassert(lower_bound(&only, 1, 4) == 0);\nassert(lower_bound(&only, 1, 5) == 1);\n",
      "explanation": "## 解题思路\n\n用左闭右开区间 `[left,right)`。明确左边已排除的值都小于 key，右边已确定的值都大于等于 key。\n\n## 手推一遍\n\n在 `[1,3,3,5]` 中找 3，先看下标 2 并令 `right=2`，再检查 1 和 0，最后收敛到 1。\n\n## 复盘检查\n\n时间 O(log n)，空间 O(1)。比较为 `array[mid] < key` 而不是 `<=`，因此保留第一个 3。",
      "solution": "#include <stddef.h>\n\nsize_t lower_bound(const int *array, size_t len, int key);\n\nsize_t lower_bound(const int *array, size_t len, int key)\n{\n    size_t left = 0;\n    size_t right = len;\n    while (left < right) {\n        size_t mid = left + (right - left) / 2;\n        if (array[mid] < key) {\n            left = mid + 1;\n        } else {\n            right = mid;\n        }\n    }\n    return left;\n}"
    },
    {
      "id": "12",
      "title": "插入排序",
      "level": "简单",
      "topic": "常用数据结构",
      "tags": "数组 · 稳定排序",
      "body": "## 题目描述\n\n对固定数组中的样本按温度升序原地排序。每条样本包含温度和采样编号，相同温度的样本保留原来的先后顺序。\n\n## 示例\n\n**输入**\n\n```text\nsamples = [(25, A), (18, B), (25, C), (20, D)]\n```\n\n**输出**\n\n```text\n[(18, B), (20, D), (25, A), (25, C)]\n```\n\n温度相同的样本 A 和 C 保持原来顺序。\n\n## 约束\n\n使用插入排序原地完成；排序键是温度。\n\n## C 接口\n\n```c\n#include <stddef.h>\n\ntypedef struct {\n    int temperature;\n    char id;\n} Sample;\n\nvoid insertion_sort(Sample *samples, size_t len);\n```\n\n## 更多自测用例\n\n`[(25,A),(18,B),(25,C),(20,D)] → [(18,B),(20,D),(25,A),(25,C)]`。补测逆序、空数组和已排序数组。\n\n<details>\n<summary>面试追问</summary>\n\n最好和最坏情况各需要多少时间？把比较条件从 `>` 改成 `>=` 会影响什么？\n\n</details>",
      "starter": "#include <stddef.h>\n\ntypedef struct {\n    int temperature;\n    char id;\n} Sample;\n\nvoid insertion_sort(Sample *samples, size_t len);",
      "cases": "// CASE Preserve equal-temperature sample order\nSample items[] = {{25, 'A'}, {18, 'B'}, {25, 'C'}, {20, 'D'}};\ninsertion_sort(items, 4);\nassert(items[0].id == 'B' && items[1].id == 'D');\nassert(items[2].id == 'A' && items[3].id == 'C');\n// CASE Already sorted and reverse order\nSample items[] = {{3, 'C'}, {2, 'B'}, {1, 'A'}};\ninsertion_sort(items, 3);\ninsertion_sort(items, 3);\nassert(items[0].id == 'A' && items[1].id == 'B' && items[2].id == 'C');\n",
      "explanation": "## 解题思路\n\n把当前样本暂存，在有序前缀中将温度严格大于它的元素向右移，再填入空位。\n\n## 手推一遍\n\n插入 `(25,C)` 时，前缀中 `(25,A)` 温度相等，不会右移到 C 后面，因此稳定。\n\n## 复盘检查\n\n最好时间 O(n)，最坏 O(n²)，空间 O(1)。把 `>` 改成 `>=`，观察两个相同温度的顺序。",
      "solution": "#include <stddef.h>\n\ntypedef struct {\n    int temperature;\n    char id;\n} Sample;\n\nvoid insertion_sort(Sample *samples, size_t len);\n\nvoid insertion_sort(Sample *samples, size_t len)\n{\n    for (size_t i = 1; i < len; ++i) {\n        Sample key = samples[i];\n        size_t pos = i;\n        while (pos > 0 && samples[pos - 1].temperature > key.temperature) {\n            samples[pos] = samples[pos - 1];\n            --pos;\n        }\n        samples[pos] = key;\n    }\n}"
    },
    {
      "id": "13",
      "title": "环形缓冲区",
      "level": "中等",
      "topic": "缓冲与通信",
      "tags": "队列 · 环形缓冲区",
      "body": "## 题目描述\n\n用 8 字节数组实现 FIFO，8 个槽全部可用。支持初始化、入队、出队和查询当前长度。满时拒绝新字节并保留现有数据，空时出队失败且保留输出原值。本题先在单线程下完成。\n\n## 示例\n\n**输入**\n\n```text\n操作 = push(1)...push(8), push(9), pop(), push(9), pop()\n```\n\n**输出**\n\n```text\n第一次 push(9) → false\n第一次 pop() → 1\n第二次 push(9) → true\n第二次 pop() → 2\n```\n\n第一次写入 9 时已满。取出队首后可以写入 9，它排在剩余数据之后。\n\n## 约束\n\n单线程；8 个槽都可用；满时拒绝写入；空时不写 `out`。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n\ntypedef struct RingBuffer RingBuffer;\n\nvoid ring_init(RingBuffer *ring);\nbool ring_push(RingBuffer *ring, uint8_t value);\nbool ring_pop(RingBuffer *ring, uint8_t *out);\nsize_t ring_size(const RingBuffer *ring);\n```\n\n根据题目描述自行补全状态结构体。\n\n## 更多自测用例\n\n依次写入 1–8，第 9 个拒绝。取出 1–3，写入 9–11，之后依次读出 4–11。额外执行两轮填满再取空。\n\n<details>\n<summary>面试追问</summary>\n\n用计数区分空满时，哪个成员会同时被入队和出队操作修改？\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n\ntypedef struct RingBuffer RingBuffer;\n\nvoid ring_init(RingBuffer *ring);\nbool ring_push(RingBuffer *ring, uint8_t value);\nbool ring_pop(RingBuffer *ring, uint8_t *out);\nsize_t ring_size(const RingBuffer *ring);",
      "cases": "// CASE Fill and wrap around\nRingBuffer ring;\nring_init(&ring);\nuint8_t out = 0;\nfor (uint8_t i = 1; i <= 8; ++i) assert(ring_push(&ring, i));\nassert(ring_size(&ring) == 8 && !ring_push(&ring, 9));\nfor (uint8_t i = 1; i <= 3; ++i) assert(ring_pop(&ring, &out) && out == i);\nfor (uint8_t i = 9; i <= 11; ++i) assert(ring_push(&ring, i));\nfor (uint8_t i = 4; i <= 11; ++i) assert(ring_pop(&ring, &out) && out == i);\nassert(ring_size(&ring) == 0 && !ring_pop(&ring, &out) && out == 11);\n",
      "explanation": "## 解题思路\n\n`head` 指向队首，`count` 区分空和满，下一格写入位置为 `(head + count) % 8`。\n\n## 手推一遍\n\n填满后 `head=0,count=8`。取出 3 个后 `head=3,count=5`，写入位置正好回到 0。可在纸上标出下标 0–7 的数据顺序。\n\n## 复盘检查\n\n单次入队、出队均 O(1)。入队和出队都会写 `count`，移到中断与任务之间时要单独保护。",
      "solution": "#include <stdbool.h>\n#include <stddef.h>\n#include <stdint.h>\n\ntypedef struct RingBuffer RingBuffer;\n\nvoid ring_init(RingBuffer *ring);\nbool ring_push(RingBuffer *ring, uint8_t value);\nbool ring_pop(RingBuffer *ring, uint8_t *out);\nsize_t ring_size(const RingBuffer *ring);\n\nenum { RING_CAPACITY = 8 };\n\nstruct RingBuffer {\n    uint8_t bytes[RING_CAPACITY];\n    size_t head;\n    size_t count;\n};\n\nvoid ring_init(RingBuffer *ring)\n{\n    ring->head = 0;\n    ring->count = 0;\n}\n\nbool ring_push(RingBuffer *ring, uint8_t value)\n{\n    if (ring->count == RING_CAPACITY) return false;\n    size_t tail = (ring->head + ring->count) % RING_CAPACITY;\n    ring->bytes[tail] = value;\n    ++ring->count;\n    return true;\n}\n\nbool ring_pop(RingBuffer *ring, uint8_t *out)\n{\n    if (ring->count == 0) return false;\n    *out = ring->bytes[ring->head];\n    ring->head = (ring->head + 1) % RING_CAPACITY;\n    --ring->count;\n    return true;\n}\n\nsize_t ring_size(const RingBuffer *ring)\n{\n    return ring->count;\n}"
    },
    {
      "id": "14",
      "title": "固定块内存池",
      "level": "中等",
      "topic": "缓冲与通信",
      "tags": "位图 · 内存管理",
      "body": "## 题目描述\n\n提供 4 个等大的固定块，用位图分配和归还。分配返回一个块编号，归还也接收编号。所有块都占用时分配失败，非法编号或重复归还时返回失败并保留占用状态。由调用者保证持有期间不把块归还给其他调用者。\n\n## 示例\n\n**输入**\n\n```text\npool = 空，连续分配 5 次\n```\n\n**输出**\n\n```text\n前 4 次成功且编号各异，第 5 次失败\n```\n\n池里只有 4 个块，每个编号只能同时借出去一次。\n\n## 约束\n\n编号范围 0–3；重复归还空闲块或归还非法编号时保持池状态。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n\ntypedef struct BlockPool BlockPool;\n\nvoid pool_init(BlockPool *pool);\nbool pool_take(BlockPool *pool, unsigned *out_id);\nbool pool_release(BlockPool *pool, unsigned id);\n```\n\n根据题目描述自行补全状态结构体。\n\n## 更多自测用例\n\n连续分配 4 个不同编号，第 5 次失败；释放编号 1 后可重新分到 1。对当前空闲块重复归还会失败；归还编号 4 也会失败。\n\n<details>\n<summary>面试追问</summary>\n\n旧任务长期持有一个已归还的编号，等块再次分配后又来归还，仅用位图能否识别？\n\n</details>",
      "starter": "#include <stdbool.h>\n\ntypedef struct BlockPool BlockPool;\n\nvoid pool_init(BlockPool *pool);\nbool pool_take(BlockPool *pool, unsigned *out_id);\nbool pool_release(BlockPool *pool, unsigned id);",
      "cases": "// CASE Exhaust pool and reuse one slot\nBlockPool pool;\npool_init(&pool);\nunsigned ids[4], id = 99;\nunsigned seen = 0;\nfor (unsigned i = 0; i < 4; ++i) {\n    assert(pool_take(&pool, &ids[i]) && ids[i] < 4);\n    assert((seen & (1u << ids[i])) == 0);\n    seen |= 1u << ids[i];\n}\nassert(!pool_take(&pool, &id));\nassert(pool_release(&pool, ids[1]));\nassert(!pool_release(&pool, ids[1]) && !pool_release(&pool, 4));\nassert(pool_take(&pool, &id) && id == ids[1]);\n",
      "explanation": "## 解题思路\n\n一个位表示一个块是否占用。分配先找 0 位，将其置 1，归还前先检查编号与占用状态。\n\n## 手推一遍\n\n`1111` 表示全满。归还 1 号块后是 `1101`，再次分配可重新取到 1 号。\n\n## 复盘检查\n\n扫描固定四块，存储为常数。旧句柄跨过一次重新分配时，仅靠编号和位图无法判断它是否仍有所有权。",
      "solution": "#include <stdbool.h>\n\ntypedef struct BlockPool BlockPool;\n\nvoid pool_init(BlockPool *pool);\nbool pool_take(BlockPool *pool, unsigned *out_id);\nbool pool_release(BlockPool *pool, unsigned id);\n\nstruct BlockPool {\n    unsigned occupied;\n};\n\nvoid pool_init(BlockPool *pool)\n{\n    pool->occupied = 0;\n}\n\nbool pool_take(BlockPool *pool, unsigned *out_id)\n{\n    for (unsigned id = 0; id < 4; ++id) {\n        unsigned bit = 1u << id;\n        if ((pool->occupied & bit) == 0) {\n            pool->occupied |= bit;\n            *out_id = id;\n            return true;\n        }\n    }\n    return false;\n}\n\nbool pool_release(BlockPool *pool, unsigned id)\n{\n    if (id >= 4) return false;\n    unsigned bit = 1u << id;\n    if ((pool->occupied & bit) == 0) return false;\n    pool->occupied &= ~bit;\n    return true;\n}"
    },
    {
      "id": "15",
      "title": "串口帧解析",
      "level": "中等",
      "topic": "缓冲与通信",
      "tags": "状态机 · UART",
      "body": "## 题目描述\n\n逐字节处理 `0xAA | LEN | PAYLOAD | CHECK`。`LEN` 是 0–8 的载荷长度，`CHECK` 等于 `LEN` 与所有载荷字节逐个异或的结果。收到完整正确帧时同步报告一次，载荷只在报告期间有效。载荷可以含 `0xAA`。非法长度或错误校验出现后丢弃当前帧，下一字节起重新找帧头。\n\n## 示例\n\n**输入**\n\n```text\n第 1 批 = [AA, 02, 10]\n第 2 批 = [20, 32]\n```\n\n**输出**\n\n```text\n第 1 批报告 0 帧\n第 2 批报告 1 帧，载荷 = [10, 20]\n```\n\n`0x02 ^ 0x10 ^ 0x20` 等于 `0x32`，校验通过。\n\n## 约束\n\n示例字节均按十六进制书写；载荷长度为 0–8；载荷指针仅在回调期间有效。\n\n## C 接口\n\n```c\n#include <stddef.h>\n#include <stdint.h>\n\ntypedef struct FrameParser FrameParser;\ntypedef void (*FrameHandler)(const uint8_t *payload, size_t len, void *context);\n\nvoid parser_init(FrameParser *parser, FrameHandler handler, void *context);\nvoid parser_feed(FrameParser *parser, uint8_t byte);\n```\n\n根据题目描述自行补全状态结构体。\n\n## 更多自测用例\n\n`AA 02 10 20 32` 分两次输入，结束时报告一次。`AA 00 00` 紧接另一条好帧时报告两次。`AA 02 AA 01 A9` 是好帧。把 `32` 改为 `33`，在后面接一条好帧，应只报告后者。另测 `AA 09` 后接好帧。\n\n<details>\n<summary>面试追问</summary>\n\n串口流丢了一个字节时，解析器按当前规则会在哪些状态下延后恢复？\n\n</details>",
      "starter": "#include <stddef.h>\n#include <stdint.h>\n\ntypedef struct FrameParser FrameParser;\ntypedef void (*FrameHandler)(const uint8_t *payload, size_t len, void *context);\n\nvoid parser_init(FrameParser *parser, FrameHandler handler, void *context);\nvoid parser_feed(FrameParser *parser, uint8_t byte);",
      "cases": "#include <string.h>\ntypedef struct { unsigned count; size_t len; uint8_t data[8]; } PracticeFrames;\nstatic void practice_record(const uint8_t *bytes, size_t len, void *context) {\n    PracticeFrames *frames = context;\n    assert(len <= sizeof frames->data);\n    if (len) memcpy(frames->data, bytes, len);\n    frames->len = len;\n    ++frames->count;\n}\n// CASE Fragmented frame containing a start byte\nFrameParser parser;\nPracticeFrames frames = {0};\nconst uint8_t frame[] = {0xAA, 2, 0xAA, 1, 0xA9};\nparser_init(&parser, practice_record, &frames);\nfor (size_t i = 0; i < sizeof frame - 1; ++i) parser_feed(&parser, frame[i]);\nassert(frames.count == 0);\nparser_feed(&parser, frame[sizeof frame - 1]);\nassert(frames.count == 1 && frames.len == 2 && frames.data[0] == 0xAA && frames.data[1] == 1);\n// CASE Bad length and checksum, then consecutive valid frames\nFrameParser parser;\nPracticeFrames frames = {0};\nconst uint8_t bytes[] = {0xAA, 9, 0xAA, 2, 0x10, 0x20, 0x33, 0xAA, 0, 0, 0xAA, 1, 4, 5};\nparser_init(&parser, practice_record, &frames);\nfor (size_t i = 0; i < sizeof bytes; ++i) parser_feed(&parser, bytes[i]);\nassert(frames.count == 2 && frames.len == 1 && frames.data[0] == 4);\n",
      "explanation": "## 解题思路\n\n状态依次为等帧头、读长度、收载荷、验校验。只有在等帧头时才把 `0xAA` 当作帧头，因此载荷可包含 `0xAA`。\n\n## 手推一遍\n\n`AA 02 AA 01 A9` 的累计值是 `02 → A8 → A9`，最后一个字节匹配，报告两字节载荷。\n\n## 复盘检查\n\n每个字节 O(1)，缓冲区固定 8 字节。`LEN=0` 直接进入校验状态。",
      "solution": "#include <stddef.h>\n#include <stdint.h>\n\ntypedef struct FrameParser FrameParser;\ntypedef void (*FrameHandler)(const uint8_t *payload, size_t len, void *context);\n\nvoid parser_init(FrameParser *parser, FrameHandler handler, void *context);\nvoid parser_feed(FrameParser *parser, uint8_t byte);\n\nenum FrameState { FRAME_HEADER, FRAME_LENGTH, FRAME_PAYLOAD, FRAME_CHECK };\n\nstruct FrameParser {\n    enum FrameState state;\n    uint8_t payload[8];\n    size_t len;\n    size_t used;\n    uint8_t checksum;\n    FrameHandler handler;\n    void *context;\n};\n\nvoid parser_init(FrameParser *parser, FrameHandler handler, void *context)\n{\n    *parser = (FrameParser){.handler = handler, .context = context};\n}\n\nvoid parser_feed(FrameParser *parser, uint8_t byte)\n{\n    switch (parser->state) {\n    case FRAME_HEADER:\n        if (byte == 0xAA) parser->state = FRAME_LENGTH;\n        break;\n    case FRAME_LENGTH:\n        if (byte > sizeof parser->payload) {\n            parser->state = FRAME_HEADER;\n            break;\n        }\n        parser->len = byte;\n        parser->used = 0;\n        parser->checksum = byte;\n        parser->state = byte == 0 ? FRAME_CHECK : FRAME_PAYLOAD;\n        break;\n    case FRAME_PAYLOAD:\n        parser->payload[parser->used++] = byte;\n        parser->checksum ^= byte;\n        if (parser->used == parser->len) parser->state = FRAME_CHECK;\n        break;\n    case FRAME_CHECK:\n        parser->state = FRAME_HEADER;\n        if (byte == parser->checksum) {\n            parser->handler(parser->payload, parser->len, parser->context);\n        }\n        break;\n    }\n}"
    },
    {
      "id": "16",
      "title": "滑动平均",
      "level": "中等",
      "topic": "缓冲与通信",
      "tags": "滑动窗口 · 传感器",
      "body": "## 题目描述\n\n实现最近 4 次 `uint16_t` 采样值的整数平均。样本不足 4 个时按已有数量平均，未采样时查询失败。每次更新使用常数时间，结果向下取整。\n\n## 示例\n\n**输入**\n\n```text\n输入采样 = [10, 20, 30, 41, 50]\n```\n\n**输出**\n\n```text\n每次采样后的平均值 = [10, 15, 20, 25, 35]\n```\n\n收到第五项后，窗口为 `[20, 30, 41, 50]`，整数平均值为 35。\n\n## 约束\n\n窗口大小为 4；每次更新需要常数时间；未采样时查询失败。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct MovingAverage MovingAverage;\n\nvoid average_init(MovingAverage *avg);\nvoid average_add(MovingAverage *avg, uint16_t value);\nbool average_get(const MovingAverage *avg, uint16_t *out);\n```\n\n根据题目描述自行补全状态结构体。\n\n## 更多自测用例\n\n依次输入 `10,20,30,41,50`，得到 `10,15,20,25,35`。连续输入四个 `65535` 后结果仍为 `65535`。\n\n<details>\n<summary>面试追问</summary>\n\n如果窗口大小扩大，如何选累计值的数据类型？\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct MovingAverage MovingAverage;\n\nvoid average_init(MovingAverage *avg);\nvoid average_add(MovingAverage *avg, uint16_t value);\nbool average_get(const MovingAverage *avg, uint16_t *out);",
      "cases": "// CASE Startup, partial window and rolling average\nMovingAverage avg;\naverage_init(&avg);\nuint16_t out = 0;\nassert(!average_get(&avg, &out));\nconst uint16_t inputs[] = {10, 20, 30, 41, 50};\nconst uint16_t expected[] = {10, 15, 20, 25, 35};\nfor (unsigned i = 0; i < 5; ++i) {\n    average_add(&avg, inputs[i]);\n    assert(average_get(&avg, &out) && out == expected[i]);\n}\n// CASE Accumulator handles largest samples\nMovingAverage avg;\naverage_init(&avg);\nuint16_t out = 0;\nfor (unsigned i = 0; i < 4; ++i) average_add(&avg, UINT16_MAX);\nassert(average_get(&avg, &out) && out == UINT16_MAX);\n",
      "explanation": "## 解题思路\n\n环形数组保存会被替换掉的旧值，同时维护窗口总和。窗口未满时按已收到的样本数整除。\n\n## 手推一遍\n\n窗口 `[10,20,30,41]` 总和为 101。收到 50 后先减 10 再加 50，得到 141，平均为 35。\n\n## 复盘检查\n\n每次更新 O(1)，需要 4 个样本槽。最大和为 `4×65535`，超过 16 位范围。",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct MovingAverage MovingAverage;\n\nvoid average_init(MovingAverage *avg);\nvoid average_add(MovingAverage *avg, uint16_t value);\nbool average_get(const MovingAverage *avg, uint16_t *out);\n\nstruct MovingAverage {\n    uint16_t samples[4];\n    uint32_t sum;\n    unsigned used;\n    unsigned next;\n};\n\nvoid average_init(MovingAverage *avg)\n{\n    *avg = (MovingAverage){0};\n}\n\nvoid average_add(MovingAverage *avg, uint16_t value)\n{\n    if (avg->used == 4) {\n        avg->sum -= avg->samples[avg->next];\n    } else {\n        ++avg->used;\n    }\n    avg->samples[avg->next] = value;\n    avg->sum += value;\n    avg->next = (avg->next + 1) % 4;\n}\n\nbool average_get(const MovingAverage *avg, uint16_t *out)\n{\n    if (avg->used == 0) return false;\n    *out = (uint16_t)(avg->sum / avg->used);\n    return true;\n}"
    },
    {
      "id": "17",
      "title": "Tick 超时判断",
      "level": "简单",
      "topic": "时间与状态机",
      "tags": "无符号整数 · Tick",
      "body": "## 题目描述\n\n实现 `bool expired(uint32_t start, uint32_t now, uint32_t timeout)`，经过时间达到 `timeout` 时返回真，零超时立即成立。\n\nTick 每毫秒递增一次。题中所有需要比较的真实时间间隔都小于一次完整回绕。\n\n## 示例\n\n**输入**\n\n```text\nstart = UINT32_MAX - 2, now = 1, timeout = 4\n```\n\n**输出**\n\n```text\ntrue\n```\n\nTick 经过 `UINT32_MAX - 1`、`UINT32_MAX`、`0`、`1`，共前进 4 次。\n\n## 约束\n\n两个需要比较的时刻之间小于一次完整回绕。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stdint.h>\n\nbool expired(uint32_t start, uint32_t now, uint32_t timeout);\n```\n\n## 更多自测用例\n\n起点 `UINT32_MAX - 2`，检查时刻为 1、超时 4 时成立；检查时刻为 0 时未到期。普通和零超时各补一例。\n\n<details>\n<summary>面试追问</summary>\n\n保存绝对截止时刻并直接比较 `now >= deadline`，在回绕附近为什么会误判？\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stdint.h>\n\nbool expired(uint32_t start, uint32_t now, uint32_t timeout);",
      "cases": "// CASE Ordinary and zero timeouts\nassert(!expired(10, 13, 4));\nassert(expired(10, 14, 4));\nassert(expired(10, 10, 0));\n// CASE Wraparound and exact threshold\nassert(!expired(UINT32_MAX - 2, 0, 4));\nassert(expired(UINT32_MAX - 2, 1, 4));\n",
      "explanation": "## 解题思路\n\n无符号差值表示模 2³² 的已过时间。只要真实经过时间小于一整圈，相减就能跨越一次计数回绕。\n\n## 手推一遍\n\n`FFFFFFFD → FFFFFFFE → FFFFFFFF → 0 → 1` 一共走四步，`(uint32_t)(1 - 0xFFFFFFFD)` 得到 4。\n\n## 复盘检查\n\n时间和空间均 O(1)。试把两次观测的间隔加上一整圈，解释为什么两个快照已不足以判断。",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\nbool expired(uint32_t start, uint32_t now, uint32_t timeout);\n\nbool expired(uint32_t start, uint32_t now, uint32_t timeout)\n{\n    return (uint32_t)(now - start) >= timeout;\n}"
    },
    {
      "id": "18",
      "title": "按键消抖",
      "level": "中等",
      "topic": "时间与状态机",
      "tags": "状态机 · GPIO",
      "body": "## 题目描述\n\n每 1 ms 采一次原始按键值。连续 20 次同一电平才更新稳定状态，第一次观测计为 1 次。初始为释放，状态改变时分别发出一次按下或释放事件，长按期间不重复发按下事件。\n\nTick 每毫秒递增一次。题中所有需要比较的真实时间间隔都小于一次完整回绕。\n\n## 示例\n\n**输入**\n\n```text\n原始采样 = 按下 19 次，释放 1 次，按下 20 次，再保持按下 30 次\n```\n\n**输出**\n\n```text\n只产生 1 个按下事件，发生在第二段连续按下的第 20 次采样\n```\n\n第一次按下序列被释放打断，需要重新累计连续次数。\n\n## 约束\n\n每 1 ms 采样一次；初始为释放；首次观测计作第 1 次。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n\ntypedef struct Debouncer Debouncer;\n\ntypedef enum {\n    BUTTON_NO_EVENT,\n    BUTTON_PRESSED,\n    BUTTON_RELEASED\n} ButtonEvent;\n\nvoid debounce_init(Debouncer *button);\nButtonEvent debounce_sample(Debouncer *button, bool raw_pressed);\n```\n\n根据题目描述自行补全状态结构体。\n\n## 更多自测用例\n\n按下 19 次后采到释放，应无事件；随后连续按下 20 次发一次，再保持按下 30 次也只发过一次。连续释放 20 次发释放事件。\n\n<details>\n<summary>面试追问</summary>\n\n实际使用不定期轮询时，如何改用经过时间检查？离散采样能否证明两次采样之间始终稳定？\n\n</details>",
      "starter": "#include <stdbool.h>\n\ntypedef struct Debouncer Debouncer;\n\ntypedef enum {\n    BUTTON_NO_EVENT,\n    BUTTON_PRESSED,\n    BUTTON_RELEASED\n} ButtonEvent;\n\nvoid debounce_init(Debouncer *button);\nButtonEvent debounce_sample(Debouncer *button, bool raw_pressed);",
      "cases": "// CASE Bounce, press, hold and release\nDebouncer button;\ndebounce_init(&button);\nfor (int i = 0; i < 19; ++i) assert(debounce_sample(&button, true) == BUTTON_NO_EVENT);\nassert(debounce_sample(&button, false) == BUTTON_NO_EVENT);\nfor (int i = 0; i < 19; ++i) assert(debounce_sample(&button, true) == BUTTON_NO_EVENT);\nassert(debounce_sample(&button, true) == BUTTON_PRESSED);\nfor (int i = 0; i < 30; ++i) assert(debounce_sample(&button, true) == BUTTON_NO_EVENT);\nfor (int i = 0; i < 19; ++i) assert(debounce_sample(&button, false) == BUTTON_NO_EVENT);\nassert(debounce_sample(&button, false) == BUTTON_RELEASED);\n",
      "explanation": "## 解题思路\n\n分别保留稳定值、候选值和候选连续次数。原始输入变化时计数回到 1，只有连续 20 次且候选不同于稳定值才发事件。\n\n## 手推一遍\n\n按住 19 次后采到一次释放，候选立即切换。下一次按下重新从 1 开始，直到第 20 次才发按下。\n\n## 复盘检查\n\n每次采样 O(1)。计数在阈值饱和，长按既不会重复发事件，也不会因为计数回绕留下隐患。",
      "solution": "#include <stdbool.h>\n\ntypedef struct Debouncer Debouncer;\n\ntypedef enum {\n    BUTTON_NO_EVENT,\n    BUTTON_PRESSED,\n    BUTTON_RELEASED\n} ButtonEvent;\n\nvoid debounce_init(Debouncer *button);\nButtonEvent debounce_sample(Debouncer *button, bool raw_pressed);\n\nstruct Debouncer {\n    bool stable;\n    bool candidate;\n    unsigned consecutive;\n};\n\nvoid debounce_init(Debouncer *button)\n{\n    *button = (Debouncer){0};\n}\n\nButtonEvent debounce_sample(Debouncer *button, bool raw_pressed)\n{\n    if (raw_pressed != button->candidate) {\n        button->candidate = raw_pressed;\n        button->consecutive = 1;\n    } else if (button->consecutive < 20) {\n        ++button->consecutive;\n    }\n    if (button->consecutive == 20 && button->stable != button->candidate) {\n        button->stable = button->candidate;\n        return button->stable ? BUTTON_PRESSED : BUTTON_RELEASED;\n    }\n    return BUTTON_NO_EVENT;\n}"
    },
    {
      "id": "19",
      "title": "周期调度",
      "level": "中等",
      "topic": "时间与状态机",
      "tags": "Tick · 调度",
      "body": "## 题目描述\n\n每隔 100 ms 应执行一次采样。轮询迟到时最多执行一次，跳过错过的周期，下一次仍按起点加周期整数倍的相位安排。用 Tick 初始化起点，返回本次轮询是否需要执行。每次轮询以常数时间处理。\n\nTick 每毫秒递增一次。题中所有需要比较的真实时间间隔都小于一次完整回绕。\n\n## 示例\n\n**输入**\n\n```text\n起点 = 0, 轮询时刻 = [99, 100, 355, 399, 400]\n```\n\n**输出**\n\n```text\n[false, true, true, false, true]\n```\n\n355 ms 时处理一次逾期采样，相位仍对齐到 400 ms。\n\n## 约束\n\n周期为 100 ms；每次调用最多报告一次执行；每次轮询为常数时间。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct PeriodicTask PeriodicTask;\n\nvoid periodic_init(PeriodicTask *task, uint32_t start);\nbool periodic_poll(PeriodicTask *task, uint32_t now);\n```\n\n根据题目描述自行补全状态结构体。\n\n## 更多自测用例\n\n起点 0，依次轮询 `99,100,355,399,400`，只在 `100,355,400` 执行。起点 `UINT32_MAX - 49`，Tick 49 未到期，Tick 50 到期。\n\n<details>\n<summary>面试追问</summary>\n\n如果代码每次运行完都用当前 Tick 作为新起点，长期运行时会出现什么变化？\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct PeriodicTask PeriodicTask;\n\nvoid periodic_init(PeriodicTask *task, uint32_t start);\nbool periodic_poll(PeriodicTask *task, uint32_t now);",
      "cases": "// CASE Retain phase after a late poll\nPeriodicTask task;\nperiodic_init(&task, 0);\nassert(!periodic_poll(&task, 99));\nassert(periodic_poll(&task, 100));\nassert(periodic_poll(&task, 355));\nassert(!periodic_poll(&task, 399));\nassert(periodic_poll(&task, 400));\n// CASE Counter wraps before deadline\nPeriodicTask task;\nperiodic_init(&task, UINT32_MAX - 49);\nassert(!periodic_poll(&task, 49));\nassert(periodic_poll(&task, 50));\n",
      "explanation": "## 解题思路\n\n保存上一个计划相位，不直接保存轮询的实际时刻。用整除计算跨过的完整周期，一次推进到最近的计划相位。\n\n## 手推一遍\n\n实际在 355 ms 轮询时从计划相位 100 前进两个周期，到 300。下一次仍然在 400 成立。\n\n## 复盘检查\n\n每次 O(1)。用 `anchor = now` 作对照，手算下一次触发时刻。",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct PeriodicTask PeriodicTask;\n\nvoid periodic_init(PeriodicTask *task, uint32_t start);\nbool periodic_poll(PeriodicTask *task, uint32_t now);\n\nstruct PeriodicTask {\n    uint32_t anchor;\n};\n\nvoid periodic_init(PeriodicTask *task, uint32_t start)\n{\n    task->anchor = start;\n}\n\nbool periodic_poll(PeriodicTask *task, uint32_t now)\n{\n    uint32_t elapsed = (uint32_t)(now - task->anchor);\n    uint32_t cycles = elapsed / 100u;\n    if (cycles == 0) return false;\n    task->anchor += cycles * 100u;\n    return true;\n}"
    },
    {
      "id": "20",
      "title": "重试状态机",
      "level": "中等",
      "topic": "时间与状态机",
      "tags": "状态机 · 超时",
      "body": "## 题目描述\n\n实现发送后等 ACK 的状态机。收到启动事件立即发送，100 ms 内未确认则重发，最多发送 3 次，第三次等待超时后报告失败。每次处理一个带时间戳的输入，接收事件只处理 ACK，超时由轮询事件推动。结束后忽略重复 ACK。恰在期限上，按实际调用的事件顺序决定先处理哪一条。\n\nTick 每毫秒递增一次。题中所有需要比较的真实时间间隔都小于一次完整回绕。\n\n## 示例\n\n**输入**\n\n```text\n事件 = [START@0, POLL@100, ACK@180, POLL@200]\n```\n\n**输出**\n\n```text\n动作 = [SEND, SEND, SUCCESS, NONE]\n```\n\n第一次轮询触发重发，随后确认到达，状态机完成请求。\n\n## 约束\n\n最多发送三次；超时由轮询推进；同一 Tick 以内按调用顺序处理。\n\n## C 接口\n\n```c\n#include <stdint.h>\n\ntypedef struct RetryMachine RetryMachine;\n\ntypedef enum { RETRY_START, RETRY_ACK, RETRY_POLL } RetryEvent;\ntypedef enum { RETRY_NONE, RETRY_SEND, RETRY_SUCCESS, RETRY_FAILURE } RetryAction;\n\nvoid retry_init(RetryMachine *machine);\nRetryAction retry_step(RetryMachine *machine, RetryEvent event, uint32_t now);\n```\n\n根据题目描述自行补全状态结构体。\n\n## 更多自测用例\n\n`t=0` 启动，`100`、`200` 轮询分别重发，`300` 报告失败。另测第二次发送后收到 ACK、结束后重复 ACK，以及 `t=100` 先传 ACK 和先传轮询两种情况。\n\n<details>\n<summary>面试追问</summary>\n\n如果前一次会话的 ACK 延迟到下一次会话，怎样让状态机识别它属于哪次请求？\n\n</details>",
      "starter": "#include <stdint.h>\n\ntypedef struct RetryMachine RetryMachine;\n\ntypedef enum { RETRY_START, RETRY_ACK, RETRY_POLL } RetryEvent;\ntypedef enum { RETRY_NONE, RETRY_SEND, RETRY_SUCCESS, RETRY_FAILURE } RetryAction;\n\nvoid retry_init(RetryMachine *machine);\nRetryAction retry_step(RetryMachine *machine, RetryEvent event, uint32_t now);",
      "cases": "// CASE Exhaust retries then ignore late ACK\nRetryMachine machine;\nretry_init(&machine);\nassert(retry_step(&machine, RETRY_START, 0) == RETRY_SEND);\nassert(retry_step(&machine, RETRY_POLL, 99) == RETRY_NONE);\nassert(retry_step(&machine, RETRY_POLL, 100) == RETRY_SEND);\nassert(retry_step(&machine, RETRY_POLL, 200) == RETRY_SEND);\nassert(retry_step(&machine, RETRY_POLL, 300) == RETRY_FAILURE);\nassert(retry_step(&machine, RETRY_ACK, 301) == RETRY_NONE);\n// CASE ACK before poll at the same tick\nRetryMachine machine;\nretry_init(&machine);\nassert(retry_step(&machine, RETRY_START, 0) == RETRY_SEND);\nassert(retry_step(&machine, RETRY_ACK, 100) == RETRY_SUCCESS);\nassert(retry_step(&machine, RETRY_POLL, 100) == RETRY_NONE);\n",
      "explanation": "## 解题思路\n\n只有等待 ACK 时才处理确认和超时。每次发送记录真实发送时刻，轮询超时后才消耗下一次重试机会。\n\n## 手推一遍\n\n0 ms 发送、100 ms 重发、200 ms 再发、300 ms 失败。如果 100 ms 先收到 ACK，后来的同刻轮询不会重发。\n\n## 复盘检查\n\n单步 O(1)。等待中收到重复 START 时示例选择忽略。跨会话的旧 ACK 需要请求标识才能与当前请求区分。",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct RetryMachine RetryMachine;\n\ntypedef enum { RETRY_START, RETRY_ACK, RETRY_POLL } RetryEvent;\ntypedef enum { RETRY_NONE, RETRY_SEND, RETRY_SUCCESS, RETRY_FAILURE } RetryAction;\n\nvoid retry_init(RetryMachine *machine);\nRetryAction retry_step(RetryMachine *machine, RetryEvent event, uint32_t now);\n\nstruct RetryMachine {\n    uint32_t sent_at;\n    unsigned attempts;\n    bool awaiting;\n};\n\nvoid retry_init(RetryMachine *machine)\n{\n    *machine = (RetryMachine){0};\n}\n\nRetryAction retry_step(RetryMachine *machine, RetryEvent event, uint32_t now)\n{\n    if (event == RETRY_START && !machine->awaiting) {\n        machine->attempts = 1;\n        machine->sent_at = now;\n        machine->awaiting = true;\n        return RETRY_SEND;\n    }\n    if (!machine->awaiting) return RETRY_NONE;\n    if (event == RETRY_ACK) {\n        machine->awaiting = false;\n        return RETRY_SUCCESS;\n    }\n    if (event != RETRY_POLL || (uint32_t)(now - machine->sent_at) < 100u) {\n        return RETRY_NONE;\n    }\n    if (machine->attempts >= 3) {\n        machine->awaiting = false;\n        return RETRY_FAILURE;\n    }\n    ++machine->attempts;\n    machine->sent_at = now;\n    return RETRY_SEND;\n}"
    },
    {
      "id": "21",
      "title": "中断收字节",
      "level": "中等",
      "topic": "中断与 RTOS",
      "tags": "中断 · FIFO",
      "body": "## 题目描述\n\n复用 13 的 FIFO，定义 `uart_rx_isr(byte)` 和 `uart_rx_task_step()`。模拟中断收到字节并入队，任务从队列按序取出；满时丢弃当前字节并累加丢包计数。写清真实环境中保护 `push`、`pop` 和计数读写的位置，给出临界区或专门的单生产者单消费者方案及其前提。宿主机练习用调用序列模拟。\n\n## 示例\n\n**输入**\n\n```text\n中断依次收到 [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]，随后任务取空\n```\n\n**输出**\n\n```text\n任务依次收到 [1, 2, 3, 4, 5, 6, 7, 8]，丢弃计数 = 2\n```\n\n队列已满时，中断收到的新字节被丢弃。\n\n## 约束\n\n复用第 13 题的 8 字节 FIFO；每次任务步骤最多取 1 字节。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct UartRx UartRx;\n\nvoid uart_rx_init(UartRx *rx);\nvoid uart_rx_isr(UartRx *rx, uint8_t byte);\nbool uart_rx_task_step(UartRx *rx, uint8_t *out);\nuint32_t uart_rx_dropped(UartRx *rx);\n```\n\n根据题目描述自行补全状态结构体。\n\n## 更多自测用例\n\n容量为 8 时，中断连续递送 10 个字节，任务按序读取前 8 个，丢包计数为 2；消费后可继续接收。手推中断在任务更新共享成员期间到来的场景。\n\n<details>\n<summary>面试追问</summary>\n\n`volatile` 能否使 `count++` 成为原子操作？中断和任务从各自的上下文进入临界区时，要考虑哪些限制？\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct UartRx UartRx;\n\nvoid uart_rx_init(UartRx *rx);\nvoid uart_rx_isr(UartRx *rx, uint8_t byte);\nbool uart_rx_task_step(UartRx *rx, uint8_t *out);\nuint32_t uart_rx_dropped(UartRx *rx);",
      "cases": "// CASE Preserve FIFO order and account for dropped bytes\nUartRx rx;\nuart_rx_init(&rx);\nuint8_t out = 0;\nfor (uint8_t i = 1; i <= 10; ++i) uart_rx_isr(&rx, i);\nassert(uart_rx_dropped(&rx) == 2);\nfor (uint8_t i = 1; i <= 8; ++i) assert(uart_rx_task_step(&rx, &out) && out == i);\nassert(!uart_rx_task_step(&rx, &out));\nuart_rx_isr(&rx, 42);\nassert(uart_rx_task_step(&rx, &out) && out == 42);\n",
      "explanation": "## 解题思路\n\n中断只搬字节并记丢弃数，任务从 FIFO 取出一个字节。宿主机示例顺序调用，设备上要用与 ISR 优先级匹配的临界区保护共享状态，或使用经过验证的 SPSC 队列。\n\n## 手推一遍\n\n连续收 10 字节时前 8 个进入 FIFO，后 2 个只增加 `dropped`。任务取到前 8 个后，FIFO 又可接收。\n\n## 复盘检查\n\n单次 O(1)。想象任务对 `count--` 做到读、还没写回时被 ISR 抢占，就能解释为什么 `volatile` 解决不了。",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct UartRx UartRx;\n\nvoid uart_rx_init(UartRx *rx);\nvoid uart_rx_isr(UartRx *rx, uint8_t byte);\nbool uart_rx_task_step(UartRx *rx, uint8_t *out);\nuint32_t uart_rx_dropped(UartRx *rx);\n\nstruct UartRx {\n    uint8_t fifo[8];\n    unsigned head;\n    unsigned count;\n    uint32_t dropped;\n};\n\nvoid uart_rx_init(UartRx *rx)\n{\n    *rx = (UartRx){0};\n}\n\n/* The host exercise calls ISR and task functions sequentially.\n * On target protect enqueue, dequeue and counter snapshots with\n * a platform critical section that masks the corresponding IRQ. */\nvoid uart_rx_isr(UartRx *rx, uint8_t byte)\n{\n    if (rx->count == 8) {\n        ++rx->dropped;\n        return;\n    }\n    rx->fifo[(rx->head + rx->count) % 8] = byte;\n    ++rx->count;\n}\n\nbool uart_rx_task_step(UartRx *rx, uint8_t *out)\n{\n    if (rx->count == 0) return false;\n    *out = rx->fifo[rx->head];\n    rx->head = (rx->head + 1) % 8;\n    --rx->count;\n    return true;\n}\n\nuint32_t uart_rx_dropped(UartRx *rx)\n{\n    return rx->dropped;\n}"
    },
    {
      "id": "22",
      "title": "任务间消息交接",
      "level": "中等",
      "topic": "中断与 RTOS",
      "tags": "RTOS · 消息队列",
      "body": "## 题目描述\n\n采样任务每次写入一个本地样本结构体，处理任务稍后读取。实现一个深度 3 的队列模拟，入队成功后保存结构体的值。结构体包含 Tick、温度、状态标志，队列满返回失败且保留旧样本。\n\n## 示例\n\n**输入**\n\n```text\nsample.temperature = 25\nsend(sample)\nsample.temperature = 99\nreceive()\n```\n\n**输出**\n\n```text\n收到的温度是 25\n```\n\n队列保存发送当时的结构体副本。\n\n## 约束\n\n队列深度为 3；满时发送失败并保留旧样本。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct {\n    uint32_t tick;\n    int16_t temperature;\n    uint8_t flags;\n} SampleMessage;\n\ntypedef struct SampleQueue SampleQueue;\n\nvoid sample_queue_init(SampleQueue *queue);\nbool sample_send(SampleQueue *queue, const SampleMessage *sample);\nbool sample_receive(SampleQueue *queue, SampleMessage *out);\n```\n\n根据题目描述自行补全状态结构体。\n\n## 更多自测用例\n\n入队后立即修改原结构体，读出的仍是入队时的值。连续发 4 条，前 3 条保留且顺序一致，第 4 条失败。\n\n<details>\n<summary>面试追问</summary>\n\n将来大块数据需要传指针，发送成功、发送失败、消费结束时分别由谁归还缓冲区？\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct {\n    uint32_t tick;\n    int16_t temperature;\n    uint8_t flags;\n} SampleMessage;\n\ntypedef struct SampleQueue SampleQueue;\n\nvoid sample_queue_init(SampleQueue *queue);\nbool sample_send(SampleQueue *queue, const SampleMessage *sample);\nbool sample_receive(SampleQueue *queue, SampleMessage *out);",
      "cases": "// CASE Snapshot sample values and preserve queue order\nSampleQueue queue;\nsample_queue_init(&queue);\nSampleMessage sample = {50, 25, 3}, output = {0};\nassert(sample_send(&queue, &sample));\nsample.temperature = 99;\nassert(sample_send(&queue, &sample));\nsample.temperature = -5;\nassert(sample_send(&queue, &sample));\nassert(!sample_send(&queue, &sample));\nassert(sample_receive(&queue, &output) && output.temperature == 25);\nassert(output.tick == 50 && output.flags == 3);\nassert(sample_receive(&queue, &output) && output.temperature == 99);\nassert(sample_receive(&queue, &output) && output.temperature == -5);\n",
      "explanation": "## 解题思路\n\n将结构体的值复制到队列槽，生产者可以复用本地对象。取出时再复制到接收方提供的对象。\n\n## 手推一遍\n\n把温度 25 入队，再把原对象改成 99，队列里已经保存的那份仍为 25。如果队列只存指针，就会观察到同一个对象的变化。\n\n## 复盘检查\n\n固定大小消息的队列操作 O(1)。多任务版还需要同步；传递大对象指针时需要另外定义所有权。",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct {\n    uint32_t tick;\n    int16_t temperature;\n    uint8_t flags;\n} SampleMessage;\n\ntypedef struct SampleQueue SampleQueue;\n\nvoid sample_queue_init(SampleQueue *queue);\nbool sample_send(SampleQueue *queue, const SampleMessage *sample);\nbool sample_receive(SampleQueue *queue, SampleMessage *out);\n\nstruct SampleQueue {\n    SampleMessage slots[3];\n    unsigned head;\n    unsigned count;\n};\n\nvoid sample_queue_init(SampleQueue *queue)\n{\n    *queue = (SampleQueue){0};\n}\n\nbool sample_send(SampleQueue *queue, const SampleMessage *sample)\n{\n    if (queue->count == 3) return false;\n    queue->slots[(queue->head + queue->count) % 3] = *sample;\n    ++queue->count;\n    return true;\n}\n\nbool sample_receive(SampleQueue *queue, SampleMessage *out)\n{\n    if (queue->count == 0) return false;\n    *out = queue->slots[queue->head];\n    queue->head = (queue->head + 1) % 3;\n    --queue->count;\n    return true;\n}"
    },
    {
      "id": "23",
      "title": "共享计数快照",
      "level": "中等",
      "topic": "中断与 RTOS",
      "tags": "中断 · 临界区",
      "body": "## 题目描述\n\n中断每收到一个字节就增加 `rx_total`，其中丢弃的字节再增加 `rx_dropped`。任务必须取得来自同一时刻的一对计数。写出读快照函数，以 `enter`、`exit` 模拟平台提供的临界区；同一中断独占写入，且该临界区能屏蔽这个中断直到读取结束。\n\n## 示例\n\n**输入**\n\n```text\n初始 rx_total = 100，rx_dropped = 3\n读一次快照，模拟一次丢弃，再读一次快照\n```\n\n**输出**\n\n```text\n第一次 = (100, 3)\n第二次 = (101, 4)\n```\n\n一次丢弃也算一次接收，所以两个计数都增加。\n\n## 约束\n\n中断独占写入；临界区覆盖两项读取并屏蔽该中断。\n\n## C 接口\n\n```c\n#include <stdint.h>\n\ntypedef struct {\n    uint32_t rx_total;\n    uint32_t rx_dropped;\n} RxCounters;\n\nRxCounters take_rx_snapshot(const volatile RxCounters *shared);\n```\n\n## 更多自测用例\n\n先取 `(100,3)`；再模拟一次丢弃的新字节，下一次应取 `(101,4)`。手推中断若在两次读之间到来，无保护时可能拼出 `(100,4)`。\n\n<details>\n<summary>面试追问</summary>\n\n如果两个计数分别做成原子变量，一次读出的两个值就来自同一时刻吗？\n\n</details>",
      "starter": "#include <stdint.h>\n\ntypedef struct {\n    uint32_t rx_total;\n    uint32_t rx_dropped;\n} RxCounters;\n\nRxCounters take_rx_snapshot(const volatile RxCounters *shared);",
      "cases": "// CASE Snapshot before and after one dropped byte\nvolatile RxCounters shared = {100, 3};\nRxCounters output = take_rx_snapshot(&shared);\nassert(output.rx_total == 100 && output.rx_dropped == 3);\n++shared.rx_total;\n++shared.rx_dropped;\noutput = take_rx_snapshot(&shared);\nassert(output.rx_total == 101 && output.rx_dropped == 4);\n",
      "explanation": "## 解题思路\n\n要保证两个字段来自同一时刻。在读取第一个字段前关闭写入 IRQ，在两项读取结束后恢复之前的屏蔽状态。\n\n## 手推一遍\n\n原值 `(100,3)`。如果任务先读总计 100，再被一次丢弃事件抢占，返回后可能读到丢弃数 4，构造出从未存在的 `(100,4)`。\n\n## 复盘检查\n\n读取 O(1)。示例的 `enter/exit` 是宿主机占位，真正上板应接入能屏蔽写入 IRQ 的平台实现，并保持访问顺序。",
      "solution": "#include <stdint.h>\n\ntypedef struct {\n    uint32_t rx_total;\n    uint32_t rx_dropped;\n} RxCounters;\n\nRxCounters take_rx_snapshot(const volatile RxCounters *shared);\n\n/* Host-only placeholders. A target port saves and restores the\n * interrupt mask and masks the writer IRQ between these calls. */\nstatic unsigned snapshot_enter(void)\n{\n    return 0;\n}\n\nstatic void snapshot_exit(unsigned saved)\n{\n    (void)saved;\n}\n\nRxCounters take_rx_snapshot(const volatile RxCounters *shared)\n{\n    unsigned saved = snapshot_enter();\n    RxCounters snapshot = {shared->rx_total, shared->rx_dropped};\n    snapshot_exit(saved);\n    return snapshot;\n}"
    },
    {
      "id": "24",
      "title": "多任务事件处理",
      "level": "中等",
      "topic": "中断与 RTOS",
      "tags": "RTOS · 队列 · 事件",
      "body": "## 题目描述\n\n模拟两个生产者向一个消费者交付事件。更新配置事件必须按接收顺序处理，刷新界面事件可以合并为一个待处理标记。用固定容量的更新队列和刷新标记实现：每次消费优先处理一条更新，更新队列空时处理刷新；更新满时返回失败给调用者，刷新合并不占队列槽。测试容量取 2。\n\n## 示例\n\n**输入**\n\n```text\n请求 = [刷新, 刷新, 更新A, 更新B, 更新C]，然后取空\n```\n\n**输出**\n\n```text\n更新C 入队失败\n消费顺序 = [更新A, 更新B, 刷新]\n```\n\n两次刷新合并成一次，更新队列只有两个槽。\n\n## 约束\n\n更新 FIFO 容量为 2；刷新标记独立；每次优先取一个更新。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct EventQueue EventQueue;\n\ntypedef enum { EVENT_NONE, EVENT_UPDATE, EVENT_REFRESH } EventKind;\n\nvoid event_queue_init(EventQueue *queue);\nbool submit_update(EventQueue *queue, uint32_t value);\nvoid request_refresh(EventQueue *queue);\nEventKind consume_event(EventQueue *queue, uint32_t *update_out);\n```\n\n根据题目描述自行补全状态结构体。\n\n## 更多自测用例\n\n连续三次触发刷新，只消费到一次；发送更新 A、B、C，C 失败；同时有待刷新的情况下，消费顺序为 A、B、刷新。\n\n<details>\n<summary>面试追问</summary>\n\n持续有更新时，刷新可能等多久？如果加一条最长等待时间要求，应该怎样改调度？\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct EventQueue EventQueue;\n\ntypedef enum { EVENT_NONE, EVENT_UPDATE, EVENT_REFRESH } EventKind;\n\nvoid event_queue_init(EventQueue *queue);\nbool submit_update(EventQueue *queue, uint32_t value);\nvoid request_refresh(EventQueue *queue);\nEventKind consume_event(EventQueue *queue, uint32_t *update_out);",
      "cases": "// CASE Refresh coalescing and update priority\nEventQueue queue;\nevent_queue_init(&queue);\nuint32_t out = 0;\nrequest_refresh(&queue);\nrequest_refresh(&queue);\nrequest_refresh(&queue);\nassert(submit_update(&queue, 10));\nassert(submit_update(&queue, 20));\nassert(!submit_update(&queue, 30));\nassert(consume_event(&queue, &out) == EVENT_UPDATE && out == 10);\nassert(consume_event(&queue, &out) == EVENT_UPDATE && out == 20);\nassert(consume_event(&queue, &out) == EVENT_REFRESH);\nassert(consume_event(&queue, &out) == EVENT_NONE);\n",
      "explanation": "## 解题思路\n\n更新是要保序的数据，刷新是可合并的通知。用 FIFO 保存更新，用一个标记保存是否需要刷新，消费更新时不要提前清除刷新标记。\n\n## 手推一遍\n\n收到刷新、刷新、A、B、C，容量只有 2，因此拒绝 C。消费依次得到 A、B、一次刷新。\n\n## 复盘检查\n\n每步 O(1)。更新持续不断时刷新可能饥饿，可考虑刷新截止时间或限制连续消费更新的数量。",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct EventQueue EventQueue;\n\ntypedef enum { EVENT_NONE, EVENT_UPDATE, EVENT_REFRESH } EventKind;\n\nvoid event_queue_init(EventQueue *queue);\nbool submit_update(EventQueue *queue, uint32_t value);\nvoid request_refresh(EventQueue *queue);\nEventKind consume_event(EventQueue *queue, uint32_t *update_out);\n\nstruct EventQueue {\n    uint32_t updates[2];\n    unsigned head;\n    unsigned count;\n    bool refresh;\n};\n\nvoid event_queue_init(EventQueue *queue)\n{\n    *queue = (EventQueue){0};\n}\n\nbool submit_update(EventQueue *queue, uint32_t value)\n{\n    if (queue->count == 2) return false;\n    queue->updates[(queue->head + queue->count) % 2] = value;\n    ++queue->count;\n    return true;\n}\n\nvoid request_refresh(EventQueue *queue)\n{\n    queue->refresh = true;\n}\n\nEventKind consume_event(EventQueue *queue, uint32_t *update_out)\n{\n    if (queue->count > 0) {\n        *update_out = queue->updates[queue->head];\n        queue->head = (queue->head + 1) % 2;\n        --queue->count;\n        return EVENT_UPDATE;\n    }\n    if (queue->refresh) {\n        queue->refresh = false;\n        return EVENT_REFRESH;\n    }\n    return EVENT_NONE;\n}"
    },
    {
      "id": "25",
      "title": "UART 接收与命令解析",
      "level": "困难",
      "topic": "综合实战",
      "tags": "UART · 状态机 · FIFO",
      "body": "## 题目描述\n\n接通 **中断接收 → FIFO → 任务取字节 → 帧解析 → 命令分发**。复用 13、15、21。设载荷 `{0x01, value}` 表示设置周期，`value` 允许 1–60；载荷 `{0x02}` 表示查询周期。初始周期为 10。未知命令、命令长度错误和参数越界均报告失败，周期保持原值。模拟任务每次最多处理 4 字节。\n\n## 示例\n\n**输入**\n\n```text\n中断接收设置帧 [AA, 02, 01, 1E, 1D]\n任务处理到帧结束后再接收查询帧 [AA, 01, 02, 03]\n```\n\n**输出**\n\n```text\n设置成功，查询返回周期 30\n```\n\n第一帧的值是 `0x1E`，等于十进制 30。\n\n## 约束\n\n示例帧用十六进制表示；设置周期范围 1–60；任务每次最多处理 4 字节。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct UartCommands UartCommands;\ntypedef void (*CommandReply)(bool ok, uint8_t current_period, void *context);\n\nvoid uart_commands_init(UartCommands *app, CommandReply reply, void *context);\nvoid uart_commands_rx_isr(UartCommands *app, uint8_t byte);\nvoid uart_commands_task_step(UartCommands *app);\n```\n\n根据题目描述自行补全状态结构体。\n\n## 更多自测用例\n\n完整命令分批被任务取走后设置成功，随后查询得到新周期；两个合法命令连续到达且未溢出时按序处理；坏校验和非法参数均不能更新周期。接收溢出后，清空旧接收数据与解析状态，再验证下一条完整新帧能正常解析。\n\n<details>\n<summary>面试追问</summary>\n\n检测到 FIFO 丢字节时，任务要在什么时刻丢弃旧数据与解析状态？清空 FIFO 与 ISR 入队如何协调？先解释，再写入设计约定。\n\n</details>",
      "starter": "#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct UartCommands UartCommands;\ntypedef void (*CommandReply)(bool ok, uint8_t current_period, void *context);\n\nvoid uart_commands_init(UartCommands *app, CommandReply reply, void *context);\nvoid uart_commands_rx_isr(UartCommands *app, uint8_t byte);\nvoid uart_commands_task_step(UartCommands *app);",
      "cases": "typedef struct { unsigned count; bool ok; uint8_t period; } PracticeReplies;\nstatic void practice_reply(bool ok, uint8_t period, void *context) {\n    PracticeReplies *reply = context;\n    ++reply->count;\n    reply->ok = ok;\n    reply->period = period;\n}\nstatic void practice_uart_send(UartCommands *app, const uint8_t *data, unsigned size) {\n    for (unsigned i = 0; i < size; ++i) uart_commands_rx_isr(app, data[i]);\n    uart_commands_task_step(app);\n    uart_commands_task_step(app);\n}\n// CASE Fragmented set command followed by query\nUartCommands app;\nPracticeReplies reply = {0};\nconst uint8_t set[] = {0xAA, 2, 1, 30, 0x1D};\nconst uint8_t query[] = {0xAA, 1, 2, 3};\nuart_commands_init(&app, practice_reply, &reply);\nfor (unsigned i = 0; i < sizeof set; ++i) uart_commands_rx_isr(&app, set[i]);\nuart_commands_task_step(&app);\nassert(reply.count == 0);\nuart_commands_task_step(&app);\nassert(reply.count == 1 && reply.ok && reply.period == 30);\npractice_uart_send(&app, query, sizeof query);\nassert(reply.count == 2 && reply.ok && reply.period == 30);\n// CASE Bad checksum and invalid period preserve configuration\nUartCommands app;\nPracticeReplies reply = {0};\nconst uint8_t corrupted[] = {0xAA, 2, 1, 30, 0};\nconst uint8_t invalid[] = {0xAA, 2, 1, 0, 3};\nconst uint8_t query[] = {0xAA, 1, 2, 3};\nuart_commands_init(&app, practice_reply, &reply);\npractice_uart_send(&app, corrupted, sizeof corrupted);\npractice_uart_send(&app, invalid, sizeof invalid);\nassert(!reply.ok);\npractice_uart_send(&app, query, sizeof query);\nassert(reply.ok && reply.period == 10);\n",
      "explanation": "## 解题思路\n\n接收队列、解析状态和命令校验分层。ISR 只入队，任务最多取四字节。发现丢字节后先丢弃当前缓冲数据和半帧，下一段输入再找帧头。\n\n## 手推一遍\n\n输入 `AA 02 01 1E 1D` 时，第一次任务处理四字节，周期保留 10。第二次消费校验并确认合法后才更新为 30。\n\n## 复盘检查\n\n每个字节 O(1)。单线程模拟中批量清状态即可，设备版要保护溢出标志、队列清理和 ISR 入队的交接。",
      "solution": "#include <stdbool.h>\n#include <stdint.h>\n\ntypedef struct UartCommands UartCommands;\ntypedef void (*CommandReply)(bool ok, uint8_t current_period, void *context);\n\nvoid uart_commands_init(UartCommands *app, CommandReply reply, void *context);\nvoid uart_commands_rx_isr(UartCommands *app, uint8_t byte);\nvoid uart_commands_task_step(UartCommands *app);\n\nenum CommandState { CMD_HEADER, CMD_LENGTH, CMD_DATA, CMD_CHECK };\n\nstruct UartCommands {\n    uint8_t queue[8];\n    unsigned head;\n    unsigned count;\n    bool lost;\n    enum CommandState state;\n    uint8_t payload[8];\n    unsigned len;\n    unsigned used;\n    uint8_t checksum;\n    uint8_t period;\n    CommandReply reply;\n    void *context;\n};\n\nvoid uart_commands_init(UartCommands *app, CommandReply reply, void *context)\n{\n    *app = (UartCommands){.period = 10, .reply = reply, .context = context};\n}\n\n/* These entry points model sequential ISR/task calls on the host. */\nvoid uart_commands_rx_isr(UartCommands *app, uint8_t byte)\n{\n    if (app->count == 8) {\n        app->lost = true;\n        return;\n    }\n    app->queue[(app->head + app->count) % 8] = byte;\n    ++app->count;\n}\n\nstatic void dispatch_command(UartCommands *app)\n{\n    bool ok = false;\n    if (app->len == 2 && app->payload[0] == 1 &&\n        app->payload[1] >= 1 && app->payload[1] <= 60) {\n        app->period = app->payload[1];\n        ok = true;\n    } else if (app->len == 1 && app->payload[0] == 2) {\n        ok = true;\n    }\n    app->reply(ok, app->period, app->context);\n}\n\nstatic void command_feed(UartCommands *app, uint8_t byte)\n{\n    switch (app->state) {\n    case CMD_HEADER:\n        if (byte == 0xAA) app->state = CMD_LENGTH;\n        break;\n    case CMD_LENGTH:\n        if (byte > sizeof app->payload) {\n            app->state = CMD_HEADER;\n            break;\n        }\n        app->len = byte;\n        app->used = 0;\n        app->checksum = byte;\n        app->state = byte == 0 ? CMD_CHECK : CMD_DATA;\n        break;\n    case CMD_DATA:\n        app->payload[app->used++] = byte;\n        app->checksum ^= byte;\n        if (app->used == app->len) app->state = CMD_CHECK;\n        break;\n    case CMD_CHECK:\n        app->state = CMD_HEADER;\n        if (byte == app->checksum) dispatch_command(app);\n        break;\n    }\n}\n\nvoid uart_commands_task_step(UartCommands *app)\n{\n    if (app->lost) {\n        app->count = 0;\n        app->lost = false;\n        app->state = CMD_HEADER;\n        return;\n    }\n    for (unsigned i = 0; i < 4 && app->count > 0; ++i) {\n        uint8_t byte = app->queue[app->head];\n        app->head = (app->head + 1) % 8;\n        --app->count;\n        command_feed(app, byte);\n    }\n}"
    },
    {
      "id": "26",
      "title": "智能家居事件处理",
      "level": "困难",
      "topic": "综合实战",
      "tags": "状态机 · 消息队列 · 智能家居",
      "body": "## 题目描述\n\n用普通 C 模拟 **按键采样 → 消抖 → 事件队列 → 灯状态更新**，再接入远程命令事件。稳定按下使灯翻转，释放不改变灯；远程命令显式设为开或关。两种事件按成功入队顺序处理。事件队列容量自己定，满时报告失败并增加丢事件计数，旧事件保留。\n\n## 示例\n\n**输入**\n\n```text\n初始灯灭\n先产生稳定按下事件，再提交远程关灯，最后消费两个事件\n```\n\n**输出**\n\n```text\n按下后灯亮，远程关灯后灯灭\n```\n\n两个事件按成功入队的先后顺序执行。\n\n## 约束\n\n队列容量自行选择；满时返回失败、累计丢事件数并保留旧事件。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n\ntypedef struct LampController LampController;\n\nvoid lamp_init(LampController *lamp);\nbool lamp_sample_button(LampController *lamp, bool pressed);\nbool lamp_submit_remote(LampController *lamp, bool on);\nbool lamp_task_step(LampController *lamp);\nbool lamp_is_on(const LampController *lamp);\n```\n\n根据题目描述自行补全状态结构体。\n\n`lamp_sample_button` 在没有事件或事件成功入队时返回 `true`，需要入队但队列已满时返回 `false`。`lamp_task_step` 返回本次是否消费了一条事件。\n\n## 更多自测用例\n\n抖动没有改变灯的状态；长按只翻转一次。均从灯灭开始，按下后接远程关灯，结果为灭；先远程关灯后接按下，结果为亮。补测队列满以及不同来源的事件混合入队。\n\n<details>\n<summary>面试追问</summary>\n\n把远程命令接到 BLE 写入事件时，哪段逻辑只负责接收与投递？灯状态由谁修改？如何避免调用方数据失效后消费者仍持有指针？\n\n</details>",
      "starter": "#include <stdbool.h>\n\ntypedef struct LampController LampController;\n\nvoid lamp_init(LampController *lamp);\nbool lamp_sample_button(LampController *lamp, bool pressed);\nbool lamp_submit_remote(LampController *lamp, bool on);\nbool lamp_task_step(LampController *lamp);\nbool lamp_is_on(const LampController *lamp);",
      "cases": "static void practice_button_hold(LampController *lamp, unsigned count) {\n    for (unsigned i = 0; i < count; ++i) assert(lamp_sample_button(lamp, true));\n}\n// CASE Press then remote off\nLampController lamp;\nlamp_init(&lamp);\nassert(!lamp_is_on(&lamp));\npractice_button_hold(&lamp, 19);\nassert(!lamp_task_step(&lamp));\npractice_button_hold(&lamp, 31);\nassert(lamp_task_step(&lamp) && lamp_is_on(&lamp));\nassert(!lamp_task_step(&lamp));\nassert(lamp_submit_remote(&lamp, false));\nassert(lamp_task_step(&lamp) && !lamp_is_on(&lamp));\n// CASE Remote off then press\nLampController lamp;\nlamp_init(&lamp);\nassert(lamp_submit_remote(&lamp, false));\nassert(lamp_task_step(&lamp) && !lamp_is_on(&lamp));\npractice_button_hold(&lamp, 20);\nassert(lamp_task_step(&lamp) && lamp_is_on(&lamp));\n",
      "explanation": "## 解题思路\n\n只有消费任务更新灯状态。按键事件向队列投递翻转，远程命令投递明确设置。两者经过同一 FIFO 后顺序清晰。\n\n## 手推一遍\n\n灯初始灭，翻转再关得到灭，关再翻转得到亮。长按期间消抖状态没有继续变化，因此只提交一次翻转。\n\n## 复盘检查\n\n每一步 O(1)。队列满时统计丢弃次数，稳定按下仍会被消抖模块记录，因此不会不断重投被丢弃的边沿。",
      "solution": "#include <stdbool.h>\n\ntypedef struct LampController LampController;\n\nvoid lamp_init(LampController *lamp);\nbool lamp_sample_button(LampController *lamp, bool pressed);\nbool lamp_submit_remote(LampController *lamp, bool on);\nbool lamp_task_step(LampController *lamp);\nbool lamp_is_on(const LampController *lamp);\n\nenum LampEvent { LAMP_TOGGLE, LAMP_SET_OFF, LAMP_SET_ON };\n\nstruct LampController {\n    enum LampEvent events[4];\n    unsigned head;\n    unsigned count;\n    unsigned dropped;\n    unsigned consecutive;\n    bool candidate;\n    bool stable;\n    bool on;\n};\n\nvoid lamp_init(LampController *lamp)\n{\n    *lamp = (LampController){0};\n}\n\nstatic bool lamp_post(LampController *lamp, enum LampEvent event)\n{\n    if (lamp->count == 4) {\n        ++lamp->dropped;\n        return false;\n    }\n    lamp->events[(lamp->head + lamp->count) % 4] = event;\n    ++lamp->count;\n    return true;\n}\n\nbool lamp_sample_button(LampController *lamp, bool pressed)\n{\n    if (pressed != lamp->candidate) {\n        lamp->candidate = pressed;\n        lamp->consecutive = 1;\n    } else if (lamp->consecutive < 20) {\n        ++lamp->consecutive;\n    }\n    if (lamp->consecutive == 20 && pressed != lamp->stable) {\n        lamp->stable = pressed;\n        return !pressed || lamp_post(lamp, LAMP_TOGGLE);\n    }\n    return true;\n}\n\nbool lamp_submit_remote(LampController *lamp, bool on)\n{\n    return lamp_post(lamp, on ? LAMP_SET_ON : LAMP_SET_OFF);\n}\n\nbool lamp_task_step(LampController *lamp)\n{\n    if (lamp->count == 0) return false;\n    enum LampEvent event = lamp->events[lamp->head];\n    lamp->head = (lamp->head + 1) % 4;\n    --lamp->count;\n    lamp->on = event == LAMP_TOGGLE ? !lamp->on : event == LAMP_SET_ON;\n    return true;\n}\n\nbool lamp_is_on(const LampController *lamp)\n{\n    return lamp->on;\n}"
    },
    {
      "id": "27",
      "title": "短读与行拼接",
      "level": "中等",
      "topic": "嵌入式 Linux 选练",
      "tags": "Linux · 字节流",
      "body": "## 题目描述\n\n模拟从文件描述符分次读到字节流。写一个消费字节块的函数，把以换行分隔的日志行交给上层。空行合法，最长接受 8 字节正文。超长行丢弃到下一个换行；输入结束时，剩余的不完整行丢弃。\n\n## 示例\n\n**输入**\n\n```text\n分块输入 = [\"a\", \"b\\nc\\n\\n\"]，随后结束\n```\n\n**输出**\n\n```text\n[\"ab\", \"c\", \"\"]\n```\n\n第一行跨两个输入块，最后一个换行产生一条空行。\n\n## 约束\n\n一行最长 8 字节；超长时丢弃至换行；输入结束时丢弃未结束的行。\n\n## C 接口\n\n```c\n#include <stddef.h>\n#include <stdint.h>\n\ntypedef struct LineReader LineReader;\ntypedef void (*LineHandler)(const uint8_t *line, size_t len, void *context);\n\nvoid line_reader_init(LineReader *reader, LineHandler handler, void *context);\nvoid line_reader_feed(LineReader *reader, const uint8_t *chunk, size_t len);\nvoid line_reader_finish(LineReader *reader);\n```\n\n根据题目描述自行补全状态结构体。\n\n## 更多自测用例\n\n依次喂入 `\"a\"`、`\"b\\nc\\n\\n\"`，得到 `\"ab\"`、`\"c\"`、空行。超长行后紧接好行，能正常报告好行。\n\n<details>\n<summary>面试追问</summary>\n\n如果外层使用阻塞或非阻塞文件描述符，短读、暂时无数据和读到末尾分别意味着什么？\n\n</details>",
      "starter": "#include <stddef.h>\n#include <stdint.h>\n\ntypedef struct LineReader LineReader;\ntypedef void (*LineHandler)(const uint8_t *line, size_t len, void *context);\n\nvoid line_reader_init(LineReader *reader, LineHandler handler, void *context);\nvoid line_reader_feed(LineReader *reader, const uint8_t *chunk, size_t len);\nvoid line_reader_finish(LineReader *reader);",
      "cases": "#include <string.h>\ntypedef struct { unsigned count; size_t sizes[4]; uint8_t bytes[4][8]; } PracticeLines;\nstatic void practice_line(const uint8_t *line, size_t len, void *context) {\n    PracticeLines *result = context;\n    assert(result->count < 4 && len <= 8);\n    if (len) memcpy(result->bytes[result->count], line, len);\n    result->sizes[result->count++] = len;\n}\n// CASE Assemble fragmented line and accept empty line\nLineReader reader;\nPracticeLines result = {0};\nline_reader_init(&reader, practice_line, &result);\nline_reader_feed(&reader, (const uint8_t *)\"a\", 1);\nassert(result.count == 0);\nline_reader_feed(&reader, (const uint8_t *)\"b\\nc\\n\\n\", 5);\nline_reader_finish(&reader);\nassert(result.count == 3 && result.sizes[0] == 2 && result.sizes[1] == 1 && result.sizes[2] == 0);\nassert(memcmp(result.bytes[0], \"ab\", 2) == 0 && result.bytes[1][0] == 'c');\n// CASE Recover after long line and discard trailing partial line\nLineReader reader;\nPracticeLines result = {0};\nconst uint8_t bytes[] = \"123456789\\nok\\nend\";\nline_reader_init(&reader, practice_line, &result);\nline_reader_feed(&reader, bytes, sizeof bytes - 1);\nline_reader_finish(&reader);\nassert(result.count == 1 && result.sizes[0] == 2 && memcmp(result.bytes[0], \"ok\", 2) == 0);\n",
      "explanation": "## 解题思路\n\n跨块保留已读字节数。超过上限后进入丢弃状态，直到换行再恢复；收到空行也要回调。\n\n## 手推一遍\n\n块 `a` 只缓存一个字节，后续 `b\\nc\\n\\n` 依次产生 `ab`、`c` 和空行。文件结束时没换行的尾巴被丢弃。\n\n## 复盘检查\n\n输入 n 字节处理 O(n)，行缓存固定。检查正好 8 字节后换行、收到第 9 个普通字节这两条路径。",
      "solution": "#include <stddef.h>\n#include <stdint.h>\n\ntypedef struct LineReader LineReader;\ntypedef void (*LineHandler)(const uint8_t *line, size_t len, void *context);\n\nvoid line_reader_init(LineReader *reader, LineHandler handler, void *context);\nvoid line_reader_feed(LineReader *reader, const uint8_t *chunk, size_t len);\nvoid line_reader_finish(LineReader *reader);\n\n#include <stdbool.h>\n\nstruct LineReader {\n    uint8_t bytes[8];\n    size_t used;\n    bool discarding;\n    LineHandler handler;\n    void *context;\n};\n\nvoid line_reader_init(LineReader *reader, LineHandler handler, void *context)\n{\n    *reader = (LineReader){.handler = handler, .context = context};\n}\n\nvoid line_reader_feed(LineReader *reader, const uint8_t *chunk, size_t len)\n{\n    for (size_t i = 0; i < len; ++i) {\n        uint8_t byte = chunk[i];\n        if (byte == '\\n') {\n            if (!reader->discarding) reader->handler(reader->bytes, reader->used, reader->context);\n            reader->used = 0;\n            reader->discarding = false;\n        } else if (!reader->discarding) {\n            if (reader->used == sizeof reader->bytes) {\n                reader->discarding = true;\n            } else {\n                reader->bytes[reader->used++] = byte;\n            }\n        }\n    }\n}\n\nvoid line_reader_finish(LineReader *reader)\n{\n    reader->used = 0;\n    reader->discarding = false;\n}"
    },
    {
      "id": "28",
      "title": "有界生产者消费者队列",
      "level": "困难",
      "topic": "嵌入式 Linux 选练",
      "tags": "Linux · 并发 · 条件变量",
      "body": "## 题目描述\n\n实现一个容量为 4 的线程安全队列，提供阻塞入队、阻塞出队和关闭操作。关闭后唤醒所有等待者，拒绝新的入队，已入队数据允许取完。取完后每次出队都报告关闭。\n\n## 示例\n\n**输入**\n\n```text\n成功写入 [10, 20]，关闭队列，然后连续读三次\n```\n\n**输出**\n\n```text\n[10, 20, 已关闭]\n```\n\n关闭后可以读完已入队的数据，队列空时返回关闭状态。\n\n## 约束\n\n固定容量 4；关闭时唤醒所有等待者；关闭后拒绝新的入队。\n\n## C 接口\n\n```c\n#include <stdbool.h>\n\ntypedef struct BlockingQueue BlockingQueue;\n\nbool blocking_queue_init(BlockingQueue *queue);\nbool blocking_queue_push(BlockingQueue *queue, int value);\nbool blocking_queue_pop(BlockingQueue *queue, int *out);\nvoid blocking_queue_close(BlockingQueue *queue);\nvoid blocking_queue_destroy(BlockingQueue *queue);\n```\n\n根据题目描述自行补全状态结构体。\n\n`blocking_queue_pop` 成功取出数据时返回 `true`，队列关闭且读空时返回 `false`。所有使用队列的线程退出后再销毁队列。\n\n## 更多自测用例\n\n让消费者在空队列等待、生产者在满队列等待，分别触发关闭；验证两边可退出，已入队条目恰好消费一次。再用至少两个生产者做重复验证。\n\n<details>\n<summary>面试追问</summary>\n\n条件等待为什么要在循环里重查条件？关闭时怎样保证两类等待者都能醒来？\n\n</details>",
      "starter": "#include <stdbool.h>\n\ntypedef struct BlockingQueue BlockingQueue;\n\nbool blocking_queue_init(BlockingQueue *queue);\nbool blocking_queue_push(BlockingQueue *queue, int value);\nbool blocking_queue_pop(BlockingQueue *queue, int *out);\nvoid blocking_queue_close(BlockingQueue *queue);\nvoid blocking_queue_destroy(BlockingQueue *queue);",
      "cases": "#include <pthread.h>\ntypedef struct { BlockingQueue *queue; int value; bool result; } PracticeWait;\nstatic void *practice_wait_pop(void *context) {\n    PracticeWait *wait = context;\n    wait->result = blocking_queue_pop(wait->queue, &wait->value);\n    return NULL;\n}\nstatic void *practice_wait_push(void *context) {\n    PracticeWait *wait = context;\n    wait->result = blocking_queue_push(wait->queue, wait->value);\n    return NULL;\n}\n// CASE Close a full queue and read remaining items\nBlockingQueue queue;\nassert(blocking_queue_init(&queue));\nfor (int i = 0; i < 4; ++i) assert(blocking_queue_push(&queue, i));\nPracticeWait producer = {&queue, 99, true};\npthread_t thread;\nassert(pthread_create(&thread, NULL, practice_wait_push, &producer) == 0);\nblocking_queue_close(&queue);\nassert(pthread_join(thread, NULL) == 0 && !producer.result);\nint value = 0;\nfor (int i = 0; i < 4; ++i) assert(blocking_queue_pop(&queue, &value) && value == i);\nassert(!blocking_queue_pop(&queue, &value));\nblocking_queue_destroy(&queue);\n// CASE Close an empty queue and release consumer\nBlockingQueue queue;\nassert(blocking_queue_init(&queue));\nPracticeWait consumer = {&queue, 0, true};\npthread_t thread;\nassert(pthread_create(&thread, NULL, practice_wait_pop, &consumer) == 0);\nblocking_queue_close(&queue);\nassert(pthread_join(thread, NULL) == 0 && !consumer.result);\nblocking_queue_destroy(&queue);\n",
      "explanation": "## 解题思路\n\n队列内容和关闭状态由同一把锁保护。生产者等待有空位，消费者等待有内容，醒来都要重新检查。close 广播给两类线程，关闭后允许把旧内容取完。\n\n## 手推一遍\n\n队列满时，生产者被唤醒后先查 `closed`，即使出现空位也不再入队。关闭时已有两项，消费者仍可连续取出两项，第三次才返回失败。\n\n## 复盘检查\n\n每次实际入队、出队 O(1)，等待时间取决于调度。销毁之前要等所有使用者退出。参考实现使用 Pthreads，对应现有 GCC `-pthread` 运行环境。等待返回后仍需在锁内重查队列状态，关闭时广播让两类等待者都能重查。 [POSIX 条件等待](https://man7.org/linux/man-pages/man3/pthread_cond_wait.3p.html) · [POSIX 广播与唤醒](https://man7.org/linux/man-pages/man3/pthread_cond_broadcast.3p.html)",
      "solution": "#include <stdbool.h>\n\ntypedef struct BlockingQueue BlockingQueue;\n\nbool blocking_queue_init(BlockingQueue *queue);\nbool blocking_queue_push(BlockingQueue *queue, int value);\nbool blocking_queue_pop(BlockingQueue *queue, int *out);\nvoid blocking_queue_close(BlockingQueue *queue);\nvoid blocking_queue_destroy(BlockingQueue *queue);\n\n#include <pthread.h>\n\nstruct BlockingQueue {\n    pthread_mutex_t lock;\n    pthread_cond_t not_empty;\n    pthread_cond_t not_full;\n    int data[4];\n    unsigned head;\n    unsigned count;\n    bool closed;\n};\n\nbool blocking_queue_init(BlockingQueue *queue)\n{\n    queue->head = 0;\n    queue->count = 0;\n    queue->closed = false;\n    if (pthread_mutex_init(&queue->lock, NULL) != 0) return false;\n    if (pthread_cond_init(&queue->not_empty, NULL) != 0) {\n        pthread_mutex_destroy(&queue->lock);\n        return false;\n    }\n    if (pthread_cond_init(&queue->not_full, NULL) != 0) {\n        pthread_cond_destroy(&queue->not_empty);\n        pthread_mutex_destroy(&queue->lock);\n        return false;\n    }\n    return true;\n}\n\nbool blocking_queue_push(BlockingQueue *queue, int value)\n{\n    pthread_mutex_lock(&queue->lock);\n    while (queue->count == 4 && !queue->closed) {\n        pthread_cond_wait(&queue->not_full, &queue->lock);\n    }\n    if (queue->closed) {\n        pthread_mutex_unlock(&queue->lock);\n        return false;\n    }\n    queue->data[(queue->head + queue->count) % 4] = value;\n    ++queue->count;\n    pthread_cond_signal(&queue->not_empty);\n    pthread_mutex_unlock(&queue->lock);\n    return true;\n}\n\nbool blocking_queue_pop(BlockingQueue *queue, int *out)\n{\n    pthread_mutex_lock(&queue->lock);\n    while (queue->count == 0 && !queue->closed) {\n        pthread_cond_wait(&queue->not_empty, &queue->lock);\n    }\n    if (queue->count == 0) {\n        pthread_mutex_unlock(&queue->lock);\n        return false;\n    }\n    *out = queue->data[queue->head];\n    queue->head = (queue->head + 1) % 4;\n    --queue->count;\n    pthread_cond_signal(&queue->not_full);\n    pthread_mutex_unlock(&queue->lock);\n    return true;\n}\n\nvoid blocking_queue_close(BlockingQueue *queue)\n{\n    pthread_mutex_lock(&queue->lock);\n    queue->closed = true;\n    pthread_cond_broadcast(&queue->not_empty);\n    pthread_cond_broadcast(&queue->not_full);\n    pthread_mutex_unlock(&queue->lock);\n}\n\nvoid blocking_queue_destroy(BlockingQueue *queue)\n{\n    pthread_cond_destroy(&queue->not_full);\n    pthread_cond_destroy(&queue->not_empty);\n    pthread_mutex_destroy(&queue->lock);\n}"
    }
  ],
  "interview": [
    {
      "id": "01",
      "title": "`volatile` 有什么用？能用它做线程同步吗？",
      "topic": "C 语言与内存",
      "priority": true,
      "intro": "类型限定符加在 C 类型上，用来规定程序怎样访问对象。这里关心的是 CPU 在循环中是否真的再次读取了某个地址，例如 UART 的状态寄存器。",
      "answer": "**`volatile` 的用途是让编译器保留代码要求的访问。** 对常见的标量对象，轮询每进行一次判断，就重新读取一次；一条单独的寄存器写语句也要实际执行。这样做是因为外设寄存器可能被硬件改变，或者读写动作本身就会触发硬件行为。线程同步需要原子操作、锁等机制，`volatile` 单独无法提供这些保证。 [GCC 对 volatile 访问的说明](https://gcc.gnu.org/onlinedocs/gcc/Volatiles.html)",
      "lesson": "**原理：编译器为什么会省掉读取？**\n\n普通对象的读取只是为了得到一个值。如果编译器能根据 C 代码推断两次读取之间没有东西改变它，就可以复用第一次读入 CPU 寄存器的值，省掉第二条读取指令。`volatile` 改变了这条优化依据：**对这个对象的访问本身也是程序必须保留的行为**。即使两次读取返回相同的值，编译器也不能因此省掉下面这个循环中后续判断所要求的读取。其他计算照常可以优化。\n\n**拿串口就绪位验证。** MCU 把 UART 状态寄存器映射到一个地址，这里假设 bit 0 表示有数据可读。`status` 指向这个地址。`const` 约束的是程序不能通过这个指针写，UART 硬件仍能改变寄存器。写成 `const volatile uint32_t *status` 是在限定指针指向的数据。\n\n```c\nvoid wait_plain(const uint32_t *status)\n{\n    while ((*status & 1u) == 0u) {}\n}\n\nvoid wait_uart(const volatile uint32_t *status)\n{\n    while ((*status & 1u) == 0u) {}\n}\n```\n\n对照本机 GCC `-O2` 生成的指令，`wait_plain` 在进入等待分支前只读一次，第一次是 `0` 就原地循环。`wait_uart` 的回跳目标在读取指令前，所以 UART 把位设为 `1` 后，下一轮实际读取能拿到 `1`。交互图里按「判断 → UART 收到字节 → 再判断」就能看到这个区别。这里讨论的是编译器是否生成读取，寄存器怎样响应由硬件定义。\n\n**什么叫「访问本身有意义」？**\n\n有些寄存器读一次就会清掉一个标志。比如先读到 `1`，读取动作把它清零，第二次去读应得到 `0`。如果编译器只执行了一次读取却复用 `1`，程序看到的结果和硬件经历的操作都会变。这样的行为以芯片手册为准。\n\n**为什么给 `count++` 加上它还会丢计数？**\n\n`count++` 仍可能拆成「读 → 加 → 写」。任务和 ISR 都可以实际读到 `5`，再各自实际写回 `6`。访问没有被省略，结果仍丢了一次更新，因为两次操作交错了。线程间要用原子加法或锁，任务与 ISR 之间要选平台允许的同步方式。下面的「中断计数」可以对比临界区保护前后的结果。",
      "followLabel": "追问 · 如果只有中断写、任务读，还需要考虑什么？",
      "follow": "如果任务只读取、中断独占写入，还要考虑访问宽度、对齐和是否需要一致的多字段快照。"
    },
    {
      "id": "02",
      "title": "`static` 在函数内、文件级分别有什么含义？",
      "topic": "C 语言与内存",
      "priority": false,
      "intro": "`static` 可以写在函数内的变量声明前，也能写在文件最外层的声明前。读题时分清两件事：对象在内存里活多久，以及其他源文件能否用同一个名字引用它。",
      "answer": "**函数内的 `static` 让局部变量跨调用保留值。文件级的 `static` 让变量或函数名只在当前编译单元内链接。** 函数内的变量在整个程序运行期间只对应一份对象，名字仍只在当前块可见。文件级变量本来就有静态存储期，加 `static` 改变的是链接方式。 [C11 草案 §6.2.2、§6.2.4](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)",
      "lesson": "**局部 `static` 保留状态，文件级 `static` 隔离模块名字**\n\n局部 `static` 的状态属于那个变量本身。下一次调用函数还会访问同一份状态，调用者换了也一样。假设一块板有两路串口，都用 `0xAA | LEN | DATA` 报文。你复用同一个 `parser_feed(byte)`，内部用 `static` 的 `state` 记住解析进度。只接一路时完全正常，接第二路后却偶尔丢帧。\n\n顺着输入走一遍。UART1 收到 `0xAA`，状态改成「等长度」。UART2 接着收到自己的帧头 `0xAA`。同一个函数读到的还是那一个 `state`，于是把 `0xAA` 当成 UART1 的长度 170。若允许的长度只有 8，UART1 的半帧就被重置了。\n\n再看文件级的用法。`uart.c` 和 `spi.c` 各自定义 `static void reset_state(void)` 时，两边都能调用自己的函数，链接器不会把两个定义当成同一个符号。若需要其他文件通过函数名调用某个函数，应把那一个定义做成外部接口，并在头文件里提供声明。 [C11 草案 §6.2.2、§6.2.4](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)\n\n把接口改成 `parser_feed(Parser *parser, uint8_t byte)`，两路分别传 `&uart1_parser` 与 `&uart2_parser`。复盘时交错输入两路的帧头、长度和数据，观察两份状态是否能分别推进。\n\n```text\nUART1 → parser(&state1, byte)\nUART2 → parser(&state2, byte)\n```",
      "followLabel": "追问 · 把 UART 解析状态放进函数内的 `static`，能同时给两路串口使用吗？",
      "follow": "把解析器的接收状态写成函数内的 `static`，两路 UART 会共用该状态。给每路传入独立的状态结构体可以保留模块复用性。"
    },
    {
      "id": "03",
      "title": "数组传给函数后，为什么 `sizeof` 算不出元素个数？",
      "topic": "C 语言与内存",
      "priority": false,
      "intro": "`sizeof` 是 C 运算符，结果表示对象或类型占多少字节。在 `int a[10]` 的定义处，`a` 是十个元素组成的数组。函数收到的参数则可能只有 `&a[0]` 这个地址。",
      "answer": "**因为函数收到了首元素指针，`sizeof` 量到的是指针的大小。** 声明形参 `int data[10]` 时，C 会把它调整为 `int *data`。`sizeof array / sizeof array[0]` 在 `array` 的类型仍是完整数组时能求出元素数。常用接口做法是把指针和元素数一起传进去。 [C11 草案 §6.3.2.1、§6.5.3.4、§6.7.6.3](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)",
      "lesson": "**看类型再算字节数**\n\n假设要把 10 个定长的采样点交给求平均值函数。在调用处声明 `int samples[10]`，接收函数写成 `average(int samples[10])`。你在两处都用 `sizeof` 除以单个元素大小，明明看起来是同样的 `samples[10]`，结果却不一样。\n\n以常见 64 位平台为例，`sizeof(int)` 为 4，`sizeof(int *)` 为 8。调用处的 `samples` 是完整数组对象，`sizeof samples` 得 40。函数参数里的 `int samples[10]` 会被调整为 `int *samples`，函数只收到首元素地址，所以 `sizeof samples` 得 8。后者除以 4 得到的 2 与样本数无关。\n\n试把调用改成 `average(samples + 3)`。这个参数指向原数组第 4 个元素，单看地址没人能知道你想处理后面的 7 项、3 项还是 0 项。长度必须由接口约定，例如 `average(samples + 3, 7)`。二维数组也类似，形参最外层会调整成指针，行内的维度仍决定怎么跨到下一行。\n\n复盘时用 `int local[10]` 与 `int *ptr = local` 对比 `sizeof`。你应能预测结果取决于表达式的类型，即使 `ptr` 和数组首元素指向同一地址。\n\n```text\n调用点：a[10] → 40 字节\n函数内：int *a → 8 字节（示例平台）\n```",
      "followLabel": "追问 · API 为什么常同时接收有效长度和缓冲区容量？",
      "follow": "接收有效长度和缓冲区容量是两件事，比如接收了 5 字节，数组仍可能有 32 字节可用。"
    },
    {
      "id": "04",
      "title": "结构体为什么有填充？能直接拿结构体做协议报文吗？",
      "topic": "C 语言与内存",
      "priority": true,
      "intro": "结构体在内存里是多个成员按偏移排布。对齐是一个成员的起始地址要满足的要求，比如从 4 的倍数开始。报文则是两端约定的一串字节，每个位置表示什么由协议决定。",
      "answer": "**结构体的填充用来满足成员和整个结构体的对齐要求。可移植的协议应按规定的长度和字节序逐字段编码。** 直接发送结构体内存会把本机的填充和字节序也带上。即使使用 `packed`，仍需处理字节序。 [C11 草案 §6.7.2.1](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)",
      "lesson": "**一个对齐例子**\n\n假设你要发一条设备状态消息，协议要求 1 字节类型、4 字节数值。写成结构体 `struct Msg { uint8_t type; uint32_t value; };` 后，有人直接用 `sizeof(struct Msg)` 作为发送长度。接收方按 5 字节取一帧，很快就会把后面的字节错当作下一帧。\n\n看下面图中的一个常见布局。`type=0x02` 放在偏移 0。若 `value` 要四字节对齐，它从偏移 4 开始，中间是偏移 1–3 的填充。若主机小端，`0x11223344` 在偏移 4–7 依次是 `44 33 22 11`。此时对象占 8 字节。线协议若要求高字节先发，正确的 5 字节是 `02 11 22 33 44`。\n\n为什么尾部也可能补齐？若把例子里的两个成员对调，对齐要求仍是四字节，第一个 `value` 占偏移 0–3，`type` 在偏移 4，编译器可以在尾部补三字节。这样 `Msg` 数组里的下一项从偏移 8 开始，下一项的 `value` 也满足对齐。`packed` 可能去掉填充，但字节序仍由平台决定，成员也可能变成非对齐访问。协议应独立约定每个字段的偏移、长度和字节序。 [C11 草案 §6.7.2.1](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)\n\n验证时一边看 `sizeof` 和 `offsetof(struct Msg, value)`，一边抓包对比期望的五字节。换一个四字节都不同的值，就能同时查出偏移和字节序问题。\n\n```text\n内存：[type][填充][填充][填充][value 的 4 字节]\n报文：[type][按约定排列的 value 4 字节]\n```",
      "followLabel": "追问 · 怎么验证当前工具链生成的结构体布局？",
      "follow": "调成员顺序可能改变 `sizeof`。可通过 `sizeof` 和 `offsetof` 验证当前构建的布局。"
    },
    {
      "id": "05",
      "title": "`memcpy` 和 `memmove` 如何选择？",
      "topic": "C 语言与内存",
      "priority": false,
      "intro": "`memcpy(dst, src, n)` 和 `memmove(dst, src, n)` 都复制已有内存中的字节。比如 `memcpy(dst, src, 3)` 就是从 `src` 读三字节写到 `dst`；返回的是目标地址，复制结果在目标内存里。",
      "answer": "**`memcpy(dst, src, n)` 和 `memmove(dst, src, n)` 都是从 `src` 读出 `n` 个字节，写入 `dst` 指向的内存，并返回原来的 `dst` 指针。** 两段内存确定不重叠时可以用 `memcpy`。可能重叠时用 `memmove`，它保证目标收到复制开始前的源字节。两者都要求调用方保证源有 `n` 个可读字节、目标有 `n` 个可写字节。 [C11 草案 §7.24.2](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)",
      "lesson": "**先看一次普通复制**\n\n```c\n#include <string.h>\n\nvoid example(void)\n{\n    unsigned char src[] = {0x41, 0x00, 0x42};\n    unsigned char dst[] = {0x11, 0x22, 0x33, 0x44};\n    void *result = memcpy(dst, src, 3);\n    // dst: {0x41, 0x00, 0x42, 0x44}\n    // src: {0x41, 0x00, 0x42}\n    // result == dst\n}\n```\n\n第一个参数是**写到哪儿**，第二个是**从哪儿读**，第三个是**读写多少字节**，类型是 `size_t`。复制长度由第三个参数决定，所以中间的 `0x00` 也会复制，目标的第四个字节保持 `0x44`。返回值指向你传进去的目标内存，数据已经写在那里。这次换成 `memmove(dst, src, 3)`，结果相同。\n\n**再看同一个数组里的复制**\n\n数组原来是 `ABCDE`，调用 `memmove(buf + 1, buf, 4)`。源下标是 0–3，目标下标是 1–4。目标收到调用前的 `ABCD`，所以数组变成 `AABCD`，返回值是 `buf + 1`。函数只写目标区，原下标 0 仍然是 `A`。\n\n为什么这个调用不能用 `memcpy`？用一个**假设的正向逐字节循环**推演。先把 A 写到下标 1，原来的 B 被覆盖，下一步就读不到它了。这个例子说明重叠的风险。C 标准把重叠时调用 `memcpy` 定为未定义行为。`memmove` 则必须保证结果等同于先把源字节存好，再写目标。实现也可在这个例子里从 D 倒着复制，达到相同结果。\n\n**和编程第 03 题的关系。** `move_bytes(buf, 5, 1, 0, 4)` 的复制效果和上面的 `memmove` 示例相同。第 03 题额外要求用容量检查越界，并用 `bool` 报告成败。标准库这两个函数返回的都是目标地址，调用方在调用前要确认缓冲区足够大。 [memcpy(3)](https://man7.org/linux/man-pages/man3/memcpy.3.html) · [memmove(3)](https://man7.org/linux/man-pages/man3/memmove.3.html)\n\n```text\nABCDE → 从末尾往前搬 → AABCD\n          先 D，再 C、B、A\n```",
      "followLabel": "追问 · 串口缓冲区向前搬移剩余数据时用哪个函数？",
      "follow": "串口解析完成后把缓冲区剩余内容向前移动，两个范围可能重叠，这里适合 `memmove`。"
    },
    {
      "id": "06",
      "title": "栈、堆、`.data`、`.bss` 在 MCU 里各放什么？",
      "topic": "C 语言与内存",
      "priority": false,
      "intro": "栈和堆是程序运行时使用的内存区域。栈跟随函数调用分配和回收，堆由分配器按请求管理。`.data` 和 `.bss` 是链接器用来归类全局变量与静态变量的段，可以在 map 文件里找到。",
      "answer": "**栈放函数调用现场和部分自动变量，堆供 `malloc` 等分配器在运行时分配。`.data` 通常放带非零初值的可写静态对象，`.bss` 通常放零初始化的静态对象。** 在常见 MCU 布局里，这两个段的运行地址都在 RAM。启动代码从 Flash 复制 `.data` 初值，再清零 `.bss`，具体初始化顺序看启动文件。实际位置以链接脚本和 map 文件为准。 [Arm Cortex-M 启动文件](https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/decoding-the-startup-file-for-arm-cortex-m4)",
      "lesson": "**跟踪一个变量从镜像到运行**\n\n假设 MCU 有 `static int limit = 5;`、`static int ticks;`，任务里再声明 `uint8_t scratch[64];`。你可能会疑惑：如果可写变量放在 RAM，而掉电 RAM 不保存，上电后的 `limit` 怎么知道自己应该是 5？\n\n典型 MCU 的固件镜像在 Flash 中带有 `.data` 的初始化字节，链接器另外给 `limit` 在 RAM 分配运行地址。启动代码把 Flash 中的初值复制到 RAM，应用随后读写的是 RAM 里的那份。`ticks` 需要初始值 0，启动代码直接把 `.bss` 对应的 RAM 区域清零就够了。\n\n函数中的 `scratch` 属于这次调用的自动对象，通常在栈上分配，也可能被优化到寄存器或消掉。若改成 `static uint8_t scratch[64]`，它就跨调用存活，很可能进 `.bss`，多次调用也会共用这一份。堆则是程序通过分配器在运行中管理的区域，和这几个静态段用途不同。\n\n验证时用 map 文件找 `limit`、`ticks` 的运行地址和段，再看启动代码何时复制和清零。若修改 `limit` 后复位、没有写持久化存储，预期它会重新变成 5。\n\n```text\nFlash 初始值 → 启动复制 → RAM 的 limit\n启动清零 ─────────────→ RAM 的 ticks\n```",
      "followLabel": "追问 · 把局部数组改成 `static` 有什么影响？",
      "follow": "把局部数组改成 `static` 会减少该函数的栈占用，生命周期也随之变为整个程序。多个执行上下文共享同一份数组时需要处理并发。"
    },
    {
      "id": "07",
      "title": "为什么减去两个 Tick 能处理回绕？",
      "topic": "C 语言与内存",
      "priority": true,
      "intro": "Tick 是按固定时间步长增加的计数值，常用于记录时间经过了多少步。回绕是计数达到上限后回到 0。比如计数范围是 0–7 时，从 6 到 1 实际走的是 6 → 7 → 0 → 1。",
      "answer": "**因为计数器按固定范围回绕，把无符号 Tick 的差值还原到同一范围，正好能求出经过的步数。** 对 `uint32_t` 型的 `now`、`start`，用 `(uint32_t)(now - start)` 得到模 2³² 的差值。只要真实经过时间小于一整圈，就能把它直接和 `timeout` 比较。 [C11 草案 §6.2.5、§6.3.1.3](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)",
      "lesson": "**把计数器想成长度为八的表盘**\n\n假设计数器只有 3 位，每 1 ms 加 1，走到 7 之后回到 0。你在 Tick 为 6 时发出请求，规定等待 3 ms。若直接算截止 Tick 为 1，再比较 `now >= 1`，刚发完请求时 `6 >= 1` 就已成立，会提前超时。\n\n沿实际经过时间看，起点是 6，1 ms 后是 7，2 ms 后是 0，3 ms 后是 1。回绕让显示数字比连续计数少了一圈，也就是少了 8。用 `1 − 6` 得到 `−5`，补回 8 正好是 3。取模把差值恢复到 `0–7`。换成 32 位 Tick，`(uint32_t)(now - start)` 用的是同一原理，圈长是 2³²。 [C11 草案 §6.2.5、§6.3.1.3](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf)\n\n这个判断依赖两次观察之间没有走完整一圈。如果从 6 原地看一次，再走 8 ms 又看到 6，两个快照和没走时完全相同，减法也只能得到 0。长周期应使用更宽的计数器或持续累计，不能单靠两个快照区分圈数。\n\n复盘可拿 `start=UINT32_MAX-2`、`timeout=4` 手算 `now=0` 和 `now=1`。答出第一个才过 3 个 Tick，第二个恰好为 4，才算把回绕讲清楚。\n\n```text\n6 → 7 → 0 → 1\n    1   2   3 步\n```",
      "followLabel": "追问 · 如果两次观测相隔一整圈或更久，还能计算经过时间吗？",
      "follow": "经过一整圈后可能重新看到相同数值。只有两个计数快照时无法判断究竟经过了几圈。"
    },
    {
      "id": "08",
      "title": "从复位到 `main()`，大致发生了什么？",
      "topic": "MCU 与外设驱动",
      "priority": false,
      "intro": "复位是 CPU 从芯片规定的入口重新开始执行。Cortex-M 的向量表开头提供初始栈指针和复位处理函数地址。启动文件里的 `Reset_Handler` 负责把环境准备好，再进入你的 `main()`。",
      "answer": "**典型 Cortex-M 的启动顺序是读取复位向量和初始栈指针 → 执行 `Reset_Handler` → 初始化运行环境 → 调用 `main()`。** 初始化通常包括芯片相关设置、把 `.data` 初值复制到 RAM、清零 `.bss`。若有 Bootloader，最早进入哪个程序取决于启动向量与后续跳转。 [Arm Cortex-M 启动文件](https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/decoding-the-startup-file-for-arm-cortex-m4)",
      "lesson": "**程序还没执行，`main()` 需要的栈和初值从哪来？**\n\n假设代码声明了 `int baud = 115200;` 和 `static unsigned rx_count;`。`main()` 一开始就可能访问它们，但刚复位时，对应的 RAM 还没准备好。CPU 连调用函数用的栈也需要先知道放在哪里。启动向量表的前两项解决了第一步：取出初始主栈指针 MSP 和 `Reset_Handler` 的入口。后者才是复位后最早开始执行的程序入口。 [Arm Cortex-M 启动文件](https://developer.arm.com/community/arm-community-blogs/b/architectures-and-processors-blog/posts/decoding-the-startup-file-for-arm-cortex-m4)\n\n**沿地址走一遍。** 在典型的 Flash 启动工程里，链接器给 `baud` 留了两处位置：Flash 镜像存着 `115200`，RAM 留作运行时可修改的变量。启动代码按链接符号把 `.data` 的初值复制到 RAM，把 `.bss` 对应的 RAM 清零，于是 `rx_count` 变成 0。时钟或 FPU 等早期配置的顺序由项目的启动代码决定，C 运行环境准备好后才转到 `main()`。\n\n**怎么验证？** 在 `Reset_Handler` 和 `main()` 各打一个断点，用 map 文件定位两个变量。观察启动代码在哪条指令后写入 `baud`、把 `rx_count` 清零。若错误出现在跳转应用的场景，再核对实际启动向量、栈顶和目标入口是否都属于那个应用。\n\n```text\n向量表 → 初始 MSP 与复位入口 → 初始化 → main\n```",
      "followLabel": "追问 · 到哪里核对启动时各步骤的顺序？",
      "follow": "初始化的先后因启动文件和工具链而异。排查时结合 `Reset_Handler`、链接脚本和 map 文件。"
    },
    {
      "id": "09",
      "title": "中断处理函数里适合做哪些事？",
      "topic": "MCU 与外设驱动",
      "priority": true,
      "intro": "中断是外设等事件请求 CPU 暂停原来的执行流。ISR 是 CPU 响应该请求时进入的处理函数。以串口接收为例，硬件 FIFO 能暂存的字节有限，因此要尽快决定哪些动作必须在 ISR 完成。",
      "answer": "**ISR 处理有硬件时限的动作，例如确认中断来源、按手册处理标志、取出硬件 FIFO 的数据并通知任务。** 解析、打印和可能阻塞的处理放到任务里。ISR 运行越久，同一个中断的下一次事件及较低紧迫度中断就可能等越久。",
      "lesson": "**为什么串口中断里加一条日志，短包正常、长包容易丢？**\n\n假设 UART 是 115200 baud、8N1，连续收到一个字节大约只需要 `10 / 115200 ≈ 87 µs`。硬件接收空间越小，软件拿走旧字节的期限越紧。若 ISR 读走第一个字节后还花了 200 µs 打印，在只能暂存一个已接收字节的示例里，第二个字节占满缓存，第三个到达时就可能溢出。\n\n**把工作按截止时间拆开。** ISR 按手册规定读取数据或处理标志，把字节存入软件环形缓冲区，记录溢出后通知接收任务，尽快让下一次接收得到处理。任务醒来再找帧头、校验、派发命令和打印日志。搬到任务的处理仍然要有吞吐量预算，否则硬件过载会转成软件环形缓冲区满。\n\n**怎么验证？** 用 GPIO 标记 ISR 入口和出口，发送同一组连续字节，比较加日志前后的最长脉宽，同时记录 UART 硬件溢出和软件缓冲区丢弃两个计数。脉宽变短只能说明中断执行缩短，分清两个计数才知道数据丢在哪一层。\n\n```text\n外设 → ISR 取字节 → FIFO → 任务解析与日志\n```",
      "followLabel": "追问 · 清中断标志能直接读改写寄存器吗？",
      "follow": "哪些标志先读后清、哪些写 1 清零，要看芯片手册。对写 1 清零寄存器做读改写，可能顺带清掉其他已置位的标志。"
    },
    {
      "id": "10",
      "title": "轮询、中断和 DMA 到底怎么选？",
      "topic": "MCU 与外设驱动",
      "priority": false,
      "intro": "三种方法回答两个问题：CPU 怎么知道外设有事，以及谁负责搬数据。轮询是 CPU 主动问，中断是硬件提醒 CPU，DMA 是让硬件控制器按配置搬数据。DMA 完成后仍可用中断通知 CPU。",
      "answer": "**等待短且 CPU 可以等，用轮询。事件零散、需及时响应，用中断。持续或大批数据搬运，用 DMA。** 轮询时 CPU 主动检查状态，中断由硬件事件触发 CPU 处理，DMA 则将搬运交给硬件。选择时一起核对响应延迟和 CPU 预算，DMA 还要算每批数据的等待时间和缓冲区容量。",
      "lesson": "**为什么同一块板上，读一次芯片 ID 可以轮询，连续采样却更适合 DMA？**\n\n配置时读芯片 ID 只做一次，假设等几十微秒还在启动预算内，用带超时的轮询就容易写清。按键一秒才来几次，如果 CPU 每时每刻都检查它，大部分读取都在等未来事件，让边沿中断触发处理更自然。连续 ADC 则反过来，若每个样本都进中断，每秒的进入、保存现场和搬运会累积开销。\n\n**代入 8 kHz 的 ADC。** 每个样本间隔 125 µs，逐样本中断每秒需要处理 8000 次。改用 64 样本的双半区缓冲区，32 个样本攒满一半时再通知 CPU，处理事件降为每秒约 250 次。代价是最先到的样本要在半区里等近 4 ms。另一个半区填满后，DMA 将回到这一半，因此处理任务也大约只有 4 ms 在覆盖前读走它。\n\n**拿延迟约束反推。** 如果项目要求第一份样本到达后 1 ms 内就能开始处理，保持 32 个样本再通知就来不及。可以缩小每批大小，再测中断频率和处理任务的最坏耗时，确保增大的 CPU 负担仍在预算内。\n\n```text\n连续采样：ADC → DMA → 半满或完成事件 → 处理任务\n```",
      "followLabel": "追问 · DMA 已经开始传输时，谁可以访问缓冲区？",
      "follow": "接收时，DMA 正在写的那部分缓冲区由 DMA 使用，CPU 读已完成交接的部分。发送时，CPU 准备好数据交给 DMA，传输完成前不再修改。环形或双缓冲可以让双方同时使用不同区域，还要按平台处理缓存和内存同步。"
    },
    {
      "id": "11",
      "title": "UART、SPI、I²C 的差别怎么讲？",
      "topic": "MCU 与外设驱动",
      "priority": false,
      "intro": "UART、SPI、I²C 都能让芯片与外设交换数据。比较时先画出数据线和时钟线，再看双方如何对齐采样时刻，以及同一总线有多个器件时怎么选目标。",
      "answer": "**UART 靠约定波特率采样，SPI 靠共享时钟与片选，I²C 靠共享时钟与总线地址。** 常见 UART 有 TX/RX、无单独时钟，双方匹配帧格式。四线 SPI 用 SCK、片选和两根数据线，可以同时收发。常见 I²C 通过开漏加上拉的 SDA/SCL 挂多个设备，地址阶段后由目标应答。 [NXP I²C 规范](https://www.nxp.com/docs/en/user-guide/UM10204.pdf)",
      "lesson": "**三种接口都在传字节，接收端怎么知道何时取每一位？**\n\nUART 不单独传时钟。接收方检测到起始位，按事先约好的位间隔去采样。比如 115200 baud 一位约 8.68 µs，一方误设为 9600 时，一位约 104 µs。波形可能还在跳，但接收端在错误的时刻取样，就会读到错字节或帧错误。\n\n**有单独的时钟线时，再看接收方怎么被选中。** SPI 由控制端显式给出 SCK，片选确定哪颗芯片响应，CPOL 和 CPHA 约定在哪个边沿采样。逻辑分析仪上时钟和数据都有，如果读取值错一位，要对照数据手册看数据在实际采样边沿有没有稳定。I²C 也有时钟，但同一对 SDA/SCL 可以挂多个地址。控制端发 START 后给出地址和读写方向，第九个时钟由接收方应答。 [NXP I²C 规范](https://www.nxp.com/docs/en/user-guide/UM10204.pdf)\n\n**从一条波形开始定位。** UART 先量起始位宽，SPI 先找片选有效的区间再核对采样边沿，I²C 则先看地址字节后的第九拍有没有应答。三者分别在验证位时钟、设备选择和目标可达性。\n\n```text\nUART：起始位 → 数据 → 停止位\nSPI ：片选有效 → 按时钟边沿收发\nI²C ：START → 地址与方向 → ACK/NACK\n```",
      "followLabel": "追问 · 用逻辑分析仪抓三种总线，分别先看什么？",
      "follow": "UART 抓波形先看位宽和帧格式，SPI 先看片选与采样边沿，I²C 先看 START、地址和 ACK。"
    },
    {
      "id": "12",
      "title": "I²C 读传感器一直 NACK，怎么排查？",
      "topic": "MCU 与外设驱动",
      "priority": true,
      "intro": "I²C 每传完一个字节，接收方都有一次应答机会。ACK 表示这一字节收到并应答，NACK 表示这一拍没有应答。读传感器时，接地址的器件和接最后一个数据字节的主机都可能担当接收方。",
      "answer": "**抓包找第一个异常的 NACK，先判断是谁在应答、发生在哪个阶段。** 地址阶段无应答，先查地址表示、器件电源与地址脚、上拉和时序。地址已应答却在写数据时无应答，核对寄存器索引、读写顺序及器件状态。主机读完最后一字节主动 NACK 可以是正常结束。 [NXP I²C 规范](https://www.nxp.com/docs/en/user-guide/UM10204.pdf)",
      "lesson": "**抓包上有一个 NACK，为什么有时是故障、有时是正常结束？**\n\n**第九拍由这一字节的接收方决定。** 发送方释放 SDA。接收方拉低 SDA 表示 ACK，保持高电平表示 NACK。地址字节的接收方是传感器，读取数据字节的接收方则是主机。\n\n假设传感器的 7 位地址是 `0x48`，要读它的 `0x00` 寄存器。若器件规定先写寄存器索引再读数据，主机在 START 后发 `0x90`（`0x48 << 1`，写），得到传感器 ACK，再写 `0x00` 并等 ACK。随后重复 START 发 `0x91`（读）并等 ACK。传感器发出数据后，因为只读一字节，主机在第九拍给出 NACK，意思是「不用再发下一字节」，然后 STOP。抓包工具可能把 `0x90` 显示为 `0x48 W`，应先确认工具显示的是地址还是整个线上字节。 [NXP I²C 规范](https://www.nxp.com/docs/en/user-guide/UM10204.pdf)\n\n**找到第一个不符合预期的第九拍。** 若第一个地址已经 NACK，先核对实际发出的地址，再查器件电源、地址脚、上拉、时钟和上电等待时间。若地址已 ACK 而选寄存器失败，观察寄存器字节、读写顺序和器件当前状态。遇到读末字节的 NACK 时，先判断那一拍谁是接收方，别把主机主动完成传输误判为传感器掉线。\n\n**自己推一遍。** 如果改为读两个字节，主机先 ACK 第一字节以继续传输，再 NACK 第二字节后发 STOP。对照下面的例子，先找地址阶段由谁应答，再找数据阶段由谁应答。\n\n```text\nSTART → 地址 → ACK → 最后一字节 → 主机 NACK → STOP\n```",
      "followLabel": "追问 · 如果 SDA 一直被拉低呢？",
      "follow": "如果 SDA 一直低，先查是谁拉低以及 SCL 是否能释放。总线恢复步骤结合硬件控制权和器件手册决定。"
    },
    {
      "id": "13",
      "title": "UART DMA 环形接收时，为什么 IDLE 中断不能直接当成一帧？",
      "topic": "MCU 与外设驱动",
      "priority": true,
      "intro": "UART 交给软件的是连续字节，DMA 环形缓冲用来接住这些字节。IDLE 表示线上出现了一段空闲。应用协议里的帧则是一条完整消息，例如由帧头、长度、负载和校验组成。",
      "answer": "**因为 IDLE 只表明线路停了一段时间，协议帧是否结束要由协议判断。** 一帧可能分几段发，两帧也可以连着发。把 IDLE、DMA 半满或完成当作「可以处理新收到的字节」的通知，解析器再按协议的长度、分隔符和校验检查完整帧。",
      "lesson": "**为什么只要发送端中途停一下，IDLE 就可能把一帧拆成两段？**\n\n假设协议是「`AA` 帧头、一个长度字节、载荷、一个校验字节」。发送方先发 `AA 02`，等一会儿才发 `31 32 CS`。UART 只知道线路空闲，无法知道长度 `02` 代表还应有两字节载荷。第一次 IDLE 时，DMA 缓冲区有两字节，任务可以取走它们，解析器此时应停在「等待载荷」状态。后半段到达后再续收，看长度和校验是否成立。\n\n**把两个判断分开做。** IDLE、半满和完成事件回答「什么时候来搬字节」。软件以 DMA 写位置和上次消费位置确定新增的区间。比如长度为 8 的环里，读位置是 6，新写位置是 2，在确认 DMA 没套圈的条件下，要按顺序取槽位 `6、7、0、1`。解析器则回答「其中有几条完整消息」，所以两帧连发、没有空闲时也可能一次解析出两帧。若 DMA 整整跑了一圈，模 8 的位置会看起来没变，不能只用首尾位置判断有没有数据。\n\n**怎么验证？** 用同一帧分别连续发送、在长度字节后暂停发送，两次都应生成同一条消息。再把两帧连着发，并安排一条帧跨 DMA 缓冲区末尾，检查解析器能否保序得到两条消息。\n\n```text\n到达：AA LEN    [空闲]    DATA CHECK\n动作：先搬 2 字节          继续收并校验\n```",
      "followLabel": "追问 · 115200 baud 下，20 ms 最坏处理延迟大约积压多少字节？",
      "follow": "在 115200 baud、8N1 下，连续收发每字节占 10 位。若任务最坏 20 ms 才消费一次，期间约到达 231 字节。选容量还要留突发和调度余量。"
    },
    {
      "id": "14",
      "title": "STM32H7 上 DMA 搬完了，CPU 为什么还读到旧数据？",
      "topic": "MCU 与外设驱动",
      "priority": false,
      "intro": "DMA 能直接往 RAM 写数据。D-Cache 是 CPU 为了读得更快而保存的一份数据副本。若系统不会自动同步两处内容，排查时要分别问「RAM 里是什么」和「CPU 实际取到的是哪份」。",
      "answer": "**若接收缓冲区启用了非一致性 D-Cache，DMA 更新的是 RAM，CPU 仍可能命中旧缓存行。** 可把缓冲区放到 DMA 可达、CPU 不缓存的区域，或按芯片要求维护缓存。对接收路径，要在 DMA 开始前准备缓冲区，完成后使对应旧缓存行失效再让 CPU 读取。排查时也核对 DMA 的 RAM 可达范围和缓冲区对齐。 [ST AN4839](https://www.st.com/resource/en/application_note/an4839-level-1-cache-on-stm32f7-series-and-stm32h7-series-stmicroelectronics.pdf)",
      "lesson": "**DMA 已经返回完成，为什么 CPU 还能读出上一包的 `0x11`？**\n\n先看下面的演示。上一次处理报文时，CPU 读过接收缓冲区，D-Cache 因此留着包含 `0x11` 的缓存行。新一轮 DMA 把 `0x22` 写进 RAM，但在这个非硬件一致性的示例里，它没有使 CPU 的旧缓存行失效。CPU 在回调里重新读取同一个地址，依然可能命中含 `0x11` 的旧行。DMA 完成表示搬运结束，CPU 端读到的副本仍取决于缓存状态。 [ST AN4839](https://www.st.com/resource/en/application_note/an4839-level-1-cache-on-stm32f7-series-and-stm32h7-series-stmicroelectronics.pdf)\n\n**先分清传输方向和数据在哪里。** 内存发给外设时，要让 DMA 看见 CPU 的新数据。对于 write-back 缓冲区，具体操作通常包括发送前清理缓存，把脏行写回 RAM。外设收进内存时，要让 CPU 看见 DMA 的新数据。驱动按平台要求准备接收缓冲区，完成后让对应旧缓存行失效，再允许 CPU 来读。若接收缓冲和别的变量共用一个缓存行，失效整行还可能丢掉其他变量未回写的修改，因此要留意对齐和按缓存行划分缓冲区。\n\n**怎么缩小范围？** 先确认 DMA 能访问该芯片上的那段 RAM，并核对真实完成标志和错误状态。然后用两包不同固定字节重现，比如 `0x11` 和 `0x22`，比较合适的非缓存区与缓存区。若合适的非缓存区可读到新数据，再核对原路径的缓存维护时机和范围。\n\n```text\nCPU 缓存：旧字节\nRAM     ：旧字节 ──DMA──→ 新字节\nCPU     ：按要求维护缓存后，再读取\n```",
      "followLabel": "追问 · 为什么 DMA 缓冲区要考虑缓存行对齐和共享？",
      "follow": "把 DMA 接收缓冲区和普通变量放进同一缓存行，进行整条缓存行的无效化时可能丢掉普通变量的脏数据。"
    },
    {
      "id": "15",
      "title": "任务创建后何时运行？任务阻塞时 CPU 在做什么？",
      "topic": "FreeRTOS 与并发",
      "priority": true,
      "intro": "任务是 RTOS 调度的一条执行流。就绪表示它已经具备运行条件，运行表示它正占用 CPU，阻塞表示它还在等数据、时间或资源。创建、唤醒和运行是三个不同的时刻。",
      "answer": "**任务创建成功先进入就绪态，调度器运行后才会执行。任务阻塞时，CPU 可以运行其他就绪任务，没有时就运行空闲任务。** 在单核抢占模式下，调度器挑最高优先级的就绪任务，因此运行期间新建的高优先级任务可以抢占创建者。等到队列有数据或延时到期，阻塞任务重新就绪，再参与调度。 [FreeRTOS 任务状态](https://w3ww.freertos.org/Documentation/02-Kernel/02-Kernel-features/01-Tasks-and-co-routines/02-Task-states/)",
      "lesson": "**采样任务睡了 100 ms，为什么串口任务没有一起停？**\n\n假设单核抢占式调度已经启动，有一个高优先级采样任务和一个低优先级串口任务。创建成功只让任务具备被调度的资格，具体谁先执行取决于当时的就绪任务和优先级。采样任务先跑，读完传感器后请求延时 100 ms。调度器记录它等待的条件，把它移出就绪集合，并选下一个就绪任务，因此串口任务能趁这段时间解析数据。 [FreeRTOS 任务状态](https://w3ww.freertos.org/Documentation/02-Kernel/02-Kernel-features/01-Tasks-and-co-routines/02-Task-states/)\n\n**按图看 100 ms 到点时的变化。** 计时到点，采样任务从阻塞变回就绪。它此时优先级较高，在正常抢占条件下可接着运行。如果两个任务还分别等串口数据和下一次采样，两边都不就绪时空闲任务才有机会运行。也就是说，阻塞某个任务给调度器留下了运行别人的机会。\n\n**对比一种常见故障。** 把采样任务的阻塞等待换成 `while` 忙轮询时，采样任务始终占着高优先级执行机会，低优先级串口任务可能长时间跑不到。分别用两根 GPIO 标记两个任务工作区间。阻塞版本能在采样的间隔里看到串口脉冲，忙轮询版本的串口脉冲可能消失。\n\n```text\n采样任务：运行 → 等周期（阻塞）→ 就绪 → 运行\n串口任务：             可运行\n```",
      "followLabel": "追问 · 一个高优先级任务为什么会让低优先级任务一直不跑？",
      "follow": "高优先级任务一直忙轮询会让低优先级任务长期拿不到 CPU。检查任务是否真的进入阻塞。"
    },
    {
      "id": "16",
      "title": "队列、信号量、互斥锁、任务通知怎么选？",
      "topic": "FreeRTOS 与并发",
      "priority": true,
      "intro": "队列保存消息内容，比如一条采样记录。信号量保存可用名额或事件计数。互斥锁记录谁独占共享资源，比如 SPI 总线。任务通知把事件或计数发到某个指定任务自身的通知槽。",
      "answer": "**要传多条消息用队列，要同步事件或管理资源名额用信号量，要独占共享资源用互斥锁。只需唤醒一个已知任务时，可以用任务通知。** 队列按元素大小复制内容。互斥锁由持有者释放，FreeRTOS 的互斥锁支持优先级继承。任务通知也能传计数或事件位。 [FreeRTOS 任务间协调](https://docs.aws.amazon.com/freertos/latest/userguide/inter-task-coordination.html)",
      "lesson": "**采样做了三次，处理任务晚一点醒，究竟要拿到三份数据还是一次提醒？**\n\n假设采样任务分别得到 `(10 ms, 23 °C)`、`(20 ms, 24 °C)`、`(30 ms, 25 °C)`。如果历史曲线需要三份数据，就让队列按元素大小复制每条消息，消费者醒来后可按队列里的顺序逐条取出。只给消费者一次「有工作」通知，再让它读一个会被不断覆盖的全局温度，醒来时可能只剩 25 °C。队列容量有限，第四份能否写入还要按项目定义等待、拒绝或合并策略。 [FreeRTOS 任务间协调](https://docs.aws.amazon.com/freertos/latest/userguide/inter-task-coordination.html)\n\n**另外三种机制能表达什么？** 数据若已放在 DMA 缓冲区，只需要唤醒唯一的处理任务，可以用任务通知告诉它去检查缓冲区。若维护的是「还剩几个可借用缓冲块」，计数信号量可表达可用名额，具体块的位置仍要另外管理。若两个任务共用一条 I²C 总线，某次事务从写寄存器索引到读完之间需要排他访问，就由开始事务的任务拿互斥锁，完成后由该任务释放。\n\n**自己验证选型。** 故意让消费者在三次采样后才运行。要区分「它被唤醒几次」与「它能否拿到三条原始样本」。如果队列中存的是同一个采样区的指针，三条队列记录也可能全指向最后一次写入的内容。\n\n```text\n数据包 → 队列 → 消费任务\n有工作 → 任务通知 → 指定任务\n共享总线 → 由持锁任务使用\n```",
      "followLabel": "追问 · 如果队列元素是指针，入队复制了什么？",
      "follow": "队列里的元素如果是指针，复制的是指针值。提交前要写清缓冲区的归属、队列满时如何回收，以及消费者何时释放。"
    },
    {
      "id": "17",
      "title": "什么是优先级反转？互斥锁怎么缓解？",
      "topic": "FreeRTOS 与并发",
      "priority": true,
      "intro": "任务优先级决定就绪任务谁先用 CPU。互斥锁把共享资源的使用权交给一个任务，其他任务若拿不到锁可以等待。理解题目先标出高、中、低三个任务，以及谁持锁、谁在等。",
      "answer": "**优先级反转是高优先级任务因等待低优先级任务释放资源而无法推进。互斥锁通过优先级继承临时抬高持锁任务的优先级，让它更快解锁。** 例如 H 等持锁的 L，M 又能抢占 L，H 就被 M 间接拖住。让 L 临时以 H 的优先级运行，可以减少 M 带来的等待。 [FreeRTOS 任务间协调](https://docs.aws.amazon.com/freertos/latest/userguide/inter-task-coordination.html)",
      "lesson": "**中优先级任务从来不碰这把锁，怎么会拖住最高优先级任务？**\n\n设低优先级 L 在写 I²C 配置，已经拿到总线互斥锁。高优先级 H 现在也需要 I²C，拿锁失败后进入阻塞。接着日志任务 M 就绪，M 的优先级比 L 高，可以先执行。H 虽然比 M 优先，但 H 正在等锁，调度器不会把 CPU 分给它。H 的等待链就变成「H 等 L 解锁，L 等 M 让出 CPU」。这就是图中看到的反转：M 间接延长了 H 的等待。\n\n**用下面的时间轴对比两轮。** 关闭优先级继承时，H 在第 1 拍等锁，M 连续使用第 2、3、4 拍，L 第 5 拍才恢复并解锁，H 第 6 拍拿到锁。开启后，H 阻塞时 L 临时继承 H 的优先级，L 第 2 拍就能完成临界区，H 第 3 拍拿锁。M 的工作还在，只是等到锁不再影响 H 的时候再做。这些拍数用来对比调度顺序，实际等待取决于负载和抢占。 [FreeRTOS 互斥锁与优先级继承](https://www.freertos.org/Documentation/02-Kernel/02-Kernel-features/02-Queues-mutexes-and-semaphores/04-Mutexes)\n\n**别只测平均时延。** 在 H 请求锁与拿到锁的位置打时间戳，同时保持 M 的日志负载一致，对比两种配置的最长等待时间。若 L 持锁等一个慢外设，即使 L 优先了，硬件也未必更快完成，这段持锁时间还需要单独优化。\n\n```text\nL 持锁 → H 阻塞 → L 临时升优先级 → L 解锁 → H 运行\n```",
      "followLabel": "追问 · 有了优先级继承，还要管持锁时间和加锁顺序吗？",
      "follow": "持锁期间等待慢速 I/O 会扩大阻塞时间。优先级继承也无法消除两个任务互等对方锁造成的死锁。"
    },
    {
      "id": "18",
      "title": "为什么 `FromISR` 版本也受中断优先级限制？",
      "topic": "FreeRTOS 与并发",
      "priority": true,
      "intro": "`FromISR` 是 FreeRTOS 中可从中断处理函数调用的一类接口，例如在中断中向队列发消息。临界区是更新共享状态时需要防止干扰的一段代码。中断紧迫度决定哪些 IRQ 可以在这段代码运行时插进来。",
      "answer": "**在采用 `BASEPRI` 的 FreeRTOS Cortex-M 移植上，`FromISR` 仍要访问受临界区保护的内核对象，因此只能从该临界区能屏蔽的中断调用。** 更紧迫的 IRQ 可以抢占内核临界区，可能看到队列更新到一半的状态。对照移植层门槛配置这类 IRQ，注意同一编码下数值越小，中断越紧迫。 [FreeRTOS Cortex-M 中断优先级](https://html.freertos.org/Documentation/02-Kernel/03-Supported-devices/04-Demos/ARM-Cortex/RTOS-Cortex-M3-M4)",
      "lesson": "**函数名都写了 `FromISR`，为什么高紧迫度的 UART 中断照样可能触发断言？**\n\n想象任务在往队列提交一项数据：数据要先写入队列槽，后续还要更新队列状态和等待者。若另一个执行流在事务只完成一半时也开始操作同一个内核对象，可能看到不一致的状态。FreeRTOS 的常见 Cortex-M 移植在这类短临界区用 `BASEPRI` 暂时挡住会访问内核的中断。优先级更紧迫的硬件中断可以穿过这道屏蔽线，因此这类中断必须避免调用内核 API，才能让临界区的保护成立。 [FreeRTOS Cortex-M 中断优先级](https://html.freertos.org/Documentation/02-Kernel/03-Supported-devices/04-Demos/ARM-Cortex/RTOS-Cortex-M3-M4)\n\n**拿例子对照。** 假设移植层在与 NVIC 配置统一的未移位表示下，允许优先级数字为 `5` 及更大的 IRQ 调用 ISR 版 API。UART 配成 `6` 时，队列更新过程中会被屏蔽，临界区结束后才执行。如果 UART 配成 `3`，它比门槛更紧迫，能在更新过程中插入。因而「更紧急」和「可以安全访问队列」需要分别判断。\n\n**怎么验证？** 核对生效的 NVIC 优先级、优先级分组和 RTOS 门槛表示，再看工程是否启用了 `configASSERT`。不要把移位后的寄存器数值直接与未移位的配置数字比较。若必须让某个 ISR 保持门槛之外的高紧迫度，让它先完成硬件时间关键动作，通过明确的交接机制交给允许访问内核的执行上下文。\n\n```text\n内核正在修改队列 [状态尚未完整]\n高紧迫 ISR 如果此刻插入 → 可能同时修改同一对象\n```",
      "followLabel": "追问 · ISR 唤醒高优先级任务后，什么时候切换？",
      "follow": "如果 ISR 唤醒了更高优先级任务，由移植层的中断退出机制在适当时机请求切换。"
    },
    {
      "id": "19",
      "title": "`vTaskDelay` 和 `xTaskDelayUntil` 有什么区别？",
      "topic": "FreeRTOS 与并发",
      "priority": false,
      "intro": "这两个是 FreeRTOS 让当前任务等待的接口，等待期间可以调度别的任务。它们的输入都是以 Tick 表示的时间，题目要分清到期时间是从「现在」算，还是从「上次计划唤醒」算。",
      "answer": "**`vTaskDelay` 从当前调用时刻往后等，`xTaskDelayUntil` 从上一次计划唤醒时刻加固定周期。** 前一种写在循环末尾时，处理用时也会算进实际周期。后一种可保持周期基准，适合周期采样。到期时任务变为就绪，实际运行时刻仍取决于调度。 [FreeRTOS xTaskDelayUntil](https://www.freertos.org/Documentation/02-Kernel/04-API-references/02-Task-control/03-xTaskDelayUntil)",
      "lesson": "**明明写的是「延时 100 ms」，为什么采样的启动间隔量出来是 120 ms？**\n\n如图假设 0 ms 开始采样，读传感器和处理用了 20 ms。若处理结束才调用 `vTaskDelay` 延时 100 ms，下一轮从 120 ms 开始，接下来的开始时刻是 240 ms。第二轮处理若变成 35 ms，下一次就变成 255 ms。处理时间一并加进了实际间隔，所以一轮比一轮偏。\n\n**把目标时刻固定在一条时间轴上。** 使用 `xTaskDelayUntil` 时，按上一次计划唤醒时刻加周期来计算下一次。第一轮仍然 20 ms 结束，但下一次目标是 100 ms，只等剩下约 80 ms。第二轮即使花 35 ms，也仍以 200 ms 为目标。如果一轮已经做到了 210 ms，200 ms 的目标已错过，调用可能不阻塞。当追上计划时，才再次等待未来的目标时刻。目标是可恢复就绪的时刻，别把它当成一定会在那一刻取得 CPU 的保证。 [FreeRTOS xTaskDelayUntil](https://www.freertos.org/Documentation/02-Kernel/04-API-references/02-Task-control/03-xTaskDelayUntil)\n\n**怎么验证？** 记录每轮开始时刻，让处理中故意有一轮耗时更长。比较后续各轮是否仍接近 `100、200、300 ms` 的计划基准。若采样对抖动敏感，分别看真正硬件触发的时刻与任务开始处理的时刻。\n\n```text\n相对延时：0 ───── 120 ───── 240\n相位计划：0 ─── 100 ─── 200（实际执行可能被推迟）\n```",
      "followLabel": "追问 · 如果要求 ADC 精确地每 1 ms 采样呢？",
      "follow": "如果必须让 ADC 精确地每 1 ms 采样，可考虑硬件定时器触发 ADC，任务在数据就绪后处理。"
    },
    {
      "id": "20",
      "title": "运行一段时间后任务偶发崩溃，怎样验证是不是栈用完？",
      "topic": "FreeRTOS 与并发",
      "priority": false,
      "intro": "任务栈保存函数调用的返回位置、寄存器现场和部分局部变量。调用越深、局部数组越大，剩余栈空间通常越少。栈指针指向当前栈的位置，最小栈余量告诉你测量期间最接近边界到什么程度。",
      "answer": "**复现故障时，核对出事任务的栈指针、栈边界和溢出检测记录，再用栈余量定位是哪条路径把栈用深了。** 用正常负载和异常路径各测一次，关注最小余量及单位。仅有余量偏低或增大栈后不再崩溃，还要排查越界写等其他原因。 [FreeRTOS 栈余量说明](https://html.freertos.org/Documentation/02-Kernel/04-API-references/03-Task-utilities/04-uxTaskGetStackHighWaterMark)",
      "lesson": "**为什么设备平时能跑几天，断开传感器后却一进错误处理就崩？**\n\n任务栈用量取决于同一时刻还没返回的函数及其局部对象。正常路径也许是「任务入口 → 读传感器 → 返回」，而超时路径可能是「读传感器 → 构造错误记录 → 格式化日志 → 驱动输出」。上层调用还没出栈，下层又压入保存的寄存器和局部空间。若这条路径比平时深很多，也可能只有这一支路踩到栈边界。\n\n**把证据换算成实际余量。** 假设该任务分配了 256 个栈元素，目标移植的栈元素为 4 字节。正常负载下，FreeRTOS 的栈余量统计是 80 个元素，也就是 320 字节。复现超时后只剩 5 个元素，即 20 字节。这个变化指向异常路径，要再跟故障现场、栈边界和实际调用链对照。高水位观测依赖测试走过哪些路径，也可能没反映某些预留但未写到的栈空间，别把一次跑出来的数字当作严格上界。 [FreeRTOS 栈余量说明](https://html.freertos.org/Documentation/02-Kernel/04-API-references/03-Task-utilities/04-uxTaskGetStackHighWaterMark)\n\n**验证是哪种破坏。** 在条件允许时同时保存故障任务、SP 和回溯，再用相同超时次数复现。若逐步裁掉最深一层日志后，最小余量上升且栈边界异常消失，有了更直接的证据。若改大栈才让现象消失，也要继续查数组越界，因为扩容可能只是改变了被覆盖的位置。\n\n```text\n任务入口 → 读传感器 → 报错格式化 → 深调用 → 栈余量下降\n```",
      "followLabel": "追问 · 把栈改大后不再崩溃，能直接确定根因吗？",
      "follow": "仅把栈调大后现象消失，还需要检查是否存在越界写或生命周期错误。"
    },
    {
      "id": "21",
      "title": "Central / Peripheral 和 GATT Client / Server 是一回事吗？",
      "topic": "BLE 与智能家居设备端",
      "priority": false,
      "intro": "Central 和 Peripheral 是 BLE 连接角色，用来描述一条链路怎么建立。GATT 是在连接上组织和交换数据的规则，Client 与 Server 描述谁发起属性访问、谁提供被访问的数据。",
      "answer": "**这是两套独立的角色。** 在一条 BLE 连接里，Central 发起连接，Peripheral 接受连接。在一次 GATT 操作里，Client 请求读写或订阅，Server 提供属性数据库。手机作为 Central 连上 MG24 后，可以作为 Client 读板上的特征，MG24 也能在同一连接上作为 Client 读手机提供的特征。 [Bluetooth SIG GATT 角色](https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/Core-62/out/en/host/generic-attribute-profile--gatt-.html)",
      "lesson": "**把连接角色和访问角色分开画**\n\n用手机里的 nRF Connect 连一块 MG24，手机发起连接，所以它在这条链路上是 Central。随后你在手机上点开设备的采样服务，按下 Read，这一次手机发起属性读取，所以它同时是 GATT Client。\n\n图里要沿两条关系分别看。连接那条线回答谁发起连接，属性那条线回答谁访问数据库。读周期时，手机 Client 发读取请求，MG24 Server 用自己的属性数据库回应。服务器主动发送通知后，手机仍是使用该数据库的 Client，并不会因为数据方向变了而交换角色。\n\n反过来，如果开发板实现了对手机 GATT 服务的访问，在同一条连接上也可以由板子发送属性读取请求。此时针对那次访问，开发板是 Client，手机是 Server。角色是否实际可用要看两端实现和配置。\n\n复盘时只给自己两个动作：「手机发起连接」「板子读取手机里的特征」。先分别说出两套角色，再解释为什么不能仅根据读请求方向判断 Central。\n\n```text\n连接：手机 Central → MG24 Peripheral\n属性：手机 Client  → MG24 Server\n```",
      "followLabel": "追问 · 手机显示已连接就能认定业务功能正常吗？",
      "follow": "已连接只能说明连接建立。应用还需要检查服务发现、特征访问和实际收发。"
    },
    {
      "id": "22",
      "title": "Service、Characteristic、Value、UUID 和 handle 怎么区分？",
      "topic": "BLE 与智能家居设备端",
      "priority": true,
      "intro": "以温度计为例，采样服务是一组相关功能，里面可以有「采样周期」这个特征，值就是其中编码的周期。UUID 用来识别是哪个类型，handle 是在这一份 GATT 数据库中定位某条属性记录的编号。",
      "answer": "**Service 是功能分组，Characteristic 是服务中的一个数据项，Value 是该项实际读写的内容。** 特征由声明、值属性和可选描述符构成。**UUID 标识类型，handle 定位当前服务器数据库中的一条属性记录。** 客户端用 UUID 识别要找的服务或特征，再用发现得到的值句柄读取具体内容。 [Bluetooth SIG GATT 规范](https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/Core-62/out/en/host/generic-attribute-profile--gatt-.html)",
      "lesson": "**从服务找到真正的值**\n\n假设一块设备有温度采样和电量上报。客户端先看到 `Sampling Service`，展开才看到 `Sample Period`。把它想成入口、说明、内容三层：服务把相关功能放在一起，特征声明告诉客户端类型和可读写属性，真正存周期字节的是独立的值属性。\n\n图中周期是 200 ms，协议规定两字节小端，所以值属性的载荷是 `C8 00`。UUID 帮客户端识别这是什么类型的服务或特征，句柄定位当前数据库中的具体属性。读值时客户端需要用值属性的句柄，读取特征声明的句柄得到的是声明信息。\n\n这也解释了为什么打印了正确 UUID，客户端仍可能读错。如果改过固件的属性布局，旧句柄未必还指向原属性。应按产品的服务发现和缓存策略处理数据库变化，并结合实际读请求中的句柄与回包检查。\n\n复盘时试着自己画 `Service → Characteristic → Value`，在「发现目标」旁标 UUID，在「读取这个实例」旁标 handle，并把 `C8 00` 写在 Value 旁边。\n\n```text\nSampling Service\n└─ Sample Period\n   ├─ 声明：类型与属性信息\n   └─ 值属性：周期的编码字节\n```",
      "followLabel": "追问 · 以 Sample Period 为例，服务、特征和值分别是什么？",
      "follow": "例如 `Sampling Service` 里放一个 `Sample Period` 特征，周期字节存于其值属性。两字节周期的字节序由应用协议约定。"
    },
    {
      "id": "23",
      "title": "Notify 和 Indicate 有什么区别？手机收不到通知查什么？",
      "topic": "BLE 与智能家居设备端",
      "priority": false,
      "intro": "Notify 和 Indicate 都是 BLE 服务端主动把特征值发给客户端的方式。CCCD 是客户端用来配置是否接收这类更新的描述符。ATT 确认是属性协议层对一次 Indicate 的回应。",
      "answer": "**Notify 和 Indicate 都由服务端推送。Notify 发完无需等 ATT 确认，Indicate 要客户端返回确认，同一 ATT 通道才能继续发下一条 Indicate。** 这个确认只说明 ATT 收到。**手机收不到时，先核对特征是否支持这种方式、当前连接的 CCCD 是否启用了它，再检查服务端实际发送时用的连接、值句柄和返回状态。** [Silicon Labs GATT 交互流程](https://docs.silabs.com/bluetooth/8.3.0/bluetooth-gatt/gatt-flowcharts)",
      "lesson": "**两种确认各回答什么**\n\n假设设备上报温度，手机要先告诉设备它对这个值的更新感兴趣。它通过该特征的 CCCD 开启 Notify 或 Indicate。设备改了自己的特征值之后，仍需要按产品的发送逻辑把更新发出去。\n\nNotify 会直接推送值，ATT 层不再要求手机回确认。Indicate 发送一个值后等待客户端的 ATT 确认，再继续在同一条 ATT 通道上发送下一次 Indicate。交互图里选择 Indicate，发送一次后先不确认，观察第二次为什么要等待。 [Bluetooth ATT 规范](https://www.bluetooth.com/wp-content/uploads/Files/Specification/HTML/Core-54/out/en/host/attribute-protocol--att-.html)\n\n如果业务是「插座必须确认已经断开」，即使客户端确认收到了那条 Indicate，也只能说明 ATT 消息被确认，仍要由相应角色提供确认实际状态的业务机制。反过来，周期温度上报若能接受旧样本被新样本覆盖，Notify 的交互负担更低。\n\n遇到「已连上但没通知」，沿顺序检查当前连接、特征的 Notify 属性、CCCD 状态、实际发送的句柄和调用返回值。用读取同一特征确认其值是否更新，也能把取值问题和主动发送问题分开。\n\n```text\nNotify  ：Server ── 值 ──→ Client\nIndicate：Server ── 值 ──→ Client ── ATT 确认 ──→ Server\n```",
      "followLabel": "追问 · 仅更新本地特征值，手机就会收到通知吗？",
      "follow": "通常不会。更新本地值会影响后续读取，要让已订阅的手机收到通知，服务端还要按栈的接口主动发送。 [Silicon Labs 特征值类型](https://docs.silabs.com/bluetooth/latest/bluetooth-gatt/characteristics-value-types)"
    },
    {
      "id": "24",
      "title": "手机通过 BLE 修改采样周期，固件怎么组织？",
      "topic": "BLE 与智能家居设备端",
      "priority": true,
      "intro": "采样周期是两次计划采样之间的间隔。BLE 写入请求携带的是新周期参数，真正调整下次采样时刻的是定时或采样逻辑。先分清谁收命令、谁安排时间，再确定各自怎么回应。",
      "answer": "**BLE 回调负责接收、校验和投递设置请求，采样任务负责修改周期并重新安排下次唤醒。** 回调检查目标特征、写入权限、长度和取值，再把解码后的周期交给采样任务。对需要应用回应的写请求，按 BLE 栈要求返回结果，并约定成功表示已接收还是已生效。这样只有采样任务管理周期与定时基准，切换时机能从任务执行顺序推出来。 [Silicon Labs 特征值类型](https://docs.silabs.com/bluetooth/latest/bluetooth-gatt/characteristics-value-types)",
      "lesson": "**用周期修改把任务职责串起来**\n\n例如当前采样周期是 1000 ms，手机要改成 500 ms。按练习约定它写入两字节 `F4 01`，低字节在前。BLE 回调先检查特征是不是 `Sample Period`、长度是不是 2、解出的 500 是否符合设备范围，然后把一个值为 500 的更新事件交给采样任务。\n\n为什么不在回调中直接改所有对象？采样任务可能正在等待旧的下一次唤醒，也可能正在取一组数据。让采样任务独自拥有周期和定时基准，可以清楚定义何时切换。比如「处理到设置事件时，按新周期重新安排下一次采样」，实际时刻便能从这一个任务的日志推出来。\n\n写入响应的语义也要先约定。如果表示成功入队，则队列满时要报告失败，客户端收到响应后也可能有一小段时间读到旧配置。如果表示已经应用，则需要等应用侧结果或另行上报生效状态，同时遵守实际 BLE 栈对响应时限的要求。\n\n验证时先测合法的 `F4 01`，再测一字节数据和超范围值。抓手机写入、配置事件消费、下一次采样三处时间戳，确认错误请求没有改变采样节奏。\n\n```text\n手机写入 → 回调校验 → 队列 → 采样任务应用 → 可选上报\n```",
      "followLabel": "追问 · 如果设置值还要写入 Flash，怎么处理失败？",
      "follow": "把运行状态和保存状态分别反馈。若写 Flash 失败，报告未保存并保留上次有效记录。产品可以允许新周期暂时在 RAM 生效，或要求先保存成功再生效。前一种方案在重启后应恢复上次保存的周期，后一种方案要在保存失败后继续使用原周期。"
    },
    {
      "id": "25",
      "title": "Cortex-M 进 HardFault 后，先看什么？",
      "topic": "故障定位与系统设计",
      "priority": true,
      "intro": "HardFault 是 Cortex-M 的一种异常。发生异常时，CPU 通常会把一部分出事前的寄存器保存在栈里，这些内容叫异常栈帧。PC 指向执行位置，匹配版本的 ELF 能用来查那个地址对应什么指令。",
      "answer": "**先在复位前保存异常栈帧中的 PC、LR、xPSR，以及内核支持的故障状态寄存器。** 用同版 ELF 把保存的 PC 对回指令，再结合故障类型判断是精确访问错误、延后上报的写错误，还是进入异常时就发生了问题。只有状态位表明地址有效时，才使用 BFAR 或 MMFAR 的地址。 [Arm 故障分析应用笔记](https://www.keil.com/appnotes/files/apnt209.pdf)",
      "lesson": "**先区分异常处理程序的位置和出事前的位置**\n\n假设设备正常采样几小时后突然进了 HardFault。继续单步或复位，很可能找不到触发时刻的现场。首先用调试器断在故障入口，或者让故障处理代码保存异常栈帧和故障状态。\n\n调试器此时显示的当前 PC 可能已经在 HardFault 处理函数里。要找出事前的位置，应根据异常返回信息定位正确的栈，再读栈帧保存的 PC；若故障状态表明入栈本身失败，则先验证栈帧能否使用。拿与板子固件匹配的 ELF 查反汇编，例如保存的 PC 对应 `ldr r1, [r0, #4]`，而栈帧里的 `r0=0`，这条指令试图访问地址 `0x00000004`。\n\n如果支持相关故障状态寄存器，再看地址有效位。若状态指向精确的数据总线错误且报告了有效故障地址，可把那一地址和反汇编算出的地址对照。若记录的是不精确写故障，故障可能异步上报，保存的 PC 未必就是发起写入的指令，此时要追之前的外设访问和写缓冲相关路径。\n\n复盘时能把证据顺序说出来：故障帧定位指令，寄存器算出访问，状态位判断地址和时序是否可信。先区分非法指针、失效外设资源和更早的越界写，再改代码。\n\n```text\n异常栈帧 → PC → 对应反汇编 → 检查地址与寄存器\n```",
      "followLabel": "追问 · 保存的 PC 一定指向引发故障的指令吗？",
      "follow": "总线写故障若是非精确上报，保存的 PC 可能指向后续指令。结合故障类型和最近的外设操作缩小范围。"
    },
    {
      "id": "26",
      "title": "设备偶发重启，怎样区分看门狗、供电和软件重启？",
      "topic": "故障定位与系统设计",
      "priority": false,
      "intro": "看门狗是必须定期刷新的一种硬件计时器，超时可触发复位。供电复位可由掉电或电压过低等事件引起，软件复位由程序发出请求。复位原因寄存器记录芯片检测到的复位来源。",
      "answer": "**启动时先读复位原因寄存器，再用对应证据确认发生了什么。** 看门狗标志对应喂狗超时，继续查关键任务是否停止推进。欠压或上电标志结合电源波形判断供电问题。软件复位标志要和复位前主动写入的原因记录对照。标志可能同时置位或累计，读取后按目标芯片的规定清除。 [Silicon Labs 复位原因说明](https://docs.silabs.com/gecko-platform/4.4.4/platform-emlib-efr32xg24/rmu)",
      "lesson": "**复位后要保留能区分前因的证据**\n\n设备晚上重启，第二天只看到一条新的启动日志。这条日志只能证明它重新启动过。假设候选原因有供电下跌、软件主动复位和看门狗：三者都能出现相同的启动日志，却要完全不同的修复。\n\n启动很早读取并记录芯片的复位标志，再按手册规定清除。为看门狗排查准备一份前次运行的任务进度，例如串口最后消费的序号、采样任务最后一次完成的时间。能保留哪些状态取决于复位类型和存储介质，普通 RAM 的内容不能假定在掉电后仍在。\n\n同样是「设备复位」，看门狗标志说明超时触发了重启，还需要看最后一次任务进度才能回答为什么超时。欠压标志要结合电压跌落发生的时刻。软件复位标志只能说明芯片收到了软件请求，要区分用户主动重启和故障处理中的重启，需要请求方提前记录理由。\n\n验证时分别主动触发一个已知的软件复位、模拟关键任务卡死、在安全台架上观察掉电重启。先确认诊断链能把三种场景区分开，再用它追偶发故障。\n\n```text\n异常发生 → 保留进度／现场 → 复位 → 启动读取原因\n```",
      "followLabel": "追问 · 为什么要由一个监督逻辑集中决定是否喂狗？",
      "follow": "如果各个任务能随意喂狗，一个正常任务可能掩盖其他关键任务卡死。故障注入时验证卡死确实会触发恢复。"
    },
    {
      "id": "27",
      "title": "串口几小时才丢一次帧，你怎样定位？",
      "topic": "故障定位与系统设计",
      "priority": true,
      "intro": "一帧是串口协议规定的一条完整消息。它需要经过线路、UART 硬件、DMA 或 FIFO、应用解析器才能交给业务。说「丢了一帧」时，先标出是哪一段还能看到它、下一段什么时候看不见。",
      "answer": "**给帧加序号和时间戳，从线上数据一路对照 UART、DMA／FIFO 和解析结果，找出帧第一次消失的位置。** 线上有帧但 FIFO 满计数增加，就查消费延迟和缓冲区容量。FIFO 里的原始数据完整但解析器报错，就重放这段数据查分帧、长度和校验。修复后用相同的突发流量和任务负载复测。",
      "lesson": "**计数器分段能定位第一次丢失的位置**\n\n假设采集端发现应用收到帧 10 和 12，少了 11。第一反应可能是改解析逻辑，但这时候还不知道 11 是没到线、在 DMA 或 FIFO 丢失，还是被解析器拒绝。\n\n用同一个时间基准做分段观测。线上抓包显示 10、11、12 都存在，UART 错误计数不变，FIFO 满计数恰好在帧 11 到来时增加。如果同时看到消费任务被长临界区推迟，那么问题已经缩在搬运到消费这段，先验证缓冲区容量和最坏消费间隔。\n\n换一种情况，FIFO 没满，记录下来的原始字节也完整，但校验失败增加。此时拿这些原始字节重放给解析器，检查切帧逻辑。重放时如果拆成不同的块就出现问题，应定位块边界处理，数据在串口线上可能完全正确。\n\n复测要用相同突发长度和调度负载。现场可以留计数和少量最近事件，避免大量日志改变时序后把问题掩盖掉。\n\n```text\n线路序号 → UART 错误 → DMA 进度 → FIFO 满 → 解析校验\n```",
      "followLabel": "追问 · 如果加日志后问题消失，下一步怎么做？",
      "follow": "日志本身可能改变时序。现场可以先保留计数和最近少量事件，异常后再导出。"
    },
    {
      "id": "28",
      "title": "配置写 Flash 时突然断电，怎样避免两份数据都坏掉？",
      "topic": "故障定位与系统设计",
      "priority": false,
      "intro": "擦除单元是 Flash 一次能独立擦掉的最小区域，例如一页。配置记录是一份可读回的数据。提交标记记录这份数据是否已经写完，可以在重启扫描时把半条记录排除掉。",
      "answer": "**用两个独立擦除单元，保证新记录完成提交前始终留着一份已验证的旧记录。** 新记录先写序号、长度、数据和完整性校验，随后按器件允许的编程方式写提交标记。启动只选择完整、已提交的最新记录。只有新记录可恢复后才回收旧区域。 [ST EEPROM 模拟与掉电恢复](https://www.st.com/resource/en/application_note/dm00311483.pdf)",
      "lesson": "**不要擦掉最后一份可用记录**\n\n假设设计成每次都在唯一的擦除单元里覆盖原地址配置，并且新位模式需要先擦除。若刚擦掉旧记录就断电，重启时两份都用不了。换成独立擦除单元后，擦除新区不会连带擦掉上一份记录。\n\n改成两个独立擦除区域。A 中已经提交版本 7；开始保存版本 8 时先向 B 写头部和数据。若中途掉电，B 可能留下不完整内容，但 A 仍有效。B 校验通过后再按设备允许的程序粒度写提交标记；到了这一步，重启才允许选版本 8。\n\n启动时要用完整性检查和提交状态一起判断。只看到较大的序号还不够，因为序号可能先于内容被写入。如果两份都有效，再根据版本和序号规则选最新。旧区域回收要等新记录可用。也要为 Flash 寿命、对齐和重复写入限制留出设计空间。 [ST EEPROM 模拟与掉电恢复](https://www.st.com/resource/en/application_note/dm00311483.pdf)\n\n把掉电测试放在每个阶段：写新页前、写头后、写载荷一半、提交后、清理旧页时。每次重启都应得到一份完整的已提交配置。\n\n```text\n旧记录有效 → 写新数据 → 校验 → 写提交标志 → 可回收旧记录\n```",
      "followLabel": "追问 · 如何验证掉电恢复设计？",
      "follow": "要验证写数据前、写一半、写提交标记和擦除旧记录时掉电的结果。校验用于发现损坏，还要考虑寿命和序号回绕。"
    },
    {
      "id": "29",
      "title": "按键和 BLE 同时控制一盏灯，怎样保证状态一致？",
      "topic": "故障定位与系统设计",
      "priority": true,
      "intro": "按键可以表达「翻转当前状态」，BLE 命令可以表达「设置为开」或「设置为关」。事件是送给状态任务的动作描述。灯的目标状态、驱动动作是否完成、对外上报的状态都需要定义清楚。",
      "answer": "**让一个任务统一修改灯状态和驱动硬件，按键与 BLE 只负责投递命令。** 任务按约定的顺序消费事件，执行后更新状态并上报结果。按键的翻转和远程的开关要定义清楚，队列满、重复命令和硬件执行失败也要有明确反馈。",
      "lesson": "**同样两条操作，交换顺序结果不同**\n\n灯初始灭。按键事件代表「把现在的状态翻转」，BLE 的远程 OFF 代表「把状态明确设为灭」。这两个操作语义不同，所以谁先执行真的会改变结果。\n\n先按键再 OFF，是灭 → 亮 → 灭；先 OFF 再按键，是灭 → 灭 → 亮。如果按键回调和 BLE 回调都直接写状态，甚至可能读到不同的旧值。用同一个队列把两种事件按约定顺序交给状态任务，实际动作就能从事件顺序推导出来。\n\n同一个任务还可以把状态更新与回执对应起来。比如远程 OFF 入队时报告「已接收」，消费并成功驱动 GPIO 后再报告「已执行」。如果硬件有独立状态反馈，可以继续核对灯是否真的熄灭。队列满时，事件是丢弃、重试还是覆盖，要按产品要求做明确选择。\n\n复盘时用两条事件序列做测试，并记录入队、出队和写 GPIO 的时间戳。断言结果不同，才能证明队列保留了影响状态的顺序。\n\n```text\n灭 → 翻转 → 亮 → 远程关 → 灭\n灭 → 远程关 → 灭 → 翻转 → 亮\n```",
      "followLabel": "追问 · 灯初始为灭，两种命令交换顺序，结果一定相同吗？",
      "follow": "可以拿两个顺序现场推演。灯初始为灭，按下之后远程关灯，结果灭。远程关灯之后按下，结果亮。"
    },
    {
      "id": "30",
      "title": "怎么证明省电优化真的有效？",
      "topic": "故障定位与系统设计",
      "priority": false,
      "intro": "低功耗优化要衡量完成同样工作需要多少能量。在固定电压下，可用同样时长的平均电流作比较。睡眠电流是一段低电流，唤醒峰值是一段高电流，判断耗能还得看每段持续多久。",
      "answer": "**在相同供电和业务条件下，比较优化前后每个完整周期的平均电流或完成相同工作的耗能，并确认功能和响应仍达标。** 测量窗口要同时覆盖睡眠和唤醒，并包含足够多的完整周期。睡眠电流、峰值和活跃时长用于解释哪部分把总耗能降了下来。",
      "lesson": "**用波形面积看平均消耗**\n\n假设设备睡眠时仅 10 µA，活跃时约 10 mA。两版固件峰值和睡眠电流都相同，但一版每秒活跃 100 ms，另一版只活跃 10 ms。这两份示波器截图可能同样有尖峰，电池消耗却会差很多。\n\n把波形在一秒内的面积除以一秒，就是平均电流。活跃 100 ms 的版本为 `10 × 0.1 + 0.01 × 0.9 = 1.009 mA`，活跃 10 ms 的版本为 `10 × 0.01 + 0.01 × 0.99 = 0.1099 mA`。峰值相同，平均电流仍明显降低。如果两次供电电压不同，要用电压和电流一起计算耗能。\n\n然后把峰值与实际事件对应，例如无线窗口、传感器读取和日志输出。如果改动是延长采样周期，必须把响应延迟和数据量一起检查。否则少消耗的电，很可能来自设备少做了用户期望的工作。\n\n验证时固定连接参数、业务负载与供电，从足够长的可比时间窗算平均值，再比较关键事件和服务指标。不同用例的平均值需要分别报告。\n\n```text\n电流：▁▁▁▇▇▁▁▁▁▇▇▁▁▁\n阶段：睡眠 → 活跃 → 睡眠 → 活跃 → 睡眠\n```",
      "followLabel": "追问 · 如果以前的项目没有量化功耗，你会怎么回答？",
      "follow": "项目回答用自己的测量条件和数据。例如采样窗口、外设是否开启、连接是否持续。缺少实测数据时可以解释将如何验证。"
    },
    {
      "id": "31",
      "title": "进程和线程有什么区别？线程各自有哪些资源？",
      "topic": "嵌入式 Linux",
      "priority": false,
      "intro": "进程可以理解成运行中的程序实例，拥有一套可见的资源，例如地址空间和文件描述符。线程是其中独立执行指令的一条路径，自己保存下次执行到哪儿，以及用哪个栈。",
      "answer": "**进程划分资源和隔离边界，线程是进程内可独立调度的执行流。** 同一进程的线程共享虚拟地址空间和文件描述符等进程资源。每个线程有自己的栈、程序计数器、寄存器现场和调度状态，也能有自己的线程局部存储。线程栈仍在共享地址空间中，能否通过指针访问其中的对象还取决于对象生命周期和同步。",
      "lesson": "**线程有自己的执行现场，但可以访问同一块内存**\n\n把资源和执行分开看。进程通常拥有一套地址映射，同一进程的线程都用这套映射查找对象。调度器可以单独暂停其中一个线程，所以每个线程还要保留自己的寄存器、栈指针和执行位置。画在同一个地址空间里的两块线程栈归不同线程使用，地址本身仍遵循同一套映射。\n\n假设设备采集线程 A 读到 `25`，把局部变量 `sample` 的地址放进队列，上传线程 B 稍后取出来。同一进程的两个线程看到的是同一套地址。B 在对象仍有效、访问已妥善同步时，能顺着这个地址读到 A 栈上的 `25`。\n\n**一次看似能跑通的测试为什么会翻车？** 如果 B 能赶在 A 返回前处理，读到的是这次样本。可是一旦 B 被调度得晚，A 已经从采集函数返回，`sample` 的生命周期就结束了。指针可能还在原地，但同一段栈空间可能已经被下一次调用拿走。这个错误就可能表现为偶尔上传了上一帧甚至看似随机的数据。\n\n**自己设计一组对比。** 把队列元素改成样本值的副本，再假设 B 永远迟到一轮。此时 B 仍能读到这一轮提交的样本。如果 B 是另一个进程，连「同一个指针数值就指向同一对象」这个前提也不成立，需要显式传数据或建立共享内存。\n\n```text\n进程地址空间\n├─ 共享代码、堆和全局数据\n├─ 线程 A 的栈\n└─ 线程 B 的栈\n```",
      "followLabel": "追问 · 把局部变量指针交给另一个线程会有什么风险？",
      "follow": "把局部对象地址交给其他线程时，必须保证原函数返回或复用对象之前，接收方已经用完。"
    },
    {
      "id": "32",
      "title": "`read()` 能保证返回请求的所有字节吗？",
      "topic": "嵌入式 Linux",
      "priority": false,
      "intro": "`read(fd, buf, count)` 尝试从文件描述符 `fd` 对应的对象读取字节，把实际取得的数据写入 `buf`。参数 `count` 是这次请求的上限，返回值告诉你实际发生了什么。",
      "answer": "**不能。对正长度请求，`count` 是这次最多读取的字节数，返回的正数才是实际读到的字节数。** 例如缓冲区只有 3 字节可取时，请求 8 字节也可能先返回 3，应用根据返回值继续拼接。普通文件或管道读完时返回 0，非阻塞读暂时无数据时通常返回 `-1` 并设置 `EAGAIN`，串口还要按终端模式解释返回 0。 [Linux read(2)](https://man7.org/linux/man-pages/man2/read.2.html)",
      "lesson": "**read 的长度参数只是上限**\n\n例如串口协议的帧长固定为 8 字节。设备分两段发 `abc` 和 `defgh`，而你的应用在字节 `c` 到达后立刻调用读取。驱动在当前模式下允许先返回已有的 3 字节，`8` 只是给这次读取设了上限。内核也不知道你的应用把 8 个字节叫作一帧。\n\n**沿着图数下标。** 第一次返回 `3`，就只把 `buf[0..2]` 当有效数据，累计量 `used` 变为 3。第二次从 `buf + 3` 开始，最多请求剩余的 5 字节，读完才把 8 字节交给协议解析。要是第二次仍然写 `buf` 开头，`de` 就会盖住最早收到的 `ab`。\n\n**返回 0、暂时没数据和短读要分开处理。** 对于管道，写端都关掉且缓冲已读完时会见到 EOF。非阻塞描述符暂时读不到数据时，常见结果是 `EAGAIN`，此时已有的 3 字节应保留，等下次可读。串口还得按终端配置解释返回 0。复盘时把输入改成 `3 + 2 + 3` 三次到达，依次写出下一次读取起点。 [Linux read(2)](https://man7.org/linux/man-pages/man2/read.2.html)\n\n```text\n第一次：abc       ← 3 字节\n第二次：   defgh   ← 5 字节\n合并：  abcdefgh\n```",
      "followLabel": "追问 · 收到半条协议消息时怎么处理？",
      "follow": "收到半个消息先保留已读数据，下一次从剩余位置继续按应用协议拼接。"
    },
    {
      "id": "33",
      "title": "为什么条件变量要放在 `while` 里等待？",
      "topic": "嵌入式 Linux",
      "priority": false,
      "intro": "条件变量用于让线程睡眠，等别人通知「共享状态可能变了」。真正决定线程能否继续的是受同一把锁保护的条件，比如队列里是否有数据。通知到了也要重新检查这个条件。",
      "answer": "**因为被唤醒只说明应该重新检查条件，返回时不保证条件为真。** 等待期间互斥锁会释放。线程醒来重新拿到锁前，其他线程可能已经取走唯一的数据，等待本身也可能虚假唤醒。因此用 `while` 在同一把锁内检查队列非空等条件，条件仍不满足就继续等。 [POSIX 条件等待](https://man7.org/linux/man-pages/man3/pthread_cond_wait.3p.html)",
      "lesson": "**醒来时条件可能已经被别人消费**\n\n设接收队列初始为空，两个消费者 A、B 都在等。生产者在互斥锁内放入唯一的一条消息，广播唤醒。A 先重新拿到锁，把这一条取走后解锁。B 随后重新拿到锁，看见的队列已经是空的。\n\n**为什么第一次判断就不能管到底？** B 在入睡时会释放锁，让生产者能修改队列。返回时虽重新持有锁，唤醒这个动作只表示「可以再看一次队列」。若用 `if`，B 从等待返回后就直接执行取消息。把判断放进 `while (count == 0 && !closed)` 后，B 会拿着同一把锁重新读 `count`，为空就再次等待。这个写法也能处理虚假唤醒。 [POSIX 条件等待](https://man7.org/linux/man-pages/man3/pthread_cond_wait.3p.html)\n\n**把场景换成关闭空队列。** 此时 `count` 仍为 0，但 `closed` 为真，等待条件不再满足。醒来的线程应走退出分支。想想如果少判断 `closed`，广播之后它会走到哪里。\n\n```text\n一条消息到达 → A 取走 → B 检查发现空 → B 继续等\n```",
      "followLabel": "追问 · 有界队列关闭时，两种等待线程分别怎么退出？",
      "follow": "有界队列关闭时，要让等待读和等待写的线程都有机会醒来，并把 `closed` 纳入判断条件。"
    },
    {
      "id": "34",
      "title": "开发板上电后，Linux 从哪里开始启动？",
      "topic": "嵌入式 Linux",
      "priority": true,
      "intro": "板子上电时，CPU 先从芯片规定的地址取指。Boot ROM 是固化在芯片里的第一段启动代码，引导程序负责装载系统镜像，Linux 内核接手后才初始化系统并启动用户态。",
      "answer": "**常见 ARM 开发板复位后先执行 SoC 的 Boot ROM，Linux 内核要等引导程序加载并交出控制权才开始执行。** Boot ROM 选择启动介质并加载下一阶段。引导程序准备硬件，加载内核、设备树和可选的 initramfs。内核初始化自身和设备，再按启动配置进入用户态 PID 1。有 initramfs 时，早期用户态入口可以负责挂载真正的根文件系统。",
      "lesson": "**先执行固化的引导代码，交接后才执行 Linux**\n\n常见 SoC 复位时有一个确定的执行入口，先由芯片中的 Boot ROM 去启动介质找到下一阶段。引导程序加载好内核镜像、设备树等材料之后，再跳到内核入口。串口打印 `Starting kernel` 常是引导程序发出的交接提示。如果接着出现内核报错 `VFS: Unable to mount root fs`，才能确认 CPU 已执行到内核挂载根文件系统的阶段。此时用户态还无法使用目标根目录里的程序和库。\n\n**对照流程图逐层找证据。** Boot ROM 先从选定介质找下一阶段程序。引导程序准备运行环境，把内核和设备树等交给内核。内核要有办法识别存储设备、找到目标分区并读懂文件系统，系统才能进入正常用户态。若报错指向挂载失败，先对照内核实际收到的根设备参数和日志里发现的分区。分区都没发现时先查控制器驱动，已发现但挂载失败时再查分区和文件系统。驱动如果只放在尚未挂载的根分区里，就无法靠该分区上的模块给自己解锁。提供 initramfs 的系统则可以在早期用户空间处理一些准备工作。\n\n**练习定位。** 把最后一行日志换成提示根分区已经挂载、却找不到可用的 init。你会转向检查用户态入口及其依赖，这和前一个卡点属于不同阶段。\n\n```text\nBoot ROM → 引导程序 → Linux 内核 → 根文件系统 → PID 1\n```",
      "followLabel": "追问 · 串口停在 `VFS: Unable to mount root fs`，先查什么？",
      "follow": "先确认实际传给内核的根设备参数，再查存储控制器、文件系统驱动是否能在挂载根目录前使用，以及设备是否已就绪。"
    },
    {
      "id": "35",
      "title": "设备树里的 `compatible`、`reg`、`interrupts` 分别做什么？",
      "topic": "嵌入式 Linux",
      "priority": true,
      "intro": "设备树是启动时交给内核的一份硬件描述。每个节点描述某个设备，属性可以说明它是什么型号、寄存器或总线地址在哪、中断接在哪。驱动据此识别设备并取得资源。",
      "answer": "**`compatible` 用来匹配驱动，`reg` 用来描述地址资源，`interrupts` 用来描述怎么接入中断控制器。** 例如 I²C 设备的 `reg` 可以是总线地址，控制器节点的 `reg` 可以是寄存器基址和长度。中断号、触发方式等具体字段要按中断控制器的绑定解释。 [Linux 设备树文档](https://docs.kernel.org/devicetree/usage-model.html)",
      "lesson": "**让设备描述和驱动代码分工**\n\n假设板上有一个挂在 I²C 控制器下的温度传感器，地址是 `0x48`，数据就绪引脚接到了某个 GPIO 中断控制器。驱动代码能实现「怎么读温度」，实际接在哪条总线、地址是多少、就绪信号接哪里，要由板级描述提供。\n\n**这三个属性各解决一个问题。** `compatible` 让内核选择能处理这个型号的驱动。对这个 I²C 子节点，`reg` 描述的是 I²C 设备地址。到了 I²C 控制器自身的节点，`reg` 可能描述 CPU 访问控制器寄存器的地址范围。`interrupts` 的各个单元则由所关联的中断控制器和绑定解释，例如中断线和触发方式。 [Linux 设备树文档](https://docs.kernel.org/devicetree/usage-model.html)\n\n**改错一个地方会在哪一步暴露？** 改错 `compatible` 可能匹配不到驱动。把 `reg` 从 `0x48` 写成邻近的 `0x49`，驱动可能仍能进入探测，却收不到正确设备的应答。若只有触发沿配错，轮询读数可能正常，依赖中断的接收却没有数据。先确认运行中的设备树，再对照日志和实际连线。\n\n```text\n设备树节点 → compatible 匹配 → 驱动 probe → 读取 reg 与资源\n```",
      "followLabel": "追问 · DTS 改了，设备还是没出现，如何分层验证？",
      "follow": "先检查运行时实际加载的设备树和节点状态，再确认驱动已启用、匹配成功，最后检查 probe 日志及电源、时钟、引脚资源。"
    },
    {
      "id": "36",
      "title": "驱动 `probe` 为什么可能没调用或延后调用？",
      "topic": "嵌入式 Linux",
      "priority": false,
      "intro": "`probe` 是 Linux 驱动的设备探测回调。驱动和设备匹配以后，通常由它确认硬件能否用、申请资源并初始化。时钟、电源等资源还没准备好时，探测可能需要等依赖就绪。",
      "answer": "**`probe` 是初始化已匹配设备的入口。设备没有枚举、驱动没有注册或匹配不上时，不会调用。** 匹配后，电源或时钟等供应者未准备好也会推迟探测，例如驱动已进入 `probe` 后返回 `-EPROBE_DEFER`，由内核择机重试。排查时分清是未匹配、等待依赖，还是进入后初始化失败。 [Linux 设备驱动模型](https://docs.kernel.org/driver-api/driver-model/driver.html)",
      "lesson": "**匹配决定能否进入探测，依赖决定何时能探测完**\n\n例如某个传感器一直没有生成用户态接口，日志里却能看见驱动的 `probe` 入口。这个入口本身已经是证据。它说明本次至少完成了设备与驱动匹配，问题可以继续往资源申请或设备应答查。 [Linux 设备驱动模型](https://docs.kernel.org/driver-api/driver-model/driver.html)\n\n**把三种卡点放到图上。** 设备没枚举出来，或设备、驱动没有匹配时，不会进入驱动的探测函数。依赖未满足时，探测也可能被延后。例如驱动进入 `probe` 后发现所需的时钟还未就绪，可以返回 `-EPROBE_DEFER` 请求内核稍后重试。若资源已经拿齐但设备读出的芯片 ID 不符，应查接线、地址、供电或型号。\n\n**看哪条日志最能缩小范围？** 对比「从没有入口日志」「入口出现并报告电源资源未就绪」「电源资源成功后读 ID 失败」。把它们分别落在匹配前、资源阶段、设备识别阶段，你就能解释下一步该查谁。\n\n```text\n设备出现 → 匹配 → probe\n                   ├─ 资源就绪 → 注册接口\n                   └─ 依赖未就绪 → 延后探测\n```",
      "followLabel": "追问 · 用设备托管资源后，卸载就够了吗？",
      "follow": "托管资源能按生命周期回收相应对象。驱动仍需保证设备停止产生新工作，并在回调使用的资源释放前同步停止或取消这些工作。 [Linux devres 文档](https://docs.kernel.org/driver-api/driver-model/devres.html)"
    },
    {
      "id": "37",
      "title": "`select`、`poll`、`epoll` 怎么选？LT 和 ET 有什么区别？",
      "topic": "嵌入式 Linux",
      "priority": true,
      "intro": "`select`、`poll`、`epoll` 都用来等待多个文件描述符的 I/O 就绪，比如等几个连接中哪个有数据可读。LT 和 ET 是 `epoll` 报告就绪事件的两种模式。就绪以后，数据还要由应用自己读取。",
      "answer": "**少量描述符可用 `poll`，兼容旧接口时可用 `select`，但后者有描述符编号上限。Linux 上要监视大量连接且每次活跃的较少时，可用 `epoll`。** 前两者每次等待都提交关注集合，`epoll` 在内核保存关注集合并返回就绪事件。LT 看对象是否仍就绪，ET 关注就绪变化。ET 下常在收到事件后用非阻塞读写推进到 `EAGAIN`，避免剩余数据一直等不到新通知。 [Linux select(2)](https://man7.org/linux/man-pages/man2/select.2.html) · [Linux epoll(7)](https://man7.org/linux/man-pages/man7/epoll.7.html)",
      "lesson": "**先看关注名单怎么维护，再看同一批数据是否重复通知**\n\n想象网关用一个线程观察多个连接。`poll` 每次拿一组描述符问内核「现在谁能读写」，少量描述符时逻辑很直观。连接很多但每次只活跃几个时，可以让 `epoll` 持久维护关注集合，再从就绪集合取事件。`select` 则通过位集合传入关注对象，需要考虑该接口支持的描述符编号范围。 [Linux epoll(7)](https://man7.org/linux/man-pages/man7/epoll.7.html)\n\n**在交互图中先到达 8 字节，再读 3 字节。** 读完剩 5 字节，缓冲区仍非空。LT 看的是当前是否可读，下一次等待仍可报告它。ET 的事件关注状态变化，如果之后一直没有新的事件，剩下的 5 字节可能留在那里，所以处理者通常用非阻塞读取推进到 `EAGAIN`，或有意留下工作并自行安排继续处理。\n\n**为什么读完后还要处理 `EAGAIN`？** 从通知出来到执行读取之间，另一个消费者可能已经拿走数据。若是阻塞描述符，继续读还有可能让本来负责所有连接的线程卡在这一个连接上。切换图中的 LT 和 ET，再问自己「我读 3 字节后直接去等下一次通知，谁负责余下的 5 字节？」\n\n```text\n事件：到达 8 字节 → 读 3 → 还剩 5\nLT：仍可报告就绪     ET：等新变化或继续读取\n```",
      "followLabel": "追问 · ET 收到通知只读一次，可能怎样？",
      "follow": "如果缓冲区还有数据且没有新的就绪变化，程序可能等不到想要的下一次通知。需要读到暂时无数据，或由应用显式安排继续处理。"
    },
    {
      "id": "38",
      "title": "为什么交叉编译成功的程序，在板上仍可能运行不了？",
      "topic": "嵌入式 Linux",
      "priority": false,
      "intro": "交叉编译是在一台电脑上生成供另一种目标环境运行的程序。编译器产出的 ELF 包含机器指令和装载信息。开发板运行它时必须同时满足 CPU 架构、ABI 和需要的运行库等条件。",
      "answer": "**因为编译和链接使用的是工具链里的目标环境，运行时却由板上的内核和用户态环境加载。** 架构或 ABI 不匹配会妨碍加载，动态加载器路径缺失、共享库缺失或符号版本不符也能让程序在进入 `main` 前退出。先查 ELF 的架构、解释器与依赖，再和板上系统逐项比对。 [Linux execve(2)](https://man7.org/linux/man-pages/man2/execve.2.html)",
      "lesson": "**链接成功和板上能加载，是两次不同的检查**\n\n例如你用 AArch64 工具链编出了 `sensor_app`，文件确实已经拷到板上，却在启动时收到「找不到文件」。一种原因是程序是动态链接 ELF，内核必须先打开它指定的解释器。少的是这个解释器路径，应用文件本身仍然存在。 [Linux execve(2)](https://man7.org/linux/man-pages/man2/execve.2.html)\n\n**按图从最先使用的对象查起。** 先看 ELF 机器架构和 ABI，确认目标内核能装载它。再看程序头中的解释器路径，和板上根文件系统对照。若解释器已启动，但报共享库或符号版本缺失，则进入依赖检查。比如程序引用的 C 库符号版本比板上的库新，代码编译时能找到符号，运行时仍可能加载失败。\n\n**为什么要让 sysroot 与板端配套？** 编译时使用的头文件和链接时看到的库会影响生成产物依赖什么。只换一个名字带 `aarch64` 的交叉编译器不一定能对齐用户态环境。复盘时先问：是内核还没装载解释器，还是解释器已经给出了库加载错误？两种情况都可能没进 `main`。\n\n```text\n可执行文件 → 架构/ABI → ELF 解释器 → 动态库 → main\n```",
      "followLabel": "追问 · 怎么确认问题发生在进入 `main` 之前？",
      "follow": "检查 ELF 的解释器和依赖，结合启动报错确定是装载失败还是程序逻辑失败。若生成静态对照版本，要考虑它和正式版的依赖差异。"
    },
    {
      "id": "39",
      "title": "Linux 上进程内存一直涨，怎么判断是不是泄漏？",
      "topic": "嵌入式 Linux",
      "priority": false,
      "intro": "泄漏是对象按业务流程已经用完，却一直没有释放。RSS 表示进程当前驻留在物理内存里的页所占的量，里面也可能有分配器保留以便复用的页。两个指标观察的对象不同。",
      "answer": "**判断泄漏要看预期已结束的分配是否仍未释放，单凭 RSS 增长无法确认。** 重复施加同样负载，每轮结束时记录活对象或未释放分配，再配合 RSS、PSS 和匿名私有映射判断增长来源。若对象数量回到基线而 RSS 稳定在较高处，分配器保留可复用内存是一个解释。 [Linux smaps(5)](https://man7.org/linux/man-pages/man5/proc_pid_smaps.5.html)",
      "lesson": "**把可回收的内存和失去所有权的对象分开**\n\n例如某个上传服务每处理一批数据，RSS 就从 20 MiB 涨到 40 MiB。先让这批任务彻底结束，再记录还有多少待发送对象和活缓冲区。RSS 统计当前驻留的映射页，无法直接告诉你多少页里仍放着有效的业务对象。PSS 会把共享页按共享情况分摊，可帮助区分多个进程共用的映射。 [Linux smaps(5)](https://man7.org/linux/man-pages/man5/proc_pid_smaps.5.html)\n\n**跑两种对比。** 情况 A 中，队列和对象数量回到基线，反复施加同样负载只到 40 MiB 左右就稳定。可以继续查分配器是否留下已经释放的块供复用。情况 B 中，每轮相同负载结束仍多 10 个请求对象，匿名私有页也一路增加。应顺着这些对象的分配记录和生命周期查谁该释放。还要核实它们是否在一个有意保留的缓存或未消费队列里。\n\n**验证一个修复的方法。** 在复制、入队、出队、释放的位置设业务对象计数，用相同流量和错误注入重新跑几轮。比如超时分支曾漏掉释放，修复后每轮活对象数都应回到同一基线。RSS 是否立刻回落是另一个观测项。\n\n```text\n重复负载 → 看 RSS/PSS → 区分映射 → 对比分配与释放记录\n```",
      "followLabel": "追问 · 为什么执行了 `free`，RSS 可能没有马上降？",
      "follow": "分配器可以把已释放块保留在进程内，供后续分配复用。要结合分配记录与映射看内存是否真的无法复用。"
    },
    {
      "id": "40",
      "title": "板上用户态程序偶发卡死，怎么区分忙循环和阻塞？",
      "topic": "嵌入式 Linux",
      "priority": false,
      "intro": "忙循环是线程一直在执行指令，却没有推进业务，比如不停检查同一个标志。阻塞是线程在等一个条件，例如等串口接收数据或等锁，等待期间通常会让出 CPU。",
      "answer": "**看卡住的线程是否还在消耗 CPU，再用回溯确认它在重复执行还是等待。** 忙循环通常占用 CPU，多次采样会在相同逻辑附近。阻塞线程的 CPU 用量较低，栈可能停在设备读取、锁或条件等待上。查齐各线程的回溯，才能继续确定是谁持锁或该由谁提供数据。",
      "lesson": "**先判断线程是否还在运行**\n\n假设网关界面卡住，串口还在收帧。整机 CPU 百分比可能不高，因为一条线程占满了一个核就足以拖住业务。先按线程观察 CPU 和状态，再在卡住时抓取所有线程的回溯，避免只看一个恰好在等待的工作线程。\n\n**沿两条线查。** 若接收线程持续吃一个核，几次采样都落在同一段解析逻辑，查它每轮是否推进了缓冲区下标。例如错误长度分支一直回到同一帧头，循环条件始终成立。若接收线程几乎没 CPU，回溯停在锁等待，则找持锁者。例如持锁者正阻塞地等待外设响应，就要查谁该产生响应以及该调用何时能返回。\n\n**同样看到锁等待，怎么确认死锁？** 把每个线程等待的锁或消息画成箭头。只有发现循环依赖，或能证明承担解除条件的路径无法继续，才有证据把它和普通的长等待区分开。\n\n```text\n高 CPU → 查热点和循环\n低 CPU → 查等待点 → 找持锁者或资源提供者\n```",
      "followLabel": "追问 · 线程停在锁等待上就能确定死锁吗？",
      "follow": "还要查谁持锁、持锁线程在等什么，验证是否出现等待环或长期阻塞。"
    },
    {
      "id": "41",
      "title": "Linux 上的 `can0` 和 MCU 上操作 CAN 外设有什么区别？",
      "topic": "嵌入式 Linux",
      "priority": false,
      "intro": "`can0` 是 Linux 给 CAN 控制器注册的网络接口名，应用通过 SocketCAN 收发 CAN 帧。MCU 侧常从控制器寄存器或 SDK 驱动入手，直接处理位时序、收发队列和中断。",
      "answer": "**主要区别是应用操作的层级。Linux 应用经 SocketCAN 在 `can0` 接口收发 CAN 帧，位时序、FIFO 和中断由内核驱动和控制器处理。MCU 应用一般经 HAL 或底层驱动直接配置这些硬件资源。** 两端仍然使用 CAN 总线，联网前都要匹配位速率、物理接线与终端。 [Linux SocketCAN 文档](https://docs.kernel.org/networking/can.html)",
      "lesson": "**同一帧跨主机和 MCU 的路线**\n\n例如 Linux 网关发一条标准 CAN ID `0x123` 的命令，希望 MCU 节点响应。Linux 应用把一帧交给 SocketCAN，网络接口 `can0` 对应内核驱动管理的 CAN 控制器。控制器和收发器负责在两根物理线上参与仲裁与传输。MCU 侧可用中断从接收 FIFO 搬出帧，再用 ID 选择处理函数。 [Linux SocketCAN 文档](https://docs.kernel.org/networking/can.html)\n\n**为什么 Linux 发出成功，MCU 应用还可能没收到？** 本机接受待发帧、帧在总线上完成传输、对方应用处理并回复是三个不同的观测点。如果总线上看不到帧，检查接口状态、控制器和收发器。若抓到 `0x123` 但 MCU 应用没有日志，继续检查 MCU 滤波条件、接收 FIFO、中断和处理任务。业务是否完成要用目标设备的应用回执验证。\n\n**先用虚拟接口验证哪一段？** 可以先验证应用能按 ID 编解码、过滤和匹配回执，再上板观察位时序、终端和错误状态。虚拟路径跑通以后，定位线缆故障仍需要接入物理总线。\n\n```text\nLinux 应用 → can0 → 控制器/收发器 → CAN 总线 → MCU FIFO\n```",
      "followLabel": "追问 · 使用虚拟 CAN 接口可以测什么？",
      "follow": "能测应用收发、过滤和报文处理。真实的终端、电气波形、位时序和总线错误需要硬件链路验证。"
    },
    {
      "id": "42",
      "title": "RAM 和 Flash 的区别是什么？代码和变量放在哪里？",
      "topic": "RAM、Flash 与内存管理",
      "priority": true,
      "intro": "RAM 是 CPU 运行时放变量和工作数据的内存，常见 MCU 用 SRAM 实现。Flash 是掉电还能保存内容的存储器。代码本身、变量运行时的位置和变量初值可以放在不同地方。",
      "answer": "**常见 MCU 的 SRAM 掉电丢失，适合频繁改写运行数据。片内 NOR Flash 掉电保留，编程和擦除有指定粒度及寿命，适合放固件与持久配置。** 典型布局中代码、只读常量和 `.data` 初值在 Flash。栈、堆和可写全局变量在 RAM，启动时会把 `.data` 的初值复制进去，随后对 RAM 中的对象读写。具体位置看链接脚本。 [ST Flash EEPROM 模拟说明](https://www.st.com/resource/en/application_note/dm00311483.pdf)",
      "lesson": "**从掉电恢复来分工**\n\n以带片内 SRAM 和 NOR Flash 的温控板为例。上电从 Flash 读到目标温度 20 °C，装进 RAM 中的工作变量。你临时把目标温度改成 25 °C，任务随即按 25 °C 控温。这时立即断电，下一次启动还会恢复到 20 °C。\n\n要让重启后也保持 25 °C，需要一次单独的保存操作，把新配置写入 Flash。之所以分两步，是因为 SRAM 适合运行时频繁读写但通常掉电丢失。Flash 保持数据，却有编程与擦除粒度、耗时和耐久度限制。频繁变化的计数器也可以先存在 RAM，按业务要求间隔保存。\n\n同样的分工解释了固件的存放。许多 MCU 可从片内 Flash 取指，代码和只读数据常放这里；可写全局变量、栈和堆通常放 RAM。非零初值可同时占用 Flash 镜像里的初始化字节和 RAM 中的运行位置，启动时把初值复制过去。\n\n下面的图先改成 25 °C、直接断电一次，再改成 25 °C、保存后断电一次。比较两次上电看到的温度，就能把易失性和持久化讲清楚。\n\n```text\n启动：Flash 配置 → RAM 工作副本\n保存：RAM 工作副本 → Flash 新记录\n```",
      "followLabel": "追问 · 为什么不能把 Flash 当数组频繁改一个字节？",
      "follow": "实际写入受对齐、编程和擦除粒度限制。频繁改动可先缓存在 RAM，再按策略提交或用日志式记录减少擦除。"
    },
    {
      "id": "43",
      "title": "Flash 为什么常说只能从 1 写成 0？",
      "topic": "RAM、Flash 与内存管理",
      "priority": false,
      "intro": "Flash 有两类操作。擦除让一整页或扇区回到初始状态，编程按芯片要求把要写的数据存进去。这里讨论典型 NOR Flash，擦除后读到的位值是 1。",
      "answer": "**典型 NOR Flash 把擦除态读作 `1`，把编程态读作 `0`。编程电路把选中的位推进到编程态，恢复擦除态要走另一套擦除过程。** 因此写入时通常只能把 `1` 改为 `0`。要把 `0` 改回 `1`，通常得擦除整页或扇区，再重写应保留的数据。 [Microchip Flash 存储单元](https://ww1.microchip.com/downloads/en/Appnotes/doc3708.pdf) · [Microchip 页擦除示例](https://onlinedocs.microchip.com/oxy/GUID-8EEC42D5-8494-4492-9C61-54942C8844FE-en-US-1/GUID-0BF8BF35-5E61-4D22-88A4-DDACE076F40E.html)",
      "lesson": "**把 Flash 的编程和擦除分开看**\n\nFlash 单元用可保持的电荷状态存位，读取电路把不同状态判为不同的逻辑值。典型片内 NOR Flash 的擦除状态读作 `1`，编程时把选定的单元转到读作 `0` 的状态。想把一个已编程的单元恢复到擦除状态，需要执行擦除操作，而且硬件通常按页或扇区擦除。这样就能解释为什么改一个位可能牵涉整页。 [Microchip Flash 存储单元](https://ww1.microchip.com/downloads/en/Appnotes/doc3708.pdf)\n\n用四个比特当例子，擦除后读出 `1111`。第一次编程成 `1010`，只需把其中两个 1 变成 0。现在想改成 `1110`，从左数第二位需要从 0 回到 1，追加一次普通编程不能做这次恢复。\n\n擦除会作用于一个比单个配置字段更大的单元。若配置 A 和配置 B 在同一页，为更新 A 擦除整页时，B 也会一起丢掉。因此常先把需要保留的字段读出来，或者直接把新记录写到其他空白位置，再安全地回收旧页。\n\n画出来的位变化只解释典型 NOR 的方向。设备规定的最小写入对齐、允许对同一编程单元写几次、是否有 ECC 限制，需要查看具体芯片资料。即使新位模式只有 1 到 0，也不能推出所有器件都允许重复写同一编程单元。\n\n复盘先手算 `1111→1010→1110`，指出哪一步必须用擦除恢复 1；再回答掉电恰在擦除后该从哪里恢复旧配置。\n\n```text\n擦除态 1111 → 编程 1010\n1010 想到 1110 → 存在 0→1 → 先擦除所属单元\n```",
      "followLabel": "追问 · 擦写 Flash 时为什么有时要让代码在 RAM 执行？",
      "follow": "同一存储 bank 忙时，取指或读取常量可能受阻。还要核对中断向量、ISR 和它用到的代码与数据是否位于受影响区域。"
    },
    {
      "id": "44",
      "title": "SRAM 和 DRAM 有什么不同？",
      "topic": "RAM、Flash 与内存管理",
      "priority": false,
      "intro": "SRAM 和 DRAM 都是设备通电运行时使用的易失内存。两者最深的区别是一个 bit 怎么存：SRAM 的电路在供电时自己维持状态，DRAM 的电荷会漏，需要定期补回。",
      "answer": "**SRAM 用能在供电时自行维持状态的电路保存位，无需周期刷新。DRAM 用电容上的电荷保存位，电荷会泄漏，所以要刷新。** DRAM 的单元更小，适合大容量主存，例如开发板的 DDR。SRAM 常用于 MCU 的片内 RAM 等容量较小、延迟要求明确的地方。两者都是易失存储。 [IBM 对 DRAM 的说明](https://www.ibm.com/history/dram)",
      "lesson": "**刷新需求来自不同的存储单元**\n\n给 SRAM 上电时，单元内部用反馈维持 0 或 1 的状态。DRAM 的位则由电容上的电荷表示，电荷会逐渐泄漏，所以在供电期间仍需定期刷新。DRAM 的单元可以做得更小，适合用来提供较大的内存容量。 [IBM 对 DRAM 的说明](https://www.ibm.com/history/dram)\n\n为什么 ARM 开发板上有几 GB DDR，启动程序却常先在一小块片内 SRAM 运行？因为外部 DDR 上电后还需要由引导阶段配置控制器和时序，一些系统还要做训练，否则读写数据并不可靠。\n\nDDR 在这里是外部 DRAM。上电初始化是先让控制器与板上的内存可靠通信，运行时刷新是随后一直维持数据。这两个过程各解决不同问题。\n\n沿启动过程看：早期引导可在片内可用存储中运行，初始化 DDR 后验证读写，再把较大的内核和镜像放进去。更换 DDR 器件或板级参数后若连内核日志都没出现，应先判断是否卡在 DDR 初始化，不要从用户态查起。\n\n自己说一遍为什么早期代码必须小、为什么需要 DDR 初始化、为什么两者断电都不等同于 Flash。\n\n```text\n早期引导 → 片内 SRAM → DDR 初始化成功 → 加载大镜像\n```",
      "followLabel": "追问 · DDR 型号或板级走线变化后，为什么可能连内核都进不去？",
      "follow": "早期引导阶段需要建立可用的 DDR 参数和训练结果。失败时首先看最早可取得的引导日志，以及板卡对应的初始化配置。"
    },
    {
      "id": "45",
      "title": "内存泄漏、碎片、越界访问有什么区别？",
      "topic": "RAM、Flash 与内存管理",
      "priority": true,
      "intro": "判断这三类问题先看对象和内存发生了什么。对象该销毁却仍占着空间是泄漏；剩余空间的形状或分配粒度影响可用容量是碎片；读写跑到当前对象之外是越界。",
      "answer": "**泄漏是该释放的内存仍被占用，碎片是空间布局或分配粒度影响了有效容量，越界则是访问对象边界之外。** 例如漏掉失败路径的释放会增加活分配，空闲块不连续会让总空闲足够却申请失败，而写越界可能破坏旁边的对象。分配块大于需求、块内有未利用空间，属于内部碎片。",
      "lesson": "**空闲 12 字节也可能申请不到 8 字节**\n\n考虑一个很小的嵌入式堆，当前有三段空闲，每段 4 字节，中间被正在使用的块隔开。统计总空闲是 12 字节，可一次申请 8 字节仍可能失败，因为分配器没有一段连续的 8 字节给这次请求。这就是外部碎片。\n\n如果释放一个夹在中间的占用块，而分配器会合并相邻空闲块，就有机会重新得到更大的连续空间。另一种浪费是从 16 字节固定块中只用 10 字节，剩下的 6 字节虽然没装有效数据，却属于已分配的块，这是内部碎片。\n\n泄漏是某块长期失去正确释放路径，表现常是相同操作重复后仍有更多活分配。越界写是访问对象允许范围之外，甚至可能先破坏分配器的元数据，导致下一次分配时才崩溃。几种问题都可能表现在申请失败，但症状形成的原因不同。\n\n实际定位时同时记总空闲、最大可分配块和活分配数。总空闲差不多而最大块变小，优先怀疑碎片；活分配数随可重复操作持续增加，去追查未配对的分配释放。\n\n```text\n[闲4][占][闲4][占][闲4]\n总空闲 12；最大连续空闲 4\n```",
      "followLabel": "追问 · MCU 能怎么区分泄漏和外部碎片？",
      "follow": "同时记录总空闲、最大可分配块和分配／释放次数。在重复负载下对比快照，再结合失败请求大小定位。"
    },
    {
      "id": "46",
      "title": "实时任务为什么常用固定内存池？",
      "topic": "RAM、Flash 与内存管理",
      "priority": false,
      "intro": "固定内存池是事先切好的若干可借用的块。例如准备四块，每块 32 字节，申请就取一块，归还就放回空闲列表。实时任务关心这两个动作最慢会花多久。",
      "answer": "**因为固定内存池能预先确定最大占用，并用简单的取块和还块操作控制最坏耗时。** 比如四个等长块由空闲链表管理，单次取首块不必搜索整片堆，也不必做合并。实际耗时还取决于同步实现。池满时必须有可预期的策略，较小对象占大块也会浪费空间。",
      "lesson": "**用四格池推演所有权**\n\n假设串口消息最长 32 字节，系统最多允许 4 条尚未处理的消息。预先放 4 个固定块，生产者收到完整报文后从空闲表取一块，不必在一片通用堆中寻找合适区域。\n\n块从池里取出后先归生产者。消息指针成功入队时所有权交给队列，处理任务取到后再归它。入队失败时，生产者还负责归还。若发送成功后生产者也提前归还，下一条消息可能覆盖消费者还没处理完的数据。\n\n固定块让容量限制和内存用量清楚，在简单空闲表实现里也容易限制一次操作的工作量。代价是十字节消息也占一个三十二字节块。第四块用完后，第五条消息需要明确的丢弃、阻塞或返回错误策略，ISR 场景通常不能阻塞。\n\n验证时连续占满四块、模拟一次提交失败、再让消费者归还一块。检查占用数能回到预期，并确认尚未处理的旧消息没有被覆盖。\n\n```text\n空闲池 → 生产者 → 入队成功 → 消费者 → 空闲池\n                    入队失败 → 生产者归还\n```",
      "followLabel": "追问 · 不同大小的消息共用一个池，会遇到什么问题？",
      "follow": "大块规格会浪费小消息的空间，小块规格无法容纳大消息。可按少数常见大小划分池，再给每个池规定容量和耗尽策略。"
    },
    {
      "id": "47",
      "title": "`malloc` 成功后，物理内存就一定到位了吗？",
      "topic": "RAM、Flash 与内存管理",
      "priority": true,
      "intro": "`malloc(n)` 向内存分配器申请至少可使用 `n` 字节的空间，成功时返回一个指针。Linux 应用看到的是虚拟地址，背后的物理 RAM 按页管理。拿到地址和这些页何时驻留需要分别判断。",
      "answer": "**不一定。带 MMU 的 Linux 上，`malloc` 返回可用的用户虚拟地址，尚未接触的页面可以到第一次读写时再建立映射或分配物理页。** 如果分配器复用已驻留的区块，物理页也可能早已到位。常见无 MMU MCU 的堆则直接从已划定的 RAM 管理区划块。 [Linux 内存管理概览](https://docs.kernel.org/admin-guide/mm/concepts.html)",
      "lesson": "**可用的虚拟地址和已经驻留的物理页要分开看**\n\n假设 Linux 用户态进程申请一块较大的缓冲区。申请成功后就看进程驻留内存，可能发现没有相应增长。随后按页写入这块缓冲区，RSS 才开始上升。原因是地址范围和物理驻留页描述的是两种资源。\n\n带 MMU 的 Linux 可以先为进程建立虚拟范围。应用真正写入某个此前没有驻留页的地址时，可能触发一个缺页事件，内核据映射规则为它提供实际页面。写到下一页时重复这个过程。行为还受分配器是否复用现有内存、系统策略和映射类型影响。\n\n常见 MCU 没有这样的虚拟内存机制，嵌入式堆分配通常是从已划好的 RAM 区域里划出一块。把 Linux 上看到的虚拟大小、RSS、堆统计数当作同一指标，会把按需分配误认为泄漏或统计错误。\n\n可用小规模实验对照三次内存观测：申请前、申请完成但没触碰、逐页写入后。使用趋势判断，别只靠某一次 RSS 值。\n\n```text\n申请 → 虚拟区间建立 → 首次接触页面 → 可能分配物理页\n```",
      "followLabel": "追问 · 虚拟地址空间变大但 RSS 没涨，怎么解释？",
      "follow": "新映射可以只建立地址范围，页面还没被访问。结合映射属性和页面统计再判断。"
    },
    {
      "id": "48",
      "title": "MMU、TLB 和缺页异常怎么串起来？",
      "topic": "RAM、Flash 与内存管理",
      "priority": false,
      "intro": "虚拟地址是程序发出的地址，物理地址用于访问实际内存。MMU 做地址转换和权限检查，TLB 缓存近期映射。缺页异常把当前访问不能直接完成的情况交给内核处理。",
      "answer": "**MMU 将虚拟地址翻译成物理地址并检查权限，TLB 缓存翻译结果。TLB 未命中可以查页表，翻译或权限无法满足访问时会触发异常，由内核处理。** 若是按需分配或写时复制等可处理情况，内核建立或更新映射后重试。访问非法或权限不允许且无法修复时，内核会把错误交给进程。 [Linux 内存管理概览](https://docs.kernel.org/admin-guide/mm/concepts.html)",
      "lesson": "**沿着一次访存走一遍**\n\nCPU 执行一次读访问，指令里的地址是虚拟地址。用图里的数字，若页面大小是 4 KiB，虚拟地址 `0x4120` 可以拆成页号 `0x4` 和页内偏移 `0x120`。若虚拟页 `0x4` 映射到物理页框 `0xB`，权限也允许，物理地址就是 `0xB000 + 0x120 = 0xB120`。\n\n下面的图可以分别跑三个分支。TLB 命中时直接取得缓存的映射。TLB 没命中但页表有有效项时，可以遍历页表找到映射并继续。页不在或权限不符时，则进入异常处理，由系统判断是按需分配、写时复制、加载数据还是拒绝访问。 [Linux 内存管理概览](https://docs.kernel.org/admin-guide/mm/concepts.html)\n\n以第一次写进新映射的页为例，原来没有一页实际内存供写，内核有机会建立映射后重试。因此处理成功的缺页属于内存机制的一部分。非法地址或没有权限且无法合法处理的访问，才会对进程表现为错误。\n\n复盘时分别回答：「TLB miss 但页表命中会怎样？」「页表记录有效但权限不允许会怎样？」两次都说成物理页不存在，就还没区分缓存、映射和访问权限。\n\n```text\n虚拟地址 → TLB 命中 → 物理地址\n          TLB 未中 → 查页表 → 有映射或触发异常\n```",
      "followLabel": "追问 · TLB 未命中等于缺页吗？",
      "follow": "页表里已经有有效映射时，可以补充 TLB 后继续访问。"
    },
    {
      "id": "49",
      "title": "两个 CAN 节点同时发送时，怎样完成仲裁？",
      "topic": "CAN 总线",
      "priority": true,
      "intro": "CAN 总线上的多个节点共享同一条传输通道。仲裁是在多个节点同时想发帧时，选出哪一帧先发。节点发出的隐性 1 可以被另一节点的显性 0 覆盖。",
      "answer": "**CAN 按位仲裁。在仲裁字段里，节点发出隐性 1 却读回显性 0，就退出这次竞争，另一节点继续发完当前帧。** 两边一边发送一边读回总线，显性 0 能覆盖隐性 1，所以第一个不同位就能分出胜负。对于相同标识符格式的普通数据帧，数值较小的 ID 优先。 [Bosch CAN 规范](https://www.circuitstate.com/wp-content/uploads/2023/01/CAN-Bus-Specifications-2.0-Bosch.pdf)",
      "lesson": "**两个节点同时发，为什么不会把帧撞坏？**\n\n假设温度节点 A 发送标准数据帧 `0x123`，状态节点 B 恰好同时发送 `0x127`。两者按标识符从高位往低位发，前面的位相同，总线上的值也相同，看不出竞争。直到 bit 2（最低位编号 0），A 发 0，B 发 1。此时 A 把总线驱到显性，B 发出的隐性位不能盖过它，所以两者读回的都是 0。\n\nA 读到的就是自己发出的位，继续发送。B 在仲裁字段发现「发 1、读到 0」，于是停止驱动总线并转为接收。之前双方发出的共同前缀加上 A 的后续位，仍是一条完整的 A 帧。这就解释了为什么仲裁失败的节点能让出总线，而获胜帧不用从头重发。B 可以在总线再次空闲时重新争取发送。\n\n**用图推一遍。** 先确定哪一位最早不同，再判断这一位谁发显性。把发送场景切到 `A 0x160 · B 0x140`，再预判赢家，逐位走到第一个分歧。这个「数值小的先发」结论以标识符格式相同的普通数据帧为例。 [Bosch CAN 规范](https://www.circuitstate.com/wp-content/uploads/2023/01/CAN-Bus-Specifications-2.0-Bosch.pdf)\n\n```text\nA 发：...0 → 继续\nB 发：...1 → 退出\n总线：...0\n```",
      "followLabel": "追问 · CAN ID 是设备地址吗？",
      "follow": "ID 通常表示消息含义和仲裁优先级。上层协议可以再约定怎样从 ID 编码来源或目的。"
    },
    {
      "id": "50",
      "title": "CAN 为什么通常在总线两端接 120 Ω？",
      "topic": "CAN 总线",
      "priority": true,
      "intro": "高速 CAN 通过 CAN_H、CAN_L 这对差分线传信号。终端电阻跨接在两根线上，作用是让信号到达线缆末端时少发生反射。题目说的两端是主干的物理两端。",
      "answer": "**高速 CAN 的差分线缆通常按约 120 Ω 的特性阻抗设计，所以在干线两个物理端点各跨接一个 120 Ω 电阻，吸收传到端点的信号，减小反射和振铃。** 两个终端都跨接在 CAN_H 与 CAN_L 之间，断电且无显著并联负载时，万用表读到的是并联后的约 60 Ω。 [TI CAN 物理层要求](https://www.ti.com/lit/an/slla270/slla270.pdf)",
      "lesson": "**为什么短线能跑，换成长线就偶发出错？**\n\n假设同一套固件用短线通信正常，接上更长的干线后才偶发错误。CAN 的每次电平翻转都沿线缆传播。波到达末端时，如果末端的负载与线缆的特性阻抗差异很大，一部分波会沿原路返回。返回的波与原来的边沿叠加，可能产生振铃，甚至干扰控制器在采样点判断显性和隐性。\n\n**为什么接在线的两端？** 干线的两个物理端点都是传播的终点，各用一个与常见高速 CAN 线缆匹配的 120 Ω 电阻，能减小反射。接在中途节点，终点仍可能反射。断电时万用表从 CAN_H 与 CAN_L 看过去，两个 120 Ω 都跨在同一对线上，相当于并联，理想情况下读到 60 Ω。\n\n**怎么验证。** 先用断电后的电阻值确认终端数量，再核对两个终端的物理位置，最后在远端或异常节点处观察差分边沿。电阻测到约 60 Ω，只说明等效负载符合预期，仍要看拓扑和波形。 [TI CAN 物理层要求](https://www.ti.com/lit/an/slla270/slla270.pdf)\n\n```text\n120Ω ├────── CAN_H/CAN_L 干线 ──────┤ 120Ω\n        两端并联的测量结果约为 60Ω\n```",
      "followLabel": "追问 · 测到 120 Ω 或很小的电阻，各往哪里查？",
      "follow": "分别考虑只剩一个终端、某段断开，或多接终端、线路短路，再结合实际拓扑和示波器波形判断。"
    },
    {
      "id": "51",
      "title": "CAN 有 ACK 还需要应用层回应吗？",
      "topic": "CAN 总线",
      "priority": false,
      "intro": "CAN ACK 是接收节点在同一帧的应答位上给出的链路层信号。应用层回应则是上层协议另发的消息，比如目标节点报告开关已经执行。两个反馈在不同阶段出现。",
      "answer": "**如果发送端要确认指定设备已处理命令，就需要应用层回应。** CAN ACK 只说明有至少一个正常参与应答的节点正确接收了帧。多个接收器都能在同一个 ACK 槽驱动显性位，发送端看不出由谁应答，也无法据此知道命令执行结果。 [Bosch CAN 规范](https://www.circuitstate.com/wp-content/uploads/2023/01/CAN-Bus-Specifications-2.0-Bosch.pdf)",
      "lesson": "**抓到 ACK，为什么设备动作还没发生？**\n\n假设控制器 A 给执行器 B 发「打开」命令。诊断节点 C 也接在同一总线上。即使 B 已掉电，C 只要在正常模式下正确收到帧，仍可在 ACK 槽把总线拉为显性，A 因此认为本次链路发送已得到应答。\n\n跟着图看两个时间点。ACK 就在原帧里，任何正确接收且参与应答的节点都可能贡献这个显性位，发送端从这个位无法辨认是哪一个节点响应。B 的动作结果要等它的应用收到命令、判断能否执行，再由 B 发一条业务结果帧。可用请求序号把结果和本次命令对应起来，避免把上次的结果当作这次的。\n\n**怎么验证。** 在安全台架上保留 C，让 B 停止处理该应用命令，对比发送端的链路状态和业务超时。若前者成功而后者超时，说明两个确认回答的是不同阶段的问题。 [Bosch CAN 规范](https://www.circuitstate.com/wp-content/uploads/2023/01/CAN-Bus-Specifications-2.0-Bosch.pdf)\n\n```text\n设备 A ─命令帧→ 总线 ─→ B/C 可参与链路 ACK\n目标 B ─执行结果帧→ A 才能确认业务处理\n```",
      "followLabel": "追问 · 台架上只有一个节点，为什么发帧可能看到 ACK 错误？",
      "follow": "正常模式下没有其他节点应答。可接入另一个正常节点，或按控制器手册使用适合台架验证的回环模式。"
    },
    {
      "id": "52",
      "title": "CAN 错误计数和 Bus-Off 是什么？",
      "topic": "CAN 总线",
      "priority": false,
      "intro": "CAN 控制器会记录发送和接收中出现的错误。Bus-Off 是协议定义的隔离状态，进入后该节点停止正常参加总线通信。题目关心故障计数怎样把有问题的节点隔离开。",
      "answer": "**发送错误计数 TEC 和接收错误计数 REC 是 CAN 控制器用来限制故障影响的两项指标。Bus-Off 是节点发送故障累积到阈值后退出总线通信的状态。** 控制器按协议在出错和通信成功时调整计数。进入 Bus-Off 的条件是 TEC 达到 256，这样持续出错的节点就不会继续干扰其他节点通信。 [Bosch CAN 规范](https://www.circuitstate.com/wp-content/uploads/2023/01/CAN-Bus-Specifications-2.0-Bosch.pdf)",
      "lesson": "**控制器为什么要把自己从总线上隔离？**\n\n想象某个节点的发送端有持续故障，每次尝试都破坏当前帧。如果每个出错节点都可以无限制地继续以同样方式干扰总线，其他健康节点也很难通信。CAN 控制器因此在本地分别统计发送与接收错误，通信成功时再按规则降低相关计数。一次错误和持续故障在计数上有不同的趋势。\n\n错误少时处于错误主动状态。若 TEC 或 REC 达到 128，节点会进入错误被动状态，仍能通信，但错误标志不再主动用显性位破坏当前帧。若 TEC 继续达到 256，控制器进入 Bus-Off 并退出总线通信。仅有 REC 升高不会触发 Bus-Off。计数按错误类型调整，应用日志里的报错条数不能直接代替控制器的计数。\n\n**怎么定位。** 分开记录控制器状态、发送和接收错误计数以及错误出现的时刻，同一时刻对照总线波形和其他节点。若某节点每次尝试发送后都报错，优先核对该节点的位时序、收发器与连线。恢复前观察错误是否仍在持续。 [Bosch CAN 规范](https://www.circuitstate.com/wp-content/uploads/2023/01/CAN-Bus-Specifications-2.0-Bosch.pdf) · [Linux SocketCAN 文档](https://docs.kernel.org/networking/can.html)\n\n```text\n重复发送错误 → 错误状态变化 → Bus-Off → 诊断后恢复\n```",
      "followLabel": "追问 · 应用能否看到 Bus-Off 就反复重启接口？",
      "follow": "恢复需要遵守控制器的规则。持续故障应记录、限频恢复并告警，避免不断恢复又退出。"
    },
    {
      "id": "53",
      "title": "经典 CAN 和 CAN FD 有什么区别？",
      "topic": "CAN 总线",
      "priority": false,
      "intro": "经典 CAN 和 CAN FD 是 CAN 的两种帧格式。这里比较一帧能装多少数据、传输速率能否在帧中切换。BRS 是 FD 帧中用于指示是否切换数据段位速率的位。",
      "answer": "**经典 CAN 每帧最多 8 字节，全帧使用同一个位速率。CAN FD 每帧最多 64 字节，并可通过 BRS 在数据阶段提高位速率。** FD 的仲裁阶段仍使用各节点共同配置的名义位速率。超过 8 字节时，DLC 对应的是一组规定的长度，例如 12 或 16 字节，填充方式由上层协议定义。 [Bosch CAN 协议说明](https://www.bosch-semiconductors.com/products/ip-modules/can-protocols/)",
      "lesson": "**为什么能给载荷提速，仲裁却还用原速率？**\n\n假设应用每次要发 24 字节的状态。经典 CAN 的一帧只能装 8 字节，应用通常要拆为多帧，每帧都要经历一次仲裁及各自的帧开销。CAN FD 可以把这种载荷装进一帧，减少重复开销。更大的载荷和更高的数据位速率是两项可以分别理解的能力。\n\n仲裁时，多个节点可能同时驱动总线，并且要在同一位时间内读回总线电平，判断是否让出。这一阶段继续使用共同的名义位速率。仲裁后只有获胜发送者继续发载荷，开启位速率切换（BRS）时，帧的数据阶段可使用更快的配置。关闭 BRS 仍可发 CAN FD 的长载荷。\n\n**看抓包时怎么认。** 先看有没有 CAN FD 格式，再看 BRS 标志，最后看解码后的载荷字节数。用 24 字节的例子画出一条 FD 帧，再比较把同样应用数据拆成三条 8 字节的经典帧时，仲裁要发生几次。 [Bosch CAN 协议说明](https://www.bosch-semiconductors.com/products/ip-modules/can-protocols/)\n\n```text\n名义速率：[仲裁] → 可选较高速率：[数据] → 帧结束\n```",
      "followLabel": "追问 · 只有一端支持 FD，能直接向经典 CAN 网络发送 FD 帧吗？",
      "follow": "要先确认总线上所有相关控制器对 FD 帧的兼容能力，传统控制器可能把 FD 帧判为错误。"
    },
    {
      "id": "54",
      "title": "RS-485 和 Modbus RTU 是什么关系？",
      "topic": "Modbus 与 RS-485",
      "priority": true,
      "intro": "RS-485 定义信号怎样在两根线上以差分电平传送。Modbus RTU 定义传过去的字节分别是哪个设备、要做什么、有哪些数据以及怎么校验。可以把前者看作传输电气接口，后者看作报文规则。",
      "answer": "**Modbus RTU 是串行报文协议，常借助 RS-485 电气接口传输。** RTU 规定字节怎样组成地址、功能码、数据和 CRC。RS-485 规定这些字节流如何以差分信号在 A/B 线上传送。用两线半双工时，还要配对 UART 的波特率、校验位和停止位，并正确切换收发方向。 [Modbus 串行规范](https://www.modbus.org/file/secure/modbusoverserial.pdf)",
      "lesson": "**为什么 A/B 上有波形，从站还是没回应？**\n\n假设主站要读取 1 号设备的第一个保持寄存器。应用先决定「发给谁、读哪类数据、读几个」。Modbus RTU 把这些内容排成地址、功能码、报文数据与 CRC。UART 再把每个字节按约定的波特率和起始位、校验位、停止位发出。RS-485 收发器最后把 UART 逻辑电平送到 A/B 差分线上。\n\n因此，看到 A/B 有跳变，只验证了收发器至少在驱动总线。要知道从站为什么没收对，还要沿图往回检查。比如主站用 8E1，而从站按不同的校验方式解码，串口字节可能就错了。两边串口参数一致但站号发错时，字节都能解出来，目标从站仍不会回应。\n\n**什么时候切换方向。** 半双工发送时，可以同时看主站 UART 的 TX 和收发器 DE。如果 DE 在末字节的停止位结束前撤掉，最后一段会从总线上消失，从站就可能得到残帧。DMA 通知最后一个字节已搬给 UART 后，还要等 UART 完成线上发送。 [Modbus 串行规范](https://www.modbus.org/file/secure/modbusoverserial.pdf)\n\n```text\n应用参数 → Modbus RTU 字节 → UART → RS-485 收发器 → A/B\n```",
      "followLabel": "追问 · 发请求后切换 RS-485 方向，什么时候撤销 DE？",
      "follow": "等 UART 移位寄存器把最后一个停止位发完，再按硬件要求释放发送方向并接收响应。DMA 搬运完成时，最后字节可能还在 UART 内。"
    },
    {
      "id": "55",
      "title": "Modbus RTU 如何划分帧、校验数据？",
      "topic": "Modbus 与 RS-485",
      "priority": true,
      "intro": "在 Modbus RTU 中，一帧由地址、功能码、数据和校验等字节组成。分帧是找出一条消息的起止；CRC 是接收方根据报文字节重新计算，再和帧尾比较的错误检测值。",
      "answer": "**RTU 用串口线的静默时间划帧，用 CRC-16 校验内容。** 在不高于 19200 baud 时，帧间静默至少要达到 3.5 个字符时间，帧内两字符间的静默超过 1.5 个字符时间会使当前帧不完整。更高波特率推荐用固定的 1.75 ms 和 750 µs 分别作为这两个阈值。收齐后对地址、功能码和数据计算 CRC-16，跟帧尾携带的 CRC 对比，帧尾先传低字节。 [Modbus 串行规范](https://www.modbus.org/file/secure/modbusoverserial.pdf)",
      "lesson": "**收到一串字节，接收器怎么知道哪里结束？**\n\nRTU 没有通用的帧尾字节。想象你在波形上看到了 `01 03 00 00 00 01 84 0A`，接收器先记录字节与时间间隔。9600 baud、8E1 的一个字符含 1 个起始位、8 个数据位、1 个校验位、1 个停止位，因此耗时 `11 / 9600` 秒，约 1.146 ms。乘 1.5 得到约 1.72 ms，乘 3.5 得到约 4.01 ms。\n\n如果相邻字节之间只空了 1 ms，接收器可继续收这一帧。如果中途空了 2 ms，已超过约 1.72 ms，却还不到可开始下一帧的静默阈值，应把这条残帧判为不完整，等下一段合规的帧间静默重新同步。如果最后一个字节后静默超过约 4.01 ms，才把已经收齐的内容交给后续校验。对前六个字节计算得到的 CRC 数值是 `0x0A84`，线上先低后高，帧尾是 `84 0A`。\n\n**在图上试。** 选 9600 baud，把间隙依次放在 1 ms、2 ms、4.1 ms，看「继续接收」「当前帧中断」「已有帧边界」三种判定。若字节流由驱动分批交付，分帧应依据可靠的线上空闲或接收时间信息，应用取得两批数据之间的时间也可能包含调度延迟。 [Modbus 串行规范](https://www.modbus.org/file/secure/modbusoverserial.pdf)\n\n```text\n帧 A： addr func data CRC  ── 间隔 ≥ 3.5 字符 ──  帧 B\n```",
      "followLabel": "追问 · 收到的 CRC 错了，还要回异常响应吗？",
      "follow": "破损帧一般丢弃。异常响应适用于已正确接收并识别、但无法正常执行的请求。"
    },
    {
      "id": "56",
      "title": "线圈、输入寄存器和保持寄存器怎么区分？",
      "topic": "Modbus 与 RS-485",
      "priority": true,
      "intro": "Modbus 把设备能访问的数据放进不同逻辑区。线圈通常表示可开关的单个位，输入寄存器常用来提供只读测量值，保持寄存器常用来存能读写的设置值。三类区有自己的访问权限和地址。",
      "answer": "**用位宽和访问权限区分。线圈是可读写的 1 位，输入寄存器是只读的 16 位，保持寄存器是可读写的 16 位。** 此外还有只读的 1 位离散输入。功能码选择数据区域和动作，例如 `01` 读线圈、`03` 读保持寄存器、`04` 读输入寄存器。报文中的地址是对应区域内从 0 开始的偏移。 [Modbus 应用协议](https://www.modbus.org/file/secure/modbusprotocolspecification.pdf)",
      "lesson": "**地址都写 0，为什么能读到不同的数据？**\n\n设一台设备有三个数据点。继电器状态是一位且允许写，可放在线圈。温度测量值是只读的 16 位数，可放在输入寄存器。温度设定值是可读写的 16 位数，可放在保持寄存器。每个区域都有自己的索引 0，功能码先选区域和动作，报文里的偏移再选其中的一项。\n\n例如设备文档把第一项保持寄存器写作 40001，要读它的一项请求 PDU 是 `03 00 00 00 01`。`03` 是读保持寄存器，接着的 `00 00` 是从第一项开始，最后的 `00 01` 是读一项。若设备返回 `03 02 00 FA`，`02` 表示后边有两个数据字节，`00 FA` 是这个寄存器的原始值 250。若这项参数规定按 0.1°C 缩放，应用才解释为 25.0°C。\n\n**自己换一个量。** 若改读第一项输入寄存器，偏移仍是 0，要把功能码改成 `04`。遇到读不到或读到邻项，先核对文档用了显示编号还是零基偏移，再核对功能码。 [Modbus 应用协议第 6.3 节](https://www.modbus.org/docs/Modbus_Application_Protocol_V1_1b3.pdf#page=15)\n\n```text\n手册 40001 → 保持寄存器 → 功能码 03 → 偏移 0\n```",
      "followLabel": "追问 · 手册写 40001，报文地址应该填多少？",
      "follow": "在采用传统 4xxxx 编号且 40001 是首个保持寄存器的约定中，功能码 03 请求地址填 0。实际以设备手册的地址基准为准。"
    },
    {
      "id": "57",
      "title": "Modbus TCP 与 RTU 的报文差在哪？",
      "topic": "Modbus 与 RS-485",
      "priority": false,
      "intro": "RTU 和 Modbus TCP 执行的操作可相同，例如读一个保持寄存器。功能码和操作数据合称 PDU。为了在串口或 TCP 上传递，PDU 外面会包上不同的头部或校验字段。",
      "answer": "**线上的封装不同。RTU 是 `设备地址 + PDU + CRC-16`，Modbus TCP 是 `MBAP 头 + PDU`，帧尾没有 RTU 的 CRC。** PDU 都由功能码与数据构成。TCP 的 MBAP 头包括事务 ID、协议 ID、长度和单元 ID。事务 ID 用来关联请求和响应，长度用于从 TCP 字节流里找到消息边界。 [Modbus TCP 实施指南](https://www.modbus.org/file/secure/messagingimplementationguide.pdf)",
      "lesson": "**同一条读请求换到 TCP，哪些字节要改？**\n\n设请求 PDU 始终是 `03 00 00 00 01`，即从零偏移开始读一个保持寄存器。用 RTU 发给地址 1 时，在线上看到 `01 03 00 00 00 01 84 0A`，首字节是地址，最后两字节是串行 CRC。用 TCP 版本，假设事务 ID 为 `0x002A`，整条消息是 `00 2A 00 00 00 06 01 03 00 00 00 01`。前两字节匹配这次请求，接着的两个零字节是协议 ID，`00 06` 说明后面还有 6 字节，也就是 1 字节 Unit ID 加 5 字节 PDU。标准 Modbus TCP 消息尾没有 RTU 的 CRC。\n\n**为什么有长度还要缓存？** 接收方可能第一读只拿到 `00 2A 00`，连长度字段都还没读到。后面凑满前 6 字节，才知道整条需要 `6 + 6 = 12` 字节。缓冲区够 12 字节时取出整条，若后面又带来下一条的两个字节，就保留给下一轮。RTU 侧用串口静默判断边界，TCP 侧用 MBAP 长度判断。\n\n**手算一个回包。** 若 PDU 是 `03 02 00 FA`，有 4 字节，加上 Unit ID 后长度字段应填 `00 05`，总长是 11 字节。 [Modbus TCP 实施指南](https://www.modbus.org/docs/Modbus_Messaging_Implementation_Guide_V1_0b.pdf#page=32)\n\n```text\nTCP 字节流：[MBAP][PDU][MBAP][PDU]\n一次 read： [前半段]；下次可能接收上一帧尾和下一帧头\n```",
      "followLabel": "追问 · 一次 TCP 读取可能只得到半个 MBAP 头吗？",
      "follow": "可能。先缓存到 MBAP 的长度字段可读，计算整条消息所需字节数，再等消息完整。一批输入里若有多条消息，就持续解析，并保留最后一条的残余字节。"
    },
    {
      "id": "58",
      "title": "读到 Modbus 32 位浮点数不合理，怎么排查？",
      "topic": "Modbus 与 RS-485",
      "priority": false,
      "intro": "Modbus 寄存器每项 16 位。一个设备要提供 32 位浮点，通常占相邻两项。排查时先看线上收到的原始字节，再确认两项的高低顺序和设备规定的数据类型。",
      "answer": "**先抓原始响应核对地址、数量和数据类型，再按设备手册拼两个 16 位寄存器，最后按规定的格式解释 32 位结果。** 单个寄存器高字节先传，两个寄存器谁放高 16 位要查设备约定。设备若返回 IEEE 754 单精度浮点，应按位解释。若返回缩放整数，则按符号、单位和比例换算。 [Modbus 应用协议](https://www.modbus.org/file/secure/modbusprotocolspecification.pdf)",
      "lesson": "**怎样区分读错字序和对数值做错转换？**\n\n假设仪表屏上显示 25.0，你读到连续两个寄存器，线上数据字节是 `41 C8 00 00`。先把每个 16 位寄存器按高字节、低字节还原成 `0x41C8` 和 `0x0000`。如果设备手册规定「高 16 位字在前」，两者拼成 `0x41C80000`，按照 IEEE 754 单精度位模式解释就是 25.0。如果把高低字放反了，就变成 `0x000041C8`，浮点解释会得到一个极小的数。\n\n这一步要区分两种 C 操作。把整数 `0x41C80000` 强制转换为 `float`，得到的是那个大整数所表示的数值对应的浮点近似。这里需要让浮点按同一组 32 位来读取。确认目标的 `float` 为 IEEE 754 单精度且与 `uint32_t` 字节布局配套后，可用 `memcpy` 把位模式复制给 `float` 变量。若手册写的是定点整数，应还原符号并乘比例。\n\n**怎么验证。** 同时打印原始字节、两个寄存器和拼接后的 32 位十六进制值，再与一个可控的已知读数核对。用 `0x1234` 和 `0x5678` 这种四字节都不同的模式，最容易看出寄存器顺序是否反了。 [Modbus 应用协议第 6.3 节](https://www.modbus.org/docs/Modbus_Application_Protocol_V1_1b3.pdf#page=15)\n\n```text\n寄存器 A = 0x1234，B = 0x5678\n高字在前：A B；低字在前：B A\n```",
      "followLabel": "追问 · 用什么数据验证字序？",
      "follow": "用已知原始值且四个字节容易区分的数据，对照手册预期逐字节核算。"
    },
    {
      "id": "59",
      "title": "TCP 和 UDP 的区别，设备端怎么选？",
      "topic": "计算机网络",
      "priority": true,
      "intro": "TCP 和 UDP 都是让应用通过网络收发数据的传输层协议。TCP 向应用交付连续字节，UDP 按一份一份的数据报交付。选型前先弄清业务是否必须按顺序收到所有数据。",
      "answer": "**TCP 提供可靠、有序的字节流，UDP 提供保留消息边界的数据报，交付和顺序由应用按需保障。** 设备下发配置若依赖有序交付，通常选 TCP 并定义应用消息边界和执行回执。周期遥测若可以跳过旧样本，则可选 UDP，用序号识别丢包、乱序和重复。这两种选择对应的区别是丢失的数据是否必须重传，以及新数据是否可以先用。 [TCP RFC 9293](https://www.rfc-editor.org/rfc/rfc9293) · [UDP RFC 768](https://www.rfc-editor.org/rfc/rfc768)",
      "lesson": "**为什么同一台设备可以同时用 TCP 和 UDP？**\n\n想象控制台先发「点亮」，再发「关灯」。如果只收到第一条或两条顺序反了，灯的最终状态就可能不对。把命令放在同一条 TCP 连接上，应用读到的是有序字节。TCP 可以尝试重传缺失的数据，前面的字节仍有缺口时，后面的字节不能作为独立的新消息提前交给应用。即使传输确认了数据，应用仍要判断命令是否合法并实际驱动灯，所以控制台若要确认动作完成，还需要匹配的业务回执。\n\n再看每 100 ms 一次的温度上报。显示端收到了样本 100 和 102，却没收到 101。如果业务只要求最新读数，102 到了就能更新，无须等旧数据。用 UDP 时，一条上报保留为独立数据报，应用可以借序号识别缺号、乱序或重复。若业务必须连续记录每个样本，则光选择 UDP 并附序号还不足以补齐数据。\n\n**复盘方法。** 给某条消息设一个晚于到达就没价值的时间点，再问「上一条丢失时，下一条可以先用吗」。这个判断比单背「TCP 可靠、UDP 快」更能解释为何选择某种传输与应用策略。 [TCP RFC 9293](https://www.rfc-editor.org/rfc/rfc9293) · [UDP RFC 768](https://www.rfc-editor.org/rfc/rfc768)\n\n```text\n灯控：发送 → 可靠字节流 → 执行 → 应用回执\n遥测：序号 100 → 101 缺失 → 102 仍可使用\n```",
      "followLabel": "追问 · TCP 写入成功代表远端设备执行动作了吗？",
      "follow": "一般只说明本地协议栈接收了数据。需要确认执行结果时，应定义应用层响应。"
    },
    {
      "id": "60",
      "title": "TCP 三次握手做了什么？断开一定有四个包吗？",
      "topic": "计算机网络",
      "priority": true,
      "intro": "TCP 握手是客户端和服务端在发送业务数据前建立连接的一组报文交换。SYN 用来同步初始序列号，ACK 用来确认已收到对方的内容，FIN 表示本端在这个方向上结束发送。",
      "answer": "**三次握手让双方交换各自的初始序列号，并确认对方已经收到自己的序列号。正常断开也不一定恰好四个包。** 第一个 SYN 给出客户端序号，SYN+ACK 给出服务端序号并确认客户端，最后一个 ACK 确认服务端。关闭时两个发送方向分别用 FIN 结束，接收方各自用 ACK 确认。己方 FIN 可以和对对方 FIN 的 ACK 合发。 [TCP RFC 9293](https://www.rfc-editor.org/rfc/rfc9293)",
      "lesson": "**第三次握手多确认了什么？**\n\n假设客户端初始序号是 100，服务端是 800。第一条 SYN 告诉服务端客户端从 100 开始。第二条 SYN+ACK 的 `ack=101` 表示下一步期望客户端从 101 发数据，`seq=800` 同时提出了服务端自己的初始序号。客户端见到这条消息后，已经知道服务端收到自己的 SYN，也知道了对方的序号。服务端此时还无法知道自己的 SYN 是否到达，所以需要第三条消息带回 `ack=801`。即使 SYN 不带业务数据，它也占一个序号位置，这就是为什么这里都加 1。\n\n连接建立后两个发送方向可以独立关闭。比如客户端先发 FIN，意思是「我这一方向已经发完」，还能继续接收服务端最后的结果。服务端可以先用 ACK 确认该 FIN，业务稍后结束时再发送自己的 FIN。若服务端已经准备好关闭，确认和自己的 FIN 可以放在同一条消息里，因此抓包的数量会因时序不同而变化。\n\n**对着图检查。** 抓包工具有时默认显示相对序号。看 `SYN`、`ACK`、`FIN` 标志和确认的对应关系即可。假设最后一个 ACK 未到达，想一想服务端还缺少什么证据，为什么客户端和服务端可能暂时处在不同的连接状态。 [TCP RFC 9293](https://www.rfc-editor.org/rfc/rfc9293)\n\n```text\nA ── SYN x ──→ B\nA ←─ SYN y / ACK x+1 ─ B\nA ── ACK y+1 ─→ B\n```",
      "followLabel": "追问 · `CLOSE_WAIT` 长期不消失说明什么？",
      "follow": "本端已经收到对端的 FIN，还在等待本地应用关闭该连接。先检查读取到结束和异常路径是否都完成关闭。"
    },
    {
      "id": "61",
      "title": "TCP 为什么会出现所谓粘包、拆包？",
      "topic": "计算机网络",
      "priority": true,
      "intro": "一条业务消息就是应用定义的一个完整内容，例如一条灯控命令。所谓粘包是一次读取拿到了多条消息，拆包是一次只拿到一条消息的一部分。这里说的是应用读取的边界。",
      "answer": "**粘包和拆包是因为 TCP 只按顺序交付字节，应用的一次发送和一次读取之间没有消息边界。** 一条消息可能分几次被读到，多条消息也可能在一次读取里连续返回。应用要自行规定边界，例如用长度字段，并保留未读齐的部分。 [TCP RFC 9293](https://www.rfc-editor.org/rfc/rfc9293)",
      "lesson": "**发送两次，为什么接收也不能按两次来写？**\n\n假设发送方两次调用写入，分别送出 `[3][a][b][c]` 和 `[2][d][e]`，首字节为载荷长度。TCP 保证有序交付这些字节。接收方首次读取时可能只取得长度 3 和 `a`，因为这次调用只能拿到当前可读的数据，或者调用方给出的缓冲区本就较小。TCP 不会等凑齐你的应用消息再让一次读取返回。\n\n把接收过程手推两轮。收到 `[3][a]` 时，已知道这条消息应有 `1 + 3 = 4` 字节，现在只有 2 个，全部留在缓冲区。随后收到 `[b][c][2][d][e]`，追加后先取前 4 个交给应用，缓冲区剩下 `[2][d][e]`，再根据长度 2 解出第二条。若第二次最后只读到 `d`，第二条仍留在缓冲区，等待 `e`。\n\n**怎么验证。** 在图里用同一组数据试三种读法。按 `1 + 2 + 4` 逐步读、一次读完 7 字节、按 `2 + 5` 在第二次一起读出第一条的尾部和第二条。三种最终都应该产出 `abc` 和 `de`。如果解析器只在一次读取后尝试解一条，后面的完整消息就可能一直积在缓冲区里。 [TCP RFC 9293](https://www.rfc-editor.org/rfc/rfc9293)\n\n```text\n协议：[3][abc][2][de]\n读取：[3][a] | [bc][2][de]\n```",
      "followLabel": "追问 · 用长度字段时要校验哪些条件？",
      "follow": "检查最小头部、最大帧长和长度计算溢出，缓存未完成的帧并限制占用。"
    },
    {
      "id": "62",
      "title": "IP、MAC、子网掩码、默认网关分别解决什么？",
      "topic": "计算机网络",
      "priority": false,
      "intro": "IP 地址让网络按目标选择路由，MAC 地址让一跳以太网知道帧要交给谁。子网掩码用于确定网络前缀，默认网关是缺少更具体路由时要发去的下一跳。",
      "answer": "**IP 地址标识网络层端点，路由按目的 IP 选择下一跳。目的 MAC 决定这一跳把以太网帧交给哪个接口。子网掩码划出 IPv4 的网络部分，默认网关在没有更具体路由时充当下一跳。** 目标在直连网段时，通常用 ARP 查目标的 MAC。若走默认路由，则查默认网关的 MAC，IP 包的目的地址仍指向原目标。 [ARP RFC 826](https://www.rfc-editor.org/rfc/rfc826)",
      "lesson": "**同一台设备发两次，为什么抓到的 MAC 不同？**\n\n假设开发板是 `192.168.10.20/24`，默认网关是 `192.168.10.1`。它想给 `192.168.10.50` 发消息。路由表有一条直连的 `192.168.10.0/24`，匹配后直接在这段以太网上用 ARP 查 `192.168.10.50` 的 MAC。发出的以太网帧的目标 MAC 属于这台设备，IP 包的目标仍是 `192.168.10.50`。\n\n换成目标 `192.168.20.50`，假设没有更具体的路由。直连前缀不匹配，走默认网关。板子需要 ARP 查询 `192.168.10.1` 的 MAC，以太网帧先交给网关，IP 包里写的目的地依旧是 `192.168.20.50`。网关收到后会重新选择下一跳，再在下一段链路构造适合那一步的帧。\n\n**怎么验证。** 在开发板网口抓一次本地流量和一次跨网段流量，分别检查帧头里的目标 MAC 与 IP 头里的目标地址。若邻居缓存已有结果，可能不再看到新的 ARP 查询。这个例子按普通路由解释首跳，不依赖是否在后续路径做地址转换。 [ARP RFC 826](https://www.rfc-editor.org/rfc/rfc826)\n\n```text\n目标 IP：远端主机\n首跳帧：设备 MAC → 网关 MAC → 后续网络\n```",
      "followLabel": "追问 · 设备能访问同网段，但访问不了外网，先查什么？",
      "follow": "查是否有正确默认路由、网关能否到达。用数值地址和域名分别测试，以区分路由问题和名字解析问题。"
    },
    {
      "id": "63",
      "title": "DHCP 和 DNS 各做什么？",
      "topic": "计算机网络",
      "priority": false,
      "intro": "DHCP 帮刚接入网络的设备取得自己的 IP、网关等配置。DNS 把应用想访问的名字查成地址等记录。一个解决「我用什么配置上网」，一个解决「我要去找谁」。",
      "answer": "**DHCP 让设备自动取得自己的网络配置，DNS 让应用按名字查到要访问的服务地址。** DHCP 通常会租用本机 IP，并下发掩码、网关和 DNS 服务器地址。设备获得配置后，可以向 DNS 服务器查询目标域名，再去连接返回的 IP。 [DHCP RFC 2131](https://www.rfc-editor.org/rfc/rfc2131) · [DNS RFC 1034](https://www.rfc-editor.org/rfc/rfc1034)",
      "lesson": "**插上网线后，设备靠什么找到服务端？**\n\n假设一台采集板刚接入网络，配置为自动获取地址。它在尚未知道自己可用地址时先发 DHCP Discover，服务端提出可用配置（Offer），采集板请求使用相应地址（Request），收到确认（ACK）后建立租约。拿到的配置可以包括本机地址、子网掩码、默认网关和供它查询的 DNS 服务器地址。租约到期前还应更新，所以运行一段时间后的网络异常也可能出在续租阶段。\n\n应用现在要访问 `gateway.example`，它把名字交给 DNS 查询，得到一个或多个地址，再根据路由向选用的地址连接业务端口。能触达网关或某个数字 IP 时，配置和部分路径已经能工作，仍需分别确认 DNS 服务器是否可达、查询是否有回应，以及返回地址是不是预期的服务。\n\n**分两步排查。** 网口接入后先看设备是否真的取得租约和网关配置，再检查域名解析与业务连通。对比同网络里另一台设备时，把它实际得到的 DNS 地址与查询结果也一起对上。 [DHCP RFC 2131](https://www.rfc-editor.org/rfc/rfc2131) · [DNS RFC 1034](https://www.rfc-editor.org/rfc/rfc1034)\n\n```text\nDHCP → IP/网关/DNS 配置 → 查询域名 → 连接服务端\n```",
      "followLabel": "追问 · 能 ping 到服务器 IP 但域名失败，下一步查什么？",
      "follow": "核对实际获得的 DNS 地址与可达性、查询返回结果和本机缓存。用同一网络里的其他客户端做对照。"
    },
    {
      "id": "64",
      "title": "设备能 ping 通服务端，却连不上业务端口，怎么排查？",
      "topic": "计算机网络",
      "priority": false,
      "intro": "`ping` 用 ICMP 检查一次探测能否到达和返回。业务端口由 TCP 或 UDP 使用，服务进程还要监听相应的地址和端口。两个测试走的是网络通信的不同层次。",
      "answer": "**先核对应用实际连接的 IP、端口和协议，再看服务器是否在该地址和端口监听。** Ping 能通说明那次 ICMP 探测有来回。若是 TCP，抓两端握手，SYN 无回复就定位请求或回程在哪断掉，RST 就检查拒绝来源和监听配置，握手成功则继续看应用请求和响应。若是 UDP，则检查数据报到达及业务回复。 [TCP RFC 9293](https://www.rfc-editor.org/rfc/rfc9293)",
      "lesson": "**同样是连不上，哪些证据指向不同的层？**\n\n假设采集板能收到服务器的 ping 回复，但连接团队自己的采集服务一直失败。ping 验证的是这次 ICMP 探测有来回，业务还要求访问预期的目标地址和端口，并且完成 TCP 握手。先从应用日志核对它到底连接了哪个 IP 和端口，确认与能 ping 通的是同一台，再对照自有设备和服务端的抓包。\n\n若板子反复发 SYN 没有看到回应，比较服务器是否也收到 SYN。如果服务器没看到，查经过的网络路径和通信策略。如果服务器收到 SYN 并发出 SYN+ACK，但板子没看到，继续查回程。若 SYN 的回应是 RST，说明某处显式拒绝了这次连接，核对它来自哪一端以及服务是否监听该地址和端口。若三次握手完整，连接这一关已通过，再对照业务发送的内容和服务端的处理日志。\n\n**自己对一段时间线。** 假设 `0 ms` 发送 SYN、`8 ms` 收到 SYN+ACK、`9 ms` 发出 ACK，随后应用请求等了 5 秒。先到服务端确认请求是否进入应用与是否生成回复，这比在 TCP 建连配置上反复调超时更贴近当前证据。 [TCP RFC 9293](https://www.rfc-editor.org/rfc/rfc9293)\n\n```text\n解析 → 路由 → TCP 握手 → 业务请求/响应\n```",
      "followLabel": "追问 · 为什么重连要加退避和随机抖动？",
      "follow": "可减少长时间故障时的无效请求，也避免大量设备刚恢复就同时重连。"
    },
    {
      "id": "65",
      "title": "用户态、内核态和系统调用是什么关系？",
      "topic": "操作系统",
      "priority": true,
      "intro": "用户态和内核态决定 CPU 当前能执行什么特权操作。系统调用是应用通过内核规定的入口申请服务，例如读文件。发生的是同一条执行流先进入内核，内核可以再决定是否挂起它。",
      "answer": "**用户态和内核态是不同的 CPU 权限级，系统调用是用户程序请求内核服务的受控入口。** 调用时 CPU 转入内核执行，内核检查参数和权限，处理后回到用户态。进入内核可以仍由原线程执行，只有需要等待或发生其他调度条件时才可能换线程。",
      "lesson": "**系统调用会切换执行权限，也可能让原线程继续往下走**\n\n以用户进程读串口为例。应用有文件描述符和接收缓冲区的地址，驱动却要访问内核维护的队列和设备状态。CPU 用权限级和内存映射限制应用直达这些资源。应用通过系统调用的受控入口，把「读哪个描述符、写到哪里、最多读多少」交给内核。\n\n**沿图分两次走。** 情况一，串口接收队列已有数据。内核检查参数和访问条件，把数据交给调用者，随后返回同一线程继续跑，执行权限发生了切换。情况二，描述符是阻塞的且没有数据。内核把调用者放进等待状态，调度器就可以选别的就绪线程。数据到达后，原线程被唤醒并在获得运行机会后完成读取。\n\n**用两个不同的问题记忆。** 「CPU 此刻以什么权限执行？」回答用户态或内核态。「CPU 此刻在跑哪个线程？」回答调度归属。如果读的是已到达的字节，权限可能变化，线程也完全可能前后一致。\n\n```text\n用户线程 → 系统调用 → 内核\n                        ├─ 数据就绪 → 返回原线程\n                        └─ 等待数据 → 可能调度另一线程\n```",
      "followLabel": "追问 · 一次系统调用何时可能引起调度切换？",
      "follow": "例如阻塞读取还没有数据，内核让调用者等待，并调度其他就绪任务。"
    },
    {
      "id": "66",
      "title": "进程切换和线程切换通常要保存哪些现场？",
      "topic": "操作系统",
      "priority": false,
      "intro": "执行现场是任务暂停时需要保留的信息，例如指令位置、寄存器和栈指针。调度器换一个执行流时，先存下旧现场，再恢复新现场。地址空间则决定程序的虚拟地址怎么解释。",
      "answer": "**进程和线程的切换都要保存原执行流的寄存器、栈指针和恢复位置，并恢复下一个执行流的现场。** 同进程线程共享地址空间，所以通常不需要换用户页表上下文。切换到不同进程时还要切换地址空间上下文，确保相同的虚拟地址由目标进程的映射解释。",
      "lesson": "**共享地址空间仍要保存各自的寄存器**\n\n设 A 正在计算一次校验，暂存值放在寄存器里，栈指针指向自己的栈；这时轮到 B 去处理队列。B 可能早就在另一段代码里停下等待，而它用的返回地址、寄存器和栈帧与 A 都不同。只把 CPU 跳到 B 的代码里，B 就会带着 A 的临时变量和栈继续执行。\n\n**实际要保留的是「以后能接着跑」的那部分状态。** 调度路径和底层代码按体系结构保存必要寄存器与栈上下文。再恢复 B 的现场，B 便从自己先前的位置继续。程序计数器可能通过异常帧或返回路径间接恢复。线程仍在同一进程时，双方使用同一套用户虚拟地址映射，因而可以看到同一个堆对象。\n\n**把 B 换成另一个进程再推一遍。** 如果两个进程都访问数值相同的虚拟地址，它们可能对应不同内容。此时还需正确切换地址空间相关上下文。具体哪些缓存、快表项保留，取决于架构与系统策略。\n\n```text\nA 栈 / A 寄存器 → 保存 → 恢复 → B 栈 / B 寄存器\n```",
      "followLabel": "追问 · 线程切换会不会使所有缓存清空？",
      "follow": "取决于架构和实现。切换可能影响缓存命中和 TLB 命中，不能简单按全部清空估计。"
    },
    {
      "id": "67",
      "title": "僵尸进程和孤儿进程有什么区别？",
      "topic": "操作系统",
      "priority": false,
      "intro": "父进程创建子进程后，两者都可以独立运行，也可能在不同时间结束。僵尸关注子进程退出后的状态有没有被取走，孤儿关注父进程先结束后谁来接管仍在运行的子进程。",
      "answer": "**僵尸进程已经退出，只等父进程取走退出状态。孤儿进程仍在运行，父进程已经退出，会由系统重新托管。** 前者无法继续执行，内核保留进程号和退出等信息，父进程通过等待接口回收。后者能继续执行，退出后由接管它的进程回收。 [Linux wait(2)](https://man7.org/linux/man-pages/man2/wait.2.html)",
      "lesson": "**从退出顺序判断是僵尸还是孤儿**\n\n想象后台服务启动一个短命子进程去转换日志。子进程执行结束并返回退出码 `7`，父进程却只顾继续接收串口数据。退出码还要能被父进程取走，所以内核保留子进程的退出信息，直到父进程调用等待接口回收。此时子进程已经不能再运行，进程列表里仍可能保留它的记录。 [Linux wait(2)](https://man7.org/linux/man-pages/man2/wait.2.html)\n\n**交换退出顺序。** 如果父进程先退出，仍存活的子进程会被重新托管，可以继续运行。子进程后来退出，新的管理者有机会回收。孤儿描述的是亲子关系发生变化，僵尸描述的是进程已退出但退出信息还待回收。\n\n**看到很多 `Z` 状态该查什么？** 顺着父进程 PID 看是谁反复创建子进程，却没处理正常和异常退出两条回收路径。再用短命子进程反复触发，观察记录是否随父进程回收而消失。\n\n```text\n子先退出 → 等父进程回收 → 僵尸状态结束\n父先退出 → 尚存子进程被重新托管\n```",
      "followLabel": "追问 · 大量僵尸进程通常该检查谁？",
      "follow": "检查管理子进程的父进程是否漏掉等待或回收路径，尤其是并发退出和异常分支。"
    },
    {
      "id": "68",
      "title": "管道、消息队列、共享内存和套接字怎么选？",
      "topic": "操作系统",
      "priority": false,
      "intro": "管道把数据当连续字节传给另一端。消息队列保存一条条独立消息。共享内存让两边访问同一块数据。套接字提供本机或跨主机的通信端点，可按类型传字节流或数据报。",
      "answer": "**本地顺序字节流用管道，要保留消息边界用消息队列，高频共享大块数据可用共享内存，本机双向或跨主机通信用套接字。** 管道需要应用自己分帧。共享内存少了一些进程间搬运，但要定义同步和槽位归还。套接字是字节流还是保留消息边界，取决于类型。",
      "lesson": "**选 IPC 先问消息形状和双方位置**\n\n例如采集设备分成两个本地进程。一个持续输出日志，另一个全文处理，管道很合适，因为消费者可以按字节读，再自己识别换行。若每条消息必须保留独立边界，例如「设置采样周期 500 ms」和「立刻采一次」，消息队列可以直接表达一次投递的单位。管道读取不会替应用识别你定义的消息边界。 [Linux pipe(7)](https://man7.org/linux/man-pages/man7/pipe.7.html)\n\n**数据量变大时怎么选？** 连续把大块图像数据交给另一个本地进程，可以考虑把样本放进共享内存的槽位，只传槽号和长度。生产者先完成写入再发布槽位，消费者读完再归还，否则两边可能同时访问同一区域，或用错上一轮槽位。若消费者在另一台网关，就需要可跨设备传输的套接字，再按协议处理断连和超时。\n\n**把指针换成偏移练一次。** 两个进程里共享区域的起始地址可能不同，但从区域开头数到某个槽的偏移是一致的。用「各自的映射起点加偏移」定位，原进程的地址值就不需要传过去。\n\n```text\n流 → 管道；消息边界 → 消息队列\n共用大缓冲 → 共享内存 + 同步；跨主机 → 套接字\n```",
      "followLabel": "追问 · 共享内存传结构体指针可行吗？",
      "follow": "两个进程的映射地址可能不同。共享区内可以传相对偏移或另行定义可翻译的句柄。"
    },
    {
      "id": "69",
      "title": "死锁的四个必要条件是什么？怎么预防？",
      "topic": "操作系统",
      "priority": true,
      "intro": "死锁指多个执行流各自占着资源，同时等待其他人手里的资源，形成彼此都无法继续的等待环。例如 A 拿锁 1 等锁 2，B 拿锁 2 等锁 1。",
      "answer": "**死锁的四个必要条件是互斥、持有并等待、不可抢占、循环等待。预防时可以破坏其中一个条件。** 常用做法是为所有锁规定全局获取顺序，避免 A 持锁 1 等锁 2、B 持锁 2 又等锁 1。也可以调整职责，让线程释放已有锁后再请求另一项资源，以打破持有并等待。",
      "lesson": "**把锁的依赖画成环**\n\n假设线程 A 在更新设备表之前先锁设备表，再去拿日志锁。线程 B 在写日志时先拿日志锁，又要读设备表。两条路径各自跑过单元测试，交错到一起才可能卡死。\n\n**一步一步画依赖。** A 先拿设备锁，B 先拿日志锁。接下来 A 等 B 释放日志锁，B 又等 A 释放设备锁。锁只能由一个持有者占用，这给出了互斥。双方拿着已有锁继续等，出现持有并等待。彼此无法强行夺走对方的锁，满足不可抢占。最后两个等待箭头闭环，双方都无法推进。\n\n**用图切换两种加锁顺序。** 让两边都先取设备锁，再取日志锁。一方拿不到设备锁时还没占用日志锁，另一方可以完成并释放。也可以把日志数据复制出来，先释放设备锁再写日志。验证时刻意让两个线程同时进入原先容易交错的路径，确认不再出现相互等待。\n\n```text\nA 持锁 1 ─等待→ 锁 2\nB 持锁 2 ─等待→ 锁 1\n```",
      "followLabel": "追问 · 超时是不是能彻底防止死锁？",
      "follow": "超时只在等待能够退出、且退出路径正确释放已有资源时帮助恢复。还要保证失败后数据一致。"
    },
    {
      "id": "70",
      "title": "互斥锁与自旋锁有什么区别？",
      "topic": "操作系统",
      "priority": false,
      "intro": "互斥锁和自旋锁都用于让同一时刻只有一个执行流进入受保护的代码段。临界区就是那段只能由持锁者进入的代码。题目要看另一方拿不到锁时怎样等。",
      "answer": "**两者都提供互斥，主要区别在等待方式。可睡眠互斥锁在竞争时可让等待者阻塞并交出 CPU，自旋锁让等待者占着 CPU 反复检查。** 允许睡眠且可能等较久时，用互斥锁更合适。自旋锁适用于很短的临界区，且要保证持锁者有机会运行并尽快释放。 [Linux 锁类型与使用规则](https://docs.kernel.org/locking/locktypes.html)",
      "lesson": "**自旋遇到本地 ISR 可以自己等自己**\n\n对两种锁来说，持有者都独占共享资源。差异出现在另一个执行流拿不到锁时。可睡眠互斥锁允许等待者让出 CPU。自旋等待会继续消耗本核的执行时间，只有持锁者还能推进并释放时才有机会结束。\n\n假设内核中的工作线程和本地硬件中断都需要访问同一个接收队列。队列更新很短，两执行流争用时，一个自旋等待，期望另一个很快释放。这个前提放到同一个核上，有一个容易忽略的情况。\n\n**照着图推同核中断。** 线程刚持锁就被 ISR 打断，ISR 也尝试获取同一把锁。它一直检查是否释放，可持锁线程只能在 ISR 退出后才继续执行，所以没有释放机会。在适用的内核配置和上下文中，应按平台的锁和中断规则保护这段访问，例如让可能拿同一把锁的本地硬中断在持锁现场暂缓，并在离开时恢复此前状态。 [Linux 锁类型与使用规则](https://docs.kernel.org/locking/locktypes.html)\n\n**把场景换成长时间等待。** 两个普通线程争用一个可能长时间占用的资源时，可睡眠的互斥锁让等待者交出 CPU。自旋更适合能保证很短的临界区。分析时先分别回答：等待者能睡眠吗，持锁者靠什么继续执行并释放？\n\n```text\n任务拿锁 → 被 ISR 打断 → ISR 等同一把锁\n任务不能继续 → 无法解锁\n```",
      "followLabel": "追问 · 同一把锁可能在任务和中断里被获取，需要考虑什么？",
      "follow": "要避免任务持锁期间被其本地中断打断、ISR 又等同一把锁的情况，按目标平台使用相应的中断保护。"
    },
    {
      "id": "71",
      "title": "抢占、时间片和实时性怎么区分？",
      "topic": "操作系统",
      "priority": false,
      "intro": "抢占说的是运行中的任务何时会被另一个任务打断。时间片是一轮调度允许运行的时间额度。实时性关注工作能否赶在规定的时间点完成，例如一条采样必须在 20 ms 内处理完。",
      "answer": "**抢占决定当前任务能否被打断，时间片决定同级任务轮流运行时每轮用多少 CPU，实时性关心任务能否在截止时间前完成。** 例如高优先级任务就绪可触发抢占，同优先级轮转可依时间片切换，但任务仍可能因锁等待或更长的执行时间而错过期限。要算的是最坏响应时间，而不仅是平均 CPU 用量。",
      "lesson": "**用截止时间看实时性**\n\n假设 ADC 每隔 10 ms 产生一次样本，控制计算需要 1 ms，要求从采样就绪到输出更新在 10 ms 内完成。即使平均 CPU 占用不高，有一次采样到达时，低优先级任务刚进入一个还需要 15 ms 才结束的共享资源临界区，控制任务仍会错过该次截止时间。\n\n**用图给延迟分账。** 样本在 `t=0` 就绪。设控制任务立即被调度，但马上需要临界区内的资源，结果阻塞 15 ms。资源释放后再执行 1 ms，`t=16 ms` 才完成，比 `t=10 ms` 晚 6 ms。如果只是一个同级任务用完时间片而让出 CPU，则属于调度份额问题。较高优先级任务就绪并打断低优先级任务，则是抢占。即便能抢占，依赖的锁和不可用资源仍可能造成等待。\n\n**如何验证改动有效？** 用同一时基在样本就绪、任务实际开始处理、拿到资源和输出更新处标点，连续施加最重的组合负载。回算每项延迟并核对最坏一轮。观测到的最大值提供测试证据，设计上还要评估未覆盖的最坏情况。\n\n```text\n任务就绪 → 等待/抢占 → 真正执行 → 完成\n从就绪到完成的最坏时间 ≤ 截止期限\n```",
      "followLabel": "追问 · 为什么 CPU 平均利用率不高也可能失约？",
      "follow": "短时负载突发、长临界区或资源争用都可能推迟关键任务。平均数掩盖了最坏响应时间。"
    }
  ],
  "weeks": [
    [
      "1 · C 字符串与内存",
      "01 有界字符串长度、02 反转字节区间、03 支持重叠的内存移动、04 十进制整数解析",
      "35 分钟重写 03、04 中的一道",
      "用例覆盖空输入、缺少结束符、重叠方向和整数边界。能讲清输入长度、目标容量和指针有效期。"
    ],
    [
      "2 · 位操作与二进制",
      "05 位域更新、06 大端读写、07 标志位计数、08 寄存器配置值",
      "35 分钟写 06 并口述 08 的寄存器追问",
      "能算出掩码和移位结果，讲清有符号移位、字节序、非对齐访问和寄存器读改写。"
    ],
    [
      "3 · 常用数据结构",
      "09 数组插入、10 单链表反转、11 二分查找下界、12 插入排序",
      "40 分钟从 09–12 抽两题",
      "能先说清循环或链表在每一步必须保持的条件，再推演空表、容量满和重复值。"
    ],
    [
      "4 · 缓冲与通信",
      "13 环形缓冲区、14 固定块内存池、15 串口帧解析、16 滑动平均",
      "45 分钟给 13 或 15 增加一组跨边界用例并现场调试",
      "能说明满时策略、缓冲区所有权，以及报文分段、粘连和坏帧后的处理。"
    ],
    [
      "5 · 时间与状态机",
      "17 Tick 超时、18 按键消抖、19 周期调度、20 重试状态机",
      "45 分钟手推 18 或 20 的事件序列，再写代码",
      "能用时间序列驱动测试，覆盖计数回绕、边界时刻和重复事件。"
    ],
    [
      "6 · 中断与 RTOS",
      "21 中断收字节、22 任务间消息交接、23 共享计数快照、24 多任务事件处理",
      "45 分钟做 21 或 22 的变式，把生产速度提高到超过消费速度",
      "能画出数据流，说清谁生产、谁消费、谁拥有缓冲区、队列满怎么办，以及访问共享数据的条件。"
    ],
    [
      "7 · 综合实战",
      "25 UART 接收与命令解析、26 智能家居事件处理",
      "做模拟 A",
      "25 和 26 各跑完一条正常链路和两条故障链路。为其中一题准备 3 分钟项目式讲解。"
    ],
    [
      "8 · 面试彩排",
      "模拟 B、C，最后重做分数最低的一套",
      "按正式面试时限执行",
      "至少连续两次达到下方标准。整理 3 道容易错的题和 2 个能讲清细节的项目片段。"
    ]
  ],
  "guide": "## 一次练习怎么做\n1. **5 分钟读题。** 写下函数接口、输入输出约定、失败时的处理方式，至少列出两个边界用例。\n2. **25 分钟空白手写。** 自己新建 `.c` 文件，先写最小实现，再补 `main` 和 `assert`。环形缓冲区、解析器、状态机先在纸上走一遍索引或事件。写到时间上限时，记下卡住的步骤。\n3. **15 分钟验证。** 打开 `-Wall -Wextra -Wpedantic` 编译，跑题目用例，再补一个自己想到的反例。用事件序列模拟中断和任务时，单独记录哪些现象还需要上板验证。\n4. **5 分钟口述。** 解释边界条件、时间和空间复杂度，以及换成实际设备后谁负责缓冲区和同步。把最容易写错的一行记进复习记录。\n5. **每天先复习 15 分钟。** 有到期题就先做一题；数量超过当天能完成的份额时，先处理未掌握的题，其余放到第 5 天或第 7 天。\n\n## 复习和评分\n\n| 时间 | 复习动作 |\n| --- | --- |\n| D+1 | 合上旧代码，用 5–10 分钟重写核心逻辑，口述一个容易遗漏的边界。 |\n| D+3 | 改一个输入约定重做，例如重叠方向反转、缓冲区容量变小，或时间从 `UINT32_MAX` 附近开始。 |\n| D+7 | 用 20–30 分钟写完整函数和最小测试。按模拟面试的评分标准自评。 |\n| D+14 | 混合抽一道同类变式，先口述再写。第 7–8 周的复杂题优先补 D+1 和 D+7。 |\n\n模拟面试每套 10 分。接口和约定 2 分，核心实现 4 分，边界用例 2 分，复杂度或设备行为解释 2 分。限时内达到 8 分，且题目指定的关键边界全部通过，记为已掌握。每次记录耗时、具体失败用例和下一次复习时间，例如 `03 | 31 分钟 | 目标区较高时覆盖了后续数据 | D+1 手推两个方向`。\n\n## 第一轮范围和后续专项\n\n现有 28 道编程题用于第一轮 MCU／RTOS 面试训练。第一轮优先练到能限时手写并跑通边界用例的题有 13 环形缓冲区、15 串口帧解析、17 Tick 超时判断和 21 中断收字节与任务交接。\n\n如果目标岗位涉及嵌入式 Linux 或工业通信，完成第一轮后再补以下编程专项。\n\n1. **Socket 短读、短写**。处理一次收发只完成部分数据的情况，保留未完成的数据并继续收发。\n2. **`poll`／`epoll` 多路 I/O**。练习多个连接的就绪事件处理、非阻塞收发和连接关闭。\n3. **Modbus RTU 流式解析**。从分批到达的串口数据中识别帧边界、验证 CRC，并从错误帧恢复。\n4. **CAN 报文编解码和超时处理**。练习按约定提取和打包信号，并判断周期报文是否超时。",
  "mocks": [
    [
      "A",
      "50 分钟",
      "03 改为移动后把原区间中未被目标覆盖的部分清零。17 再加一个 Tick 回绕用例。",
      "03 两个重叠方向、同址和越界。17 回绕且恰好到期。"
    ],
    [
      "B",
      "60 分钟",
      "15 改为在帧里增加一个位于 `LEN` 后面的 `TYPE` 字节，异或校验也包含 `TYPE`。接着口述 21 的 ISR 与任务数据流。",
      "分段帧、连续帧、载荷中出现帧头、坏帧后恢复。说明队列满策略和共享状态的保护。"
    ],
    [
      "C",
      "60 分钟",
      "26 改为每次灯状态真的变化时才产生通知，通知携带变化后的状态；另从 05、11 中抽一道，用 15 分钟完整实现。",
      "重复设置同样状态时无通知，按下与远程设置的顺序能区分。抽 05 验证宽度 32，抽 11 验证重复值与不存在的位置。"
    ]
  ],
  "mockIntro": "计时从读题开始。前 5 分钟说清输入、边界和接口，随后手写，最后运行用例并回答追问。抽到之前做过的题时，按下列变式修改条件。",
  "figures": {
    "programming": {
      "01": {
        "kind": "memory",
        "labels": [
          "数组字节",
          "下标",
          "循环结果"
        ],
        "frames": [
          [
            "开始",
            "a b c d",
            "0",
            "还没读取",
            "先检查下标是否小于 max。"
          ],
          [
            "读完第四项",
            "a b c d",
            "3",
            "d 不是结束符",
            "自增后下标为 4。"
          ],
          [
            "到达上限",
            "数组右边没有第五项",
            "4",
            "返回 4",
            "短路求值确保不会访问 s[4]。"
          ]
        ]
      },
      "02": {
        "kind": "memory",
        "labels": [
          "左侧指针",
          "当前数组",
          "右侧指针"
        ],
        "frames": [
          [
            "第一次",
            "0",
            "11 00 22",
            "2",
            "交换两端。"
          ],
          [
            "交换后",
            "1",
            "22 00 11",
            "1",
            "指针到达中心。"
          ],
          [
            "结束",
            "无下一次交换",
            "22 00 11",
            "无",
            "中间字节不用移动。"
          ]
        ]
      },
      "04": {
        "kind": "memory",
        "labels": [
          "已读前缀",
          "下一字符",
          "检查"
        ],
        "frames": [
          [
            "读到正数前缀",
            "214748364",
            "8",
            "准备乘 10 加 8",
            "先算 (INT32_MAX−8) / 10。"
          ],
          [
            "正数",
            "214748364",
            "8",
            "拒绝",
            "前缀超过 214748363。"
          ],
          [
            "负数",
            "214748364",
            "8",
            "允许",
            "负数幅值多允许 1，最后映射到 INT32_MIN。"
          ]
        ]
      },
      "05": {
        "kind": "memory",
        "labels": [
          "原值",
          "目标字段",
          "结果"
        ],
        "frames": [
          [
            "选择字段",
            "0xA5",
            "掩码 0x1C",
            "—",
            "位 2–4 是三位字段。"
          ],
          [
            "清除字段",
            "0xA5",
            "与上反掩码",
            "0xA1",
            "其余位保留。"
          ],
          [
            "插入",
            "0xA1",
            "3 左移 2 得 0x0C",
            "0xAD",
            "按位或完成更新。"
          ]
        ]
      },
      "06": {
        "kind": "memory",
        "labels": [
          "字节流",
          "取出的值",
          "累计结果"
        ],
        "frames": [
          [
            "读取最高位",
            "12 34 AB CD",
            "0x12 << 24",
            "0x12000000",
            "逐字节取，缓冲区不要求整数对齐。"
          ],
          [
            "合并中间位",
            "34 AB",
            "移到 16、8 位",
            "0x1234AB00",
            "每个 byte 都先转为 uint32_t。"
          ],
          [
            "合并低位",
            "CD",
            "不移位",
            "0x1234ABCD",
            "读写采取同一套线上的字节序。"
          ]
        ]
      },
      "07": {
        "kind": "memory",
        "labels": [
          "x",
          "x - 1",
          "相与"
        ],
        "frames": [
          [
            "开始",
            "1011000",
            "1010111",
            "1010000",
            "最右的 1 被清除。"
          ],
          [
            "下一次",
            "1010000",
            "1001111",
            "1000000",
            "每一轮恰好少一个置位。"
          ],
          [
            "最后一轮",
            "1000000",
            "0111111",
            "0000000",
            "一共执行三次，结果为 3。"
          ]
        ]
      },
      "08": {
        "kind": "memory",
        "labels": [
          "寄存器快照",
          "修改的位",
          "输出"
        ],
        "frames": [
          [
            "读取",
            "0xFFFF007F",
            "位 2–4 和位 7",
            "—",
            "这是一个普通读写寄存器的快照。"
          ],
          [
            "构造新字段",
            "清掉这两部分",
            "模式 3 移入位 2，使能置 1",
            "低字节待写 0xEF",
            "保留其他字段。"
          ],
          [
            "合并",
            "高位保持原值",
            "合并清除后的旧值",
            "0xFFFF00EF",
            "写 1 清零寄存器需遵循不同写法。"
          ]
        ]
      },
      "09": {
        "kind": "memory",
        "labels": [
          "旧数组",
          "写入位置",
          "结果"
        ],
        "frames": [
          [
            "准备插入",
            "10 20 30 _",
            "pos = 1",
            "len = 3",
            "先验证剩余容量。"
          ],
          [
            "腾出位置",
            "10 20 30 _",
            "先 3←2，再 2←1",
            "10 20 20 30",
            "倒着搬保证旧值没有提前被覆盖。"
          ],
          [
            "写入",
            "中间空出下标 1",
            "array[1] = 15",
            "10 15 20 30",
            "最后再使 len 加 1。"
          ]
        ]
      },
      "10": {
        "kind": "memory",
        "labels": [
          "已经反转",
          "当前节点",
          "未反转"
        ],
        "frames": [
          [
            "首轮前",
            "NULL",
            "1",
            "2 → 3",
            "先保存当前的 next。"
          ],
          [
            "处理节点 1 后",
            "1 → NULL",
            "2",
            "3",
            "把头节点接到已经完成的链上。"
          ],
          [
            "处理节点 2 后",
            "2 → 1 → NULL",
            "3",
            "无",
            "继续一次即可令新头指向节点 3。"
          ]
        ]
      },
      "11": {
        "kind": "memory",
        "labels": [
          "左界",
          "mid 检查",
          "右界"
        ],
        "frames": [
          [
            "初始化",
            "0",
            "a[2] = 3",
            "4",
            "找第一个大于或等于 3 的位置。"
          ],
          [
            "保留左段",
            "0",
            "a[1] = 3",
            "2",
            "相等时不能跳过当前位置。"
          ],
          [
            "收敛",
            "1",
            "a[0] < 3",
            "1",
            "左界越过 0 后与右界相遇。"
          ]
        ]
      },
      "12": {
        "kind": "memory",
        "labels": [
          "有序前缀",
          "当前样本",
          "处理"
        ],
        "frames": [
          [
            "进入一轮",
            "18B 25A",
            "25C",
            "准备插入",
            "温度相同的 A 先出现。"
          ],
          [
            "比较",
            "25A",
            "25C",
            "温度相等",
            "只移动严格大于 25 的样本。"
          ],
          [
            "放回",
            "18B 25A 25C",
            "—",
            "相对顺序保留",
            "这一选择保证排序稳定。"
          ]
        ]
      },
      "14": {
        "kind": "memory",
        "labels": [
          "位图",
          "操作",
          "结果"
        ],
        "frames": [
          [
            "已满",
            "1111",
            "请求分配",
            "失败",
            "1 表示对应块已占用。"
          ],
          [
            "归还块 1",
            "1101",
            "清除 bit 1",
            "可重新分配",
            "位图本身不记分配代次。"
          ],
          [
            "再次取块",
            "1111",
            "找到 bit 1 为 0",
            "返回块 1",
            "旧持有者不应再用之前的编号归还。"
          ]
        ]
      },
      "16": {
        "kind": "memory",
        "labels": [
          "窗口",
          "总和",
          "平均值"
        ],
        "frames": [
          [
            "刚填满",
            "10 20 30 41",
            "101",
            "25",
            "用当前样本数作除数。"
          ],
          [
            "新样本到达",
            "50 准备覆盖 10",
            "101 − 10 + 50",
            "待更新",
            "同一槽既给出旧值又接收新值。"
          ],
          [
            "覆盖完成",
            "20 30 41 50",
            "141",
            "35",
            "用 32 位累加保存四个最大 16 位样本。"
          ]
        ]
      },
      "19": {
        "kind": "lane",
        "labels": [
          "轮询时刻",
          "计划相位",
          "实际动作"
        ],
        "frames": [
          [
            "第一次",
            "100 ms",
            "0 → 100 ms",
            "采样一次",
            "周期基准按计划时间推进。"
          ],
          [
            "迟到",
            "355 ms",
            "100 → 300 ms",
            "采样一次",
            "跳过漏掉的周期，避免连发。"
          ],
          [
            "下一次",
            "400 ms",
            "300 → 400 ms",
            "恢复原相位",
            "保存 355 会让后续相位发生漂移。"
          ]
        ]
      },
      "20": {
        "kind": "lane",
        "labels": [
          "时间",
          "等待状态",
          "动作"
        ],
        "frames": [
          [
            "按下启动",
            "0 ms",
            "等待 ACK",
            "发送第 1 次",
            "保存实际的发送时间。"
          ],
          [
            "两次超时",
            "100 与 200 ms",
            "仍等待 ACK",
            "第 2 和第 3 次发送",
            "轮询推动重试次数。"
          ],
          [
            "最终超时",
            "300 ms",
            "结束等待",
            "报告失败",
            "重试结束后的迟到 ACK 不再当作成功。"
          ]
        ]
      },
      "22": {
        "kind": "memory",
        "labels": [
          "生产者局部对象",
          "队列槽",
          "消费者"
        ],
        "frames": [
          [
            "初次发送",
            "温度 25",
            "复制值 25",
            "未取",
            "队列拥有自己的副本。"
          ],
          [
            "修改局部对象",
            "温度 99",
            "仍是 25",
            "未取",
            "更改局部变量不会改队列里的值。"
          ],
          [
            "接收",
            "99",
            "该槽已消费",
            "读到 25",
            "若传的是指针则必须另行约定生命周期。"
          ]
        ]
      },
      "23": {
        "kind": "lane",
        "labels": [
          "任务",
          "中断",
          "计数快照"
        ],
        "frames": [
          [
            "开始",
            "读取 total=100",
            "还未执行",
            "只读第一项",
            "两项应属于同一时刻。"
          ],
          [
            "中途抢占",
            "暂停",
            "更新为 101, 4",
            "两次读取跨事件",
            "没有保护时会拼错。"
          ],
          [
            "恢复",
            "读取 dropped=4",
            "已退出",
            "错误组合 100,4",
            "在能屏蔽写入 IRQ 的临界区里一起读两项。"
          ]
        ]
      },
      "24": {
        "kind": "flow",
        "labels": [
          "更新 FIFO",
          "刷新标记",
          "消费结果"
        ],
        "frames": [
          [
            "放入两次刷新",
            "空",
            "就绪",
            "未消费",
            "重复刷新合并。"
          ],
          [
            "提交 A、B、C",
            "A、B",
            "仍就绪",
            "拒绝 C",
            "更新队列容量为 2。"
          ],
          [
            "开始消费",
            "逐项出队",
            "最后清除",
            "A → B → 刷新",
            "更新优先，可讨论刷新饥饿。"
          ]
        ]
      },
      "25": {
        "kind": "flow",
        "labels": [
          "ISR 和 FIFO",
          "任务解析",
          "周期配置"
        ],
        "frames": [
          [
            "接收 5 字节",
            "AA 02 01 1E 1D",
            "尚未执行",
            "10",
            "ISR 只负责入队。"
          ],
          [
            "第一次任务调用",
            "还剩校验字节 1D",
            "收到载荷，等校验",
            "10",
            "任务每次最多处理四字节。"
          ],
          [
            "第二次任务调用",
            "FIFO 为空",
            "校验通过并分发",
            "30",
            "报文完整且参数有效才更新。"
          ]
        ]
      },
      "26": {
        "kind": "lane",
        "labels": [
          "按键输入",
          "远程命令",
          "灯"
        ],
        "frames": [
          [
            "刚开始",
            "稳定释放",
            "无",
            "灭",
            "两种事件都进入同一个队列。"
          ],
          [
            "按键在前",
            "翻转为亮",
            "之后关灯",
            "灭",
            "后入队的关灯命令决定最终状态。"
          ],
          [
            "命令在前",
            "之后翻转",
            "先关灯",
            "亮",
            "两种事件顺序交换得到不同结果。"
          ]
        ]
      },
      "27": {
        "kind": "memory",
        "labels": [
          "新收到的字节",
          "行内暂存",
          "已输出"
        ],
        "frames": [
          [
            "第一块",
            "a",
            "a",
            "无",
            "没有换行，保留半行。"
          ],
          [
            "第二块开始",
            "b 然后换行",
            "清空",
            "ab",
            "之前的 a 与新来的 b 拼接完成。"
          ],
          [
            "第二块余量",
            "c、换行、换行",
            "空",
            "c 和空行",
            "连续换行也可产出空行。"
          ]
        ]
      },
      "28": {
        "kind": "lane",
        "labels": [
          "生产者",
          "消费者",
          "队列"
        ],
        "frames": [
          [
            "队列满",
            "等待空位",
            "未消费",
            "开放，4 项",
            "生产者等待时让出锁。"
          ],
          [
            "关闭",
            "醒来并拒绝新项",
            "可继续取已有项",
            "关闭，原数据保留",
            "关闭要唤醒两类等待者。"
          ],
          [
            "取空后",
            "退出",
            "返回关闭状态",
            "关闭，0 项",
            "等相关线程退出再销毁。"
          ]
        ]
      }
    },
    "interview": {
      "01": {
        "kind": "lane",
        "labels": [
          "任务读取",
          "ISR 处理",
          "共享计数"
        ],
        "frames": [
          [
            "任务取旧值",
            "5",
            "待触发",
            "5",
            "任务把当时的值读入局部变量。"
          ],
          [
            "中断插入",
            "仍保存 5",
            "5 → 6",
            "6",
            "ISR 完成一次加一。"
          ],
          [
            "任务恢复",
            "写回 5 + 1",
            "已退出",
            "6",
            "发生两次事件，但最后只增加了 1。"
          ]
        ]
      },
      "02": {
        "kind": "flow",
        "labels": [
          "UART1",
          "解析状态",
          "UART2"
        ],
        "frames": [
          [
            "UART1 收到帧头",
            "AA",
            "等长度",
            "—",
            "UART1 先进入等待长度的状态。"
          ],
          [
            "UART2 插入",
            "等待长度",
            "共同状态收到 0xFF",
            "FF",
            "共享状态会把 UART2 的字节误当作 UART1 的长度。"
          ],
          [
            "实例隔离",
            "state1：等长度",
            "每路各持有一份",
            "state2：找帧头",
            "两个解析器的状态可以独立推进。"
          ]
        ]
      },
      "03": {
        "kind": "memory",
        "labels": [
          "对象",
          "计算",
          "结果"
        ],
        "frames": [
          [
            "数组定义处",
            "int a[10]",
            "10 × 4 B",
            "40 B",
            "示例假设 int 是 4 字节。"
          ],
          [
            "进入函数",
            "int *a",
            "sizeof 指针",
            "8 B",
            "示例假设指针是 8 字节，数组元素个数未随指针传递。"
          ],
          [
            "明确传参",
            "a",
            "len = 10",
            "遍历 10 项",
            "把元素个数作为独立参数。"
          ]
        ]
      },
      "04": {
        "kind": "memory",
        "labels": [
          "结构体偏移 0",
          "偏移 1–3",
          "偏移 4–7"
        ],
        "frames": [
          [
            "字段初始",
            "type",
            "待对齐",
            "value",
            "示例中 value 需要四字节对齐。"
          ],
          [
            "编译器布局",
            "type",
            "3 字节填充",
            "value 的 4 字节",
            "结构体对象占 8 字节。"
          ],
          [
            "按协议编码",
            "type",
            "省略填充",
            "约定字节序的 value",
            "线上的帧可明确规定为 5 字节。"
          ]
        ]
      },
      "05": {
        "kind": "memory",
        "labels": [
          "源区间 0–3",
          "目的区间 1–4",
          "完整缓冲区"
        ],
        "frames": [
          [
            "原始布局",
            "ABCD",
            "BCDE",
            "ABCDE",
            "两个区间重叠。"
          ],
          [
            "从前搬第一项",
            "原 B 被覆盖",
            "A 写入 1",
            "AACDE",
            "再读下标 1 时已经读不到原 B。"
          ],
          [
            "从后搬完",
            "保留每次还要读的字节",
            "ABCD",
            "AABCD",
            "向更高下标搬时最后写下标 1。"
          ]
        ]
      },
      "06": {
        "kind": "memory",
        "labels": [
          "Flash 镜像",
          "RAM .data",
          "RAM .bss"
        ],
        "frames": [
          [
            "复位后",
            "limit 初值 5",
            "等待初始化",
            "等待清零",
            "启动代码准备 C 运行环境。"
          ],
          [
            "复制 .data",
            "读取初值 5",
            "limit = 5",
            "等待清零",
            "以后改写的是 RAM 中的对象。"
          ],
          [
            "清零 .bss",
            "原镜像仍在",
            "limit = 5",
            "ticks = 0",
            "此时应用可使用静态变量。"
          ]
        ]
      },
      "07": {
        "kind": "memory",
        "labels": [
          "起始位置",
          "当前计数",
          "实际步数"
        ],
        "frames": [
          [
            "起点",
            "6",
            "6",
            "0",
            "用 3 位计数器做示意。"
          ],
          [
            "临近回绕",
            "6",
            "7",
            "1",
            "再前进一步会从 7 到 0。"
          ],
          [
            "经过回绕",
            "6",
            "1",
            "3",
            "(1 − 6) mod 8 等于 3。"
          ]
        ]
      },
      "08": {
        "kind": "flow",
        "labels": [
          "向量表",
          "复位入口",
          "应用入口"
        ],
        "frames": [
          [
            "读取启动信息",
            "初始 MSP / Reset_Handler",
            "待执行",
            "—",
            "先建立主堆栈指针并取得入口。"
          ],
          [
            "执行启动代码",
            "向量有效",
            "准备时钟和 C 运行环境",
            "尚未执行",
            "检查实际启动文件的初始化顺序。"
          ],
          [
            "交给应用",
            "外设中断入口仍由向量表定位",
            "初始化完成",
            "main()",
            "此时才进入应用。"
          ]
        ]
      },
      "09": {
        "kind": "flow",
        "labels": [
          "UART 寄存器",
          "ISR",
          "任务"
        ],
        "frames": [
          [
            "字节到达",
            "0x41 就绪",
            "待执行",
            "等待",
            "硬件置位接收条件。"
          ],
          [
            "搬运完成",
            "字节已取",
            "入 FIFO / 通知任务",
            "获得运行机会",
            "ISR 尽快退出。"
          ],
          [
            "任务处理",
            "继续接收新字节",
            "空闲",
            "解析并校验 0x41",
            "把耗时工作放在线程上下文。"
          ]
        ]
      },
      "10": {
        "kind": "flow",
        "labels": [
          "信号来源",
          "搬运方式",
          "CPU 工作"
        ],
        "frames": [
          [
            "偶发按键",
            "边沿",
            "中断",
            "处理一次事件",
            "事件少，空闲时无需一直读取。"
          ],
          [
            "连续 ADC",
            "固定采样",
            "DMA",
            "每半缓冲区处理一次",
            "把逐点搬运交给硬件。"
          ],
          [
            "短状态读取",
            "临时查询",
            "轮询",
            "直接读标志",
            "等待可控时，实现最直接。"
          ]
        ]
      },
      "11": {
        "kind": "lane",
        "labels": [
          "UART",
          "SPI",
          "I²C"
        ],
        "frames": [
          [
            "开始操作",
            "起始位",
            "片选有效",
            "START",
            "三条总线用不同的信号标记开始。"
          ],
          [
            "传输数据",
            "按位宽解码",
            "在约定边沿采样",
            "发送地址与方向",
            "抓波形时先对齐协议边界。"
          ],
          [
            "检查结束",
            "停止位",
            "片选释放",
            "ACK / STOP",
            "定位错误时检查最先出现异常的阶段。"
          ]
        ]
      },
      "12": {
        "kind": "lane",
        "labels": [
          "主机",
          "器件",
          "分析结论"
        ],
        "frames": [
          [
            "发送地址",
            "START + 地址",
            "等待识别",
            "核对 7 位地址",
            "先判断地址阶段。"
          ],
          [
            "有应答",
            "继续读",
            "地址 ACK",
            "器件已响应",
            "可把排查推进到寄存器和数据。"
          ],
          [
            "末字节",
            "主机 NACK + STOP",
            "结束传输",
            "可能是正常结束",
            "谁发 NACK 以及发生在哪一步，决定它的含义。"
          ]
        ]
      },
      "13": {
        "kind": "lane",
        "labels": [
          "串口线",
          "FIFO 搬运",
          "解帧任务"
        ],
        "frames": [
          [
            "前半帧到达",
            "AA LEN",
            "取出 2 字节",
            "等载荷",
            "还没收到帧尾。"
          ],
          [
            "线路暂时空闲",
            "IDLE",
            "通知任务",
            "保留之前状态",
            "空闲只是提示处理已收到数据。"
          ],
          [
            "后半帧到达",
            "DATA CHECK",
            "取出新数据",
            "长度和校验都满足后发布",
            "帧边界来自协议规则。"
          ]
        ]
      },
      "14": {
        "kind": "memory",
        "labels": [
          "CPU 缓存",
          "主存",
          "任务观测"
        ],
        "frames": [
          [
            "传输前",
            "旧值 10",
            "旧值 10",
            "读到 10",
            "两处内容一致。"
          ],
          [
            "DMA 写 RAM",
            "仍是 10",
            "新值 99",
            "可能仍读到 10",
            "CPU 的缓存行没有自动更新。"
          ],
          [
            "按要求维护缓存",
            "重新加载",
            "新值 99",
            "读到 99",
            "同时核对 DMA 可访问区域与对齐。"
          ]
        ]
      },
      "15": {
        "kind": "lane",
        "labels": [
          "采样任务",
          "串口任务",
          "CPU 当前工作"
        ],
        "frames": [
          [
            "开始采样",
            "运行",
            "就绪",
            "采样任务",
            "采样任务刚执行完一轮。"
          ],
          [
            "等待周期",
            "阻塞",
            "运行",
            "串口任务",
            "等待不会占用执行时间。"
          ],
          [
            "周期到达",
            "重新就绪",
            "可能仍在运行",
            "由调度器选择",
            "就绪和立即运行是两种状态。"
          ]
        ]
      },
      "16": {
        "kind": "flow",
        "labels": [
          "问题",
          "机制",
          "传递的东西"
        ],
        "frames": [
          [
            "传样本",
            "需要在稍后读取",
            "消息队列",
            "结构体值",
            "生产者可以复用自己的局部变量。"
          ],
          [
            "通知耗时事件",
            "仅一个消费者",
            "任务通知",
            "计数或标记",
            "任务醒来后自己处理数据。"
          ],
          [
            "保护共享总线",
            "不允许同时访问",
            "互斥锁",
            "访问权限",
            "持有者使用结束后释放。"
          ]
        ]
      },
      "17": {
        "kind": "lane",
        "labels": [
          "低优先级 L",
          "中优先级 M",
          "高优先级 H"
        ],
        "frames": [
          [
            "首次拿锁",
            "持有 mutex",
            "尚未运行",
            "就绪",
            "L 已经进入临界区。"
          ],
          [
            "等待扩大",
            "被 M 抢占",
            "运行",
            "等待 mutex",
            "M 延长了 H 的等待，即使它不需要这把锁。"
          ],
          [
            "继承生效",
            "临时升优先级 → 解锁",
            "等待 L",
            "拿锁后继续",
            "继承让持锁任务尽快完成临界区。"
          ]
        ]
      },
      "18": {
        "kind": "lane",
        "labels": [
          "队列状态",
          "高紧迫 ISR",
          "合规 ISR"
        ],
        "frames": [
          [
            "内核临界区",
            "内部状态更新中",
            "可能抢占",
            "受屏蔽",
            "临界区只屏蔽受规则约束的中断。"
          ],
          [
            "高紧迫请求",
            "尚未发布完整状态",
            "只记硬件事件",
            "等待",
            "这个 ISR 不能调用受保护的内核接口。"
          ],
          [
            "退出临界区",
            "内部状态完整",
            "已退出",
            "可通知任务",
            "合法调用的中断优先级要满足移植层约定。"
          ]
        ]
      },
      "19": {
        "kind": "lane",
        "labels": [
          "处理耗时",
          "相对延时起点",
          "固定相位起点"
        ],
        "frames": [
          [
            "第一轮",
            "20 ms",
            "0 ms",
            "0 ms",
            "两个方法从同一时刻开始。"
          ],
          [
            "第二轮",
            "20 ms",
            "120 ms",
            "100 ms",
            "相对延时每轮加上实际处理耗时。"
          ],
          [
            "第三轮",
            "20 ms",
            "240 ms",
            "200 ms",
            "固定相位的实际执行仍可能被调度推迟。"
          ]
        ]
      },
      "20": {
        "kind": "memory",
        "labels": [
          "调用链",
          "局部对象",
          "栈余量"
        ],
        "frames": [
          [
            "普通路径",
            "入口 → 采样",
            "小结构体",
            "相对较多",
            "正常采样不包含额外调用。"
          ],
          [
            "异常路径",
            "采样 → 格式化日志",
            "格式缓存与更深调用现场",
            "下降",
            "故障路径可能是最深的一条。"
          ],
          [
            "定位证据",
            "回溯出错现场",
            "核对写越界和极值",
            "与重现负载对照",
            "仅增大栈后症状消失还不能确认根因。"
          ]
        ]
      },
      "21": {
        "kind": "flow",
        "labels": [
          "手机",
          "操作",
          "MG24"
        ],
        "frames": [
          [
            "建立连接",
            "Central",
            "发起连接",
            "Peripheral",
            "这是连接层的角色。"
          ],
          [
            "读取特征",
            "Client",
            "发 ATT 读取请求",
            "Server",
            "现在讨论属性访问的角色。"
          ],
          [
            "回应读操作",
            "收到值",
            "返回属性值",
            "提供数据库里的值",
            "两个角色体系可以独立判断。"
          ]
        ]
      },
      "22": {
        "kind": "memory",
        "labels": [
          "Service",
          "Characteristic",
          "Value"
        ],
        "frames": [
          [
            "扫描服务",
            "Sampling Service",
            "待发现",
            "—",
            "服务聚合同一用途的功能。"
          ],
          [
            "查找特征",
            "采样服务",
            "Sample Period",
            "值属性有自己的句柄",
            "发现时可按 UUID 寻找类型。"
          ],
          [
            "读取周期",
            "采样服务",
            "按值句柄读取",
            "周期字节",
            "客户端按两端约定解释字节。"
          ]
        ]
      },
      "23": {
        "kind": "lane",
        "labels": [
          "Server",
          "ATT 链路",
          "Client"
        ],
        "frames": [
          [
            "订阅",
            "检查特征能力",
            "CCCD 写入",
            "打开 Notify 或 Indicate",
            "先确认客户端选的方式。"
          ],
          [
            "Notify",
            "发送值",
            "发送后无 ATT 确认",
            "接收通知",
            "链路仍有自身的通信规则。"
          ],
          [
            "Indicate",
            "发送值并等确认",
            "收到 ATT 确认",
            "确认已接收",
            "应用若要确认动作已完成，还需业务回应。"
          ]
        ]
      },
      "24": {
        "kind": "flow",
        "labels": [
          "BLE 回调",
          "配置消息",
          "采样任务"
        ],
        "frames": [
          [
            "写入抵达",
            "长度与范围校验",
            "待产生",
            "按原周期采样",
            "先检查两字节编码和权限。"
          ],
          [
            "提交成功",
            "返回应用定义的结果",
            "排入队列",
            "尚未应用",
            "成功代表已提交还是已生效，要按协议约定。"
          ],
          [
            "到达生效点",
            "可通知状态",
            "事件已消费",
            "应用新周期",
            "采样任务拥有配置状态。"
          ]
        ]
      },
      "25": {
        "kind": "flow",
        "labels": [
          "异常栈帧",
          "固件镜像",
          "推断"
        ],
        "frames": [
          [
            "保存现场",
            "PC / LR / 故障寄存器",
            "待核对",
            "先保留信息",
            "复位可能清掉当前现场。"
          ],
          [
            "定位指令",
            "取保存的 PC",
            "匹配版本 ELF 和反汇编",
            "找到访问或跳转",
            "若地址不精确，继续看故障类型和前序操作。"
          ],
          [
            "核对地址",
            "查看目标寄存器",
            "查 map 和栈边界",
            "缩小疑点",
            "结合地址有效位寻找根因。"
          ]
        ]
      },
      "26": {
        "kind": "flow",
        "labels": [
          "复位前证据",
          "复位来源",
          "上电检查"
        ],
        "frames": [
          [
            "运行异常",
            "记录关键任务进度",
            "候选：软件 / 供电 / 看门狗",
            "等待重启",
            "只有重新出现启动日志还分不出原因。"
          ],
          [
            "复位发生",
            "保留捕获现场",
            "复位标志被置位",
            "启动早期读取",
            "标志处理方式按芯片手册。"
          ],
          [
            "关联时间",
            "波形与事件时间戳",
            "清除已读取标志",
            "结合数据判断",
            "电源跌落和任务卡死要用不同证据。"
          ]
        ]
      },
      "27": {
        "kind": "flow",
        "labels": [
          "线上帧",
          "搬运或 FIFO",
          "协议解析"
        ],
        "frames": [
          [
            "现场基线",
            "10、11、12",
            "溢出计数 0",
            "校验失败计数 0",
            "先给各段建立可关联的序号。"
          ],
          [
            "出问题",
            "线上仍是 10、11、12",
            "FIFO 满计数 +1",
            "只收到 10、12",
            "缺失点已经在解析之前。"
          ],
          [
            "调整后复测",
            "同样输入速率",
            "满计数不增加",
            "序号连续",
            "用相同负载验证修复。"
          ]
        ]
      },
      "28": {
        "kind": "memory",
        "labels": [
          "旧区 A",
          "新区 B",
          "重启选择"
        ],
        "frames": [
          [
            "开始更新",
            "有效记录 v7",
            "开始写 v8",
            "v7",
            "写新页时保留旧页。"
          ],
          [
            "中途断电",
            "v7 完整",
            "v8 没有提交标志",
            "仍用 v7",
            "写了一部分内容不能当作有效记录。"
          ],
          [
            "完成提交",
            "v7 可保留或回收",
            "已校验并提交 v8",
            "改用 v8",
            "只有完整且已提交的记录可被选中。"
          ]
        ]
      },
      "29": {
        "kind": "flow",
        "labels": [
          "事件 1",
          "事件 2",
          "灯状态"
        ],
        "frames": [
          [
            "起点",
            "待输入",
            "待输入",
            "灭",
            "把事件按入队顺序交给同一任务。"
          ],
          [
            "按键在前",
            "翻转：灭 → 亮",
            "远程关闭",
            "最终灭",
            "显式关灯覆盖先前的打开。"
          ],
          [
            "远程在前",
            "远程关闭：仍灭",
            "按键翻转",
            "最终亮",
            "同样的事件交换顺序就可能改变结果。"
          ]
        ]
      },
      "30": {
        "kind": "lane",
        "labels": [
          "睡眠阶段",
          "唤醒阶段",
          "平均电流"
        ],
        "frames": [
          [
            "测量基线",
            "长时间小电流",
            "周期性峰值",
            "按面积求平均",
            "峰值和持续时间都要记下来。"
          ],
          [
            "找出周期工作",
            "休眠被频繁打断",
            "唤醒后有日志或传感处理",
            "平均值升高",
            "低休眠电流并不意味着整体低功耗。"
          ],
          [
            "同场景复测",
            "延长睡眠占比",
            "缩短活跃时间",
            "与原方案比较",
            "还需要检查响应延迟和数据完整性。"
          ]
        ]
      },
      "31": {
        "kind": "memory",
        "labels": [
          "进程地址空间",
          "线程 A",
          "线程 B"
        ],
        "frames": [
          [
            "共同地址空间",
            "代码、堆、全局数据",
            "自己的栈与寄存器",
            "自己的栈与寄存器",
            "两个线程都使用同一套地址映射。"
          ],
          [
            "A 传出栈对象地址",
            "共享映射允许访问",
            "局部对象有效",
            "收到指针",
            "线程拥有各自的栈，并不表示另一线程绝对无法访问。"
          ],
          [
            "A 返回",
            "映射通常还在",
            "对象生命周期已结束",
            "指针不能再用",
            "对象有效期决定跨线程访问是否安全。"
          ]
        ]
      },
      "32": {
        "kind": "memory",
        "labels": [
          "目标缓冲区",
          "本次读取",
          "累积长度"
        ],
        "frames": [
          [
            "发起请求",
            "空",
            "请求 8 B",
            "0 B",
            "缓冲区已有 8 字节的容量。"
          ],
          [
            "第一次返回",
            "abc …",
            "实际取得 3 B",
            "3 B",
            "用返回值推进写入位置。"
          ],
          [
            "第二次返回",
            "abcdefgh",
            "从偏移 3 取得 5 B",
            "8 B",
            "此时才有完整的应用消息。"
          ]
        ]
      },
      "33": {
        "kind": "lane",
        "labels": [
          "队列",
          "线程 A",
          "线程 B"
        ],
        "frames": [
          [
            "双方等待",
            "空",
            "等待",
            "等待",
            "两个消费者按相同条件等待。"
          ],
          [
            "到达一项",
            "1 项",
            "拿锁取走",
            "被唤醒后等待锁",
            "B 收到唤醒但还没获得锁。"
          ],
          [
            "B 拿锁",
            "空",
            "处理数据",
            "重新检查后继续等待",
            "用 while 重查共享条件可以避免误取。"
          ]
        ]
      },
      "34": {
        "kind": "flow",
        "labels": [
          "引导",
          "内核",
          "用户态"
        ],
        "frames": [
          [
            "上电",
            "Boot ROM → 引导程序",
            "未加载",
            "未启动",
            "先从选定启动介质取得下一阶段代码。"
          ],
          [
            "引导交接",
            "加载内核与设备树",
            "初始化驱动并准备根文件系统",
            "未启动",
            "串口日志停在哪一步就先定位哪一层。"
          ],
          [
            "启动用户态",
            "交接完毕",
            "根文件系统准备好",
            "PID 1 启动",
            "应用程序需要等用户态环境建立。"
          ]
        ]
      },
      "35": {
        "kind": "flow",
        "labels": [
          "硬件描述",
          "驱动匹配",
          "初始化"
        ],
        "frames": [
          [
            "找到 I²C 节点",
            "reg 七位地址",
            "等待匹配",
            "未执行",
            "reg 的含义由父总线和绑定决定。"
          ],
          [
            "根据类型匹配",
            "compatible",
            "对应驱动",
            "开始 probe",
            "兼容字符串提供硬件类型。"
          ],
          [
            "申请资源",
            "interrupts 描述中断",
            "绑定成功",
            "申请 IRQ、识别设备",
            "节点写对还需要实际硬件和资源可用。"
          ]
        ]
      },
      "36": {
        "kind": "flow",
        "labels": [
          "设备",
          "匹配",
          "资源"
        ],
        "frames": [
          [
            "没有绑定",
            "已枚举或尚未枚举",
            "未匹配",
            "未探测",
            "先查设备是否出现，再看驱动注册。"
          ],
          [
            "依赖未就绪",
            "存在",
            "probe 已进入",
            "时钟等待",
            "这与兼容串不匹配不同。"
          ],
          [
            "依赖就绪",
            "存在",
            "重新探测",
            "申请成功",
            "确认日志记录的是哪次 probe。"
          ]
        ]
      },
      "37": {
        "kind": "lane",
        "labels": [
          "接收缓冲区",
          "LT",
          "ET"
        ],
        "frames": [
          [
            "数据抵达",
            "8 B",
            "报告就绪",
            "就绪变化",
            "两种模式都有此次通知。"
          ],
          [
            "应用仅读一次",
            "剩余 5 B",
            "仍会报告可读",
            "可能没有新通知",
            "ET 的事件处理常持续到 EAGAIN。"
          ],
          [
            "读取完",
            "0 B",
            "不再可读",
            "等待下一次变化",
            "非阻塞读使这一循环能正常结束。"
          ]
        ]
      },
      "38": {
        "kind": "flow",
        "labels": [
          "ELF",
          "目标根文件系统",
          "应用"
        ],
        "frames": [
          [
            "检查架构",
            "例如 AArch64",
            "确认系统支持 ABI",
            "尚未运行",
            "宿主机编译成功只说明生成了文件。"
          ],
          [
            "检查解释器",
            "记录的动态加载器路径",
            "检查路径存在",
            "仍未进入 main",
            "缺失解释器时，即使文件存在也可能报找不到。"
          ],
          [
            "检查共享库",
            "查看依赖和符号",
            "确认匹配",
            "到达 main",
            "使用与目标镜像匹配的 sysroot。"
          ]
        ]
      },
      "39": {
        "kind": "memory",
        "labels": [
          "映射观察",
          "活对象",
          "下一步"
        ],
        "frames": [
          [
            "基线",
            "RSS、PSS、匿名页",
            "记录数量",
            "固定重现负载",
            "单个 RSS 值不足以确认泄漏。"
          ],
          [
            "重复操作后",
            "RSS 较高",
            "若活对象回到基线",
            "查分配器保留",
            "释放内存可能先进入分配器缓存。"
          ],
          [
            "增长持续",
            "私有匿名页也增长",
            "活对象持续增加",
            "追踪分配栈和释放路径",
            "需要找出失去释放路径的对象。"
          ]
        ]
      },
      "40": {
        "kind": "lane",
        "labels": [
          "CPU 用量",
          "线程回溯",
          "排查"
        ],
        "frames": [
          [
            "程序停滞",
            "未知",
            "抓全部线程",
            "先确定是否仍在执行",
            "只看界面卡住无法判断。"
          ],
          [
            "CPU 高",
            "持续占一核",
            "同一段指令频繁出现",
            "查忙循环",
            "循环可能一直处理同一个状态。"
          ],
          [
            "CPU 低",
            "大部分时间未运行",
            "阻塞读取或锁等待",
            "找资源提供方或持锁者",
            "确认依赖是否最终能解除。"
          ]
        ]
      },
      "41": {
        "kind": "flow",
        "labels": [
          "Linux 主机",
          "CAN 总线",
          "MCU"
        ],
        "frames": [
          [
            "发送",
            "应用 → can0",
            "控制器等待仲裁",
            "等待接收",
            "Linux 将 CAN 控制器注册为网络接口。"
          ],
          [
            "传输",
            "发送帧",
            "收发器驱动差分总线",
            "控制器收帧",
            "两端必须匹配实际位时序。"
          ],
          [
            "读取",
            "可观察帧与错误状态",
            "完成传输",
            "从 FIFO 交给任务",
            "虚拟 CAN 适合测试应用，真实电气行为要上板。"
          ]
        ]
      },
      "42": {
        "kind": "memory",
        "labels": [
          "Flash 配置",
          "RAM 运行副本",
          "设备"
        ],
        "frames": [
          [
            "启动",
            "采样周期 100 ms",
            "从 Flash 加载 100 ms",
            "按 100 ms 运行",
            "Flash 断电保持，RAM 运行时频繁读写。"
          ],
          [
            "运行时修改",
            "仍是 100 ms",
            "改为 200 ms",
            "按 200 ms 运行",
            "只改 RAM 不会自动保存。"
          ],
          [
            "未保存就重启",
            "100 ms",
            "重新加载 100 ms",
            "恢复旧设置",
            "持久化要在应用确认保存后写入 Flash。"
          ]
        ]
      },
      "43": {
        "kind": "memory",
        "labels": [
          "Flash 位",
          "要求",
          "动作"
        ],
        "frames": [
          [
            "擦除完成",
            "1111",
            "写 1010",
            "可清除对应位",
            "这里只用四位画典型 NOR Flash。"
          ],
          [
            "首次编程",
            "1010",
            "写 1110",
            "需要把一个 0 改回 1",
            "具体还受编程粒度和器件限制。"
          ],
          [
            "需要恢复 1",
            "先擦除所在单元",
            "1111",
            "按要求重写数据",
            "同一页其他数据也要在擦除前处理好。"
          ]
        ]
      },
      "44": {
        "kind": "memory",
        "labels": [
          "片内 SRAM",
          "外部 DDR",
          "用途"
        ],
        "frames": [
          [
            "刚复位",
            "可用或由早期启动准备",
            "未训练",
            "运行小段引导程序",
            "SRAM 不需要周期刷新。"
          ],
          [
            "初始化内存",
            "暂存初始化状态",
            "配置时序与训练",
            "建立大容量主内存",
            "DDR 是需要刷新的一类 DRAM。"
          ],
          [
            "初始化完成",
            "继续作临时存储",
            "可加载内核和大数据",
            "跳转下一阶段",
            "两者通常都不保留掉电前的数据。"
          ]
        ]
      },
      "45": {
        "kind": "memory",
        "labels": [
          "空闲块 1",
          "空闲块 2",
          "空闲块 3"
        ],
        "frames": [
          [
            "已被占用的块隔开",
            "4 B",
            "4 B",
            "4 B",
            "总空闲 12 B。"
          ],
          [
            "请求 8 B",
            "最大 4 B",
            "最大 4 B",
            "最大 4 B",
            "没有连续的 8 B，属于外部碎片。"
          ],
          [
            "释放中间占用块",
            "相邻空闲可合并",
            "连成更大连续区",
            "随分配器合并策略",
            "观察最大空闲块和可用总量。"
          ]
        ]
      },
      "46": {
        "kind": "flow",
        "labels": [
          "生产者",
          "队列",
          "消费者"
        ],
        "frames": [
          [
            "申请一个固定块",
            "持有句柄",
            "尚未入队",
            "等待",
            "池容量和块大小都有上限。"
          ],
          [
            "成功提交",
            "移交所有权",
            "保存句柄",
            "下一步取出",
            "发送失败时，生产者仍然负责归还。"
          ],
          [
            "处理完成",
            "不再访问",
            "已出队",
            "归还块",
            "交接规则比从哪里申请更重要。"
          ]
        ]
      },
      "47": {
        "kind": "memory",
        "labels": [
          "虚拟地址",
          "物理页面",
          "RSS"
        ],
        "frames": [
          [
            "申请大缓冲区",
            "范围可能已建立",
            "部分页面仍未分配",
            "可能几乎未变",
            "实际行为受分配器与系统策略影响。"
          ],
          [
            "写入第 1 页",
            "地址有效",
            "缺页后提供物理页",
            "开始增加",
            "第一次接触时才可能驻留。"
          ],
          [
            "逐页写入",
            "仍是同一映射范围",
            "更多页面驻留",
            "继续增加",
            "虚拟大小与实际驻留描述不同指标。"
          ]
        ]
      },
      "48": {
        "kind": "flow",
        "labels": [
          "虚拟地址",
          "地址转换",
          "结果"
        ],
        "frames": [
          [
            "TLB 命中",
            "提出访问",
            "读缓存映射",
            "直接访问物理页",
            "TLB 用于加速地址转换。"
          ],
          [
            "TLB 未命中",
            "提出访问",
            "查页表且条目有效",
            "完成转换",
            "TLB 未命中不等于缺页。"
          ],
          [
            "页表无可用映射",
            "提出访问",
            "触发缺页或权限异常",
            "由内核处理",
            "按需分配或拒绝访问取决于地址与权限。"
          ]
        ]
      },
      "49": {
        "kind": "lane",
        "labels": [
          "CAN 节点 A",
          "CAN 节点 B",
          "总线"
        ],
        "frames": [
          [
            "起始位",
            "显性",
            "显性",
            "显性",
            "两个发送者同步开始。"
          ],
          [
            "仲裁位相同",
            "0",
            "0",
            "0",
            "双方都继续。"
          ],
          [
            "首个不同位",
            "0 显性，继续",
            "1 隐性，退出",
            "0",
            "显性位覆盖隐性位，胜出帧继续发送。"
          ]
        ]
      },
      "50": {
        "kind": "memory",
        "labels": [
          "干线左端",
          "干线",
          "干线右端"
        ],
        "frames": [
          [
            "两端终止",
            "120 Ω",
            "差分双绞线",
            "120 Ω",
            "匹配干线阻抗，降低反射。"
          ],
          [
            "断电测量",
            "120 Ω",
            "两端并联约 60 Ω",
            "120 Ω",
            "该读数假设没有显著的并联负载。"
          ],
          [
            "少一个终端",
            "120 Ω",
            "约 120 Ω",
            "开路",
            "进一步结合实际拓扑和波形确认。"
          ]
        ]
      },
      "51": {
        "kind": "lane",
        "labels": [
          "发送设备 A",
          "目标设备 B",
          "旁路设备 C"
        ],
        "frames": [
          [
            "命令上总线",
            "发送命令",
            "可能尚未执行",
            "可正确接收",
            "CAN 链路面向总线节点。"
          ],
          [
            "ACK 槽",
            "看见显性 ACK",
            "可能未参与",
            "可参与应答",
            "应答只说明至少一个节点正确接收。"
          ],
          [
            "业务确认",
            "等待结果帧",
            "执行并回执",
            "无关",
            "用目标应用的结果帧确认动作。"
          ]
        ]
      },
      "52": {
        "kind": "lane",
        "labels": [
          "控制器",
          "错误证据",
          "上层操作"
        ],
        "frames": [
          [
            "正常通信",
            "错误主动",
            "偶发错误计数",
            "记录趋势",
            "单次错误并不必然进入 Bus-Off。"
          ],
          [
            "错误持续",
            "错误被动等状态",
            "计数累积",
            "检查位时序和终端",
            "根据控制器状态与错误类型定位。"
          ],
          [
            "退出总线",
            "Bus-Off",
            "停止正常收发",
            "诊断并限频恢复",
            "持续故障不应反复无条件重启。"
          ]
        ]
      },
      "53": {
        "kind": "memory",
        "labels": [
          "仲裁速率",
          "数据阶段",
          "最大载荷"
        ],
        "frames": [
          [
            "经典 CAN",
            "名义位速率",
            "无数据段提速",
            "最多 8 B",
            "用于经典 CAN 帧。"
          ],
          [
            "CAN FD，无 BRS",
            "名义位速率",
            "不切换速率",
            "最多 64 B",
            "可使用更大载荷。"
          ],
          [
            "CAN FD，有 BRS",
            "名义位速率",
            "数据阶段可更快",
            "最多 64 B",
            "发送前仍要确认总线兼容性。"
          ]
        ]
      },
      "54": {
        "kind": "flow",
        "labels": [
          "报文层",
          "串口",
          "电气接口"
        ],
        "frames": [
          [
            "生成请求",
            "Modbus 地址和功能码",
            "待送出",
            "RS-485 空闲",
            "协议决定消息字段。"
          ],
          [
            "发送",
            "已成帧字节",
            "最后一个停止位仍在移位",
            "DE 保持有效",
            "DMA 完成可能早于引脚发送结束。"
          ],
          [
            "等待响应",
            "准备解码回复",
            "发送真正结束",
            "撤销 DE 后接收",
            "按硬件要求切换收发方向。"
          ]
        ]
      },
      "55": {
        "kind": "lane",
        "labels": [
          "帧 A",
          "间隔",
          "帧 B"
        ],
        "frames": [
          [
            "低速示例",
            "地址、功能、数据、CRC",
            "开始计时",
            "未到",
            "9600 baud、11 位字符约 1.146 ms。"
          ],
          [
            "仅停 1 ms",
            "仍是原序列",
            "约 0.87 字符",
            "新字节",
            "未达到帧间静默阈值。"
          ],
          [
            "停约 4.1 ms",
            "上一帧已结束",
            "超过 3.5 字符",
            "可开始新帧",
            "按实际串口配置换算。"
          ]
        ]
      },
      "56": {
        "kind": "memory",
        "labels": [
          "手册描述",
          "功能码",
          "PDU 偏移"
        ],
        "frames": [
          [
            "首个保持寄存器",
            "40001",
            "03",
            "0",
            "示例使用传统 4xxxx 编号。"
          ],
          [
            "下一个寄存器",
            "40002",
            "03",
            "1",
            "报文里填写偏移，不填完整显示编号。"
          ],
          [
            "换其他设备",
            "读取地址基准说明",
            "确认寄存器区",
            "按文档换算",
            "有些手册已经直接列 0 基偏移。"
          ]
        ]
      },
      "57": {
        "kind": "flow",
        "labels": [
          "TCP 输入",
          "缓冲区",
          "解析器"
        ],
        "frames": [
          [
            "收到前半段",
            "MBAP 的部分字节",
            "缓存已有数据",
            "等长度字段",
            "一次 read 不保证够一个头。"
          ],
          [
            "读到长度",
            "剩余 MBAP 加部分 PDU",
            "出现有效长度",
            "等完整消息",
            "根据长度确定本条 ADU 需要多少字节。"
          ],
          [
            "读齐后",
            "可能还有下条头",
            "消费本条所需字节",
            "继续检查余量",
            "同次读取可以含多条记录。"
          ]
        ]
      },
      "58": {
        "kind": "memory",
        "labels": [
          "寄存器 A",
          "寄存器 B",
          "32 位编码"
        ],
        "frames": [
          [
            "原始读取",
            "0x1234",
            "0x5678",
            "待组合",
            "先看两次 16 位值是否正确。"
          ],
          [
            "高字在前",
            "高 16 位",
            "低 16 位",
            "0x12345678",
            "按 A 再 B 拼接。"
          ],
          [
            "低字在前",
            "低 16 位",
            "高 16 位",
            "0x56781234",
            "设备手册约定不同会改变解释。"
          ]
        ]
      },
      "59": {
        "kind": "lane",
        "labels": [
          "需求",
          "输送方式",
          "应用责任"
        ],
        "frames": [
          [
            "控制命令",
            "按序可靠传输",
            "TCP 字节流",
            "定义执行回执",
            "传输成功和动作完成需要分别确认。"
          ],
          [
            "周期遥测",
            "允许丢旧样本",
            "UDP 数据报",
            "加序号并决定是否跳过",
            "保留报文边界，不保证一定到达。"
          ],
          [
            "重复控制",
            "收到回应前可能重试",
            "取决于重试策略",
            "处理重复请求",
            "端到端业务需要自己的语义。"
          ]
        ]
      },
      "60": {
        "kind": "lane",
        "labels": [
          "客户端 A",
          "链路",
          "服务端 B"
        ],
        "frames": [
          [
            "第一次",
            "发送序号 x",
            "SYN x",
            "准备同步",
            "客户端提出初始序列号。"
          ],
          [
            "第二次",
            "收到服务端序号",
            "SYN y + ACK x+1",
            "确认 x 并提出 y",
            "服务端确认收到客户端 SYN。"
          ],
          [
            "第三次",
            "确认 y",
            "ACK y+1",
            "进入已建立",
            "双方确认各自的初始序号。"
          ]
        ]
      },
      "61": {
        "kind": "memory",
        "labels": [
          "接收缓冲",
          "已完成消息",
          "动作"
        ],
        "frames": [
          [
            "源数据",
            "[3][abc][2][de]",
            "无",
            "发送两条有长度的消息",
            "TCP 提供的是连续字节。"
          ],
          [
            "第一次 read",
            "[3][a]",
            "无",
            "等待剩余 2 字节",
            "长度字段可用但载荷不完整。"
          ],
          [
            "第二次 read",
            "[3][abc][2][de]",
            "abc / de",
            "连续解出两条消息",
            "剩余数据继续解析，不直接丢弃。"
          ]
        ]
      },
      "62": {
        "kind": "flow",
        "labels": [
          "设备 IP",
          "下一跳",
          "远端"
        ],
        "frames": [
          [
            "目标直连",
            "判断前缀匹配",
            "解析目标 MAC",
            "直接交付",
            "ARP 询问的是本地链路上的目标。"
          ],
          [
            "目标跨网段",
            "使用默认路由",
            "解析网关 MAC",
            "后续路由",
            "目的 IP 仍是远端，首跳 MAC 指向网关。"
          ],
          [
            "网关不可达",
            "本机地址可能正确",
            "ARP 或链路失败",
            "无法到达",
            "先查默认路由和首跳是否可用。"
          ]
        ]
      },
      "63": {
        "kind": "flow",
        "labels": [
          "入网配置",
          "名字查询",
          "连接服务"
        ],
        "frames": [
          [
            "刚接网线",
            "通过 DHCP 获取 IP 等参数",
            "未查询",
            "尚未连接",
            "DHCP 分配动态地址和其他配置。"
          ],
          [
            "得知域名",
            "地址与默认路由已有",
            "DNS 返回服务地址",
            "选取要连接的地址",
            "能到某个 IP 和能查询域名是两项检查。"
          ],
          [
            "发起连接",
            "地址继续按租约更新",
            "必要时重新解析",
            "连接业务端口",
            "链路恢复时同样要验证配置。"
          ]
        ]
      },
      "64": {
        "kind": "lane",
        "labels": [
          "本机",
          "抓包",
          "下一步"
        ],
        "frames": [
          [
            "成功 ping",
            "ICMP 可达",
            "有回显响应",
            "检查 TCP 端口",
            "ICMP 成功只证实相应探测可达。"
          ],
          [
            "连接无响应",
            "应用超时",
            "SYN 重试",
            "比较两端抓包",
            "确认 SYN 在哪里不再可见。"
          ],
          [
            "连接被拒绝",
            "应用收到错误",
            "观察到 RST",
            "核对监听与策略",
            "握手成功后出问题才看业务协议。"
          ]
        ]
      },
      "65": {
        "kind": "flow",
        "labels": [
          "应用",
          "内核",
          "调度"
        ],
        "frames": [
          [
            "发起 syscall",
            "当前线程执行",
            "从受控入口进入内核",
            "可继续当前线程",
            "进入内核并不要求切换任务。"
          ],
          [
            "已有数据",
            "等待返回",
            "直接复制或处理",
            "仍运行当前线程",
            "这次调用可以很快结束。"
          ],
          [
            "数据未就绪",
            "线程阻塞",
            "建立等待关系",
            "调度其他就绪线程",
            "只有发生等待或满足其他调度条件才需要切换。"
          ]
        ]
      },
      "66": {
        "kind": "memory",
        "labels": [
          "线程 A",
          "调度器",
          "线程 B"
        ],
        "frames": [
          [
            "A 运行",
            "寄存器与 SP_A",
            "等待切换",
            "现场此前已保存",
            "每个线程都有自己的执行状态。"
          ],
          [
            "开始切换",
            "保存 PC、SP 和必要寄存器",
            "选择 B",
            "准备恢复 SP_B",
            "同一进程的线程可共享页表。"
          ],
          [
            "继续运行",
            "暂不运行",
            "切换完成",
            "从 B 的位置继续",
            "换到不同进程还可能改变地址空间上下文。"
          ]
        ]
      },
      "67": {
        "kind": "lane",
        "labels": [
          "父进程",
          "子进程",
          "内核"
        ],
        "frames": [
          [
            "子先退出",
            "继续运行，尚未回收",
            "退出",
            "保留退出信息",
            "形成僵尸进程。"
          ],
          [
            "父进程回收",
            "取得退出状态",
            "已不执行",
            "释放残余记录",
            "等待接口拿走退出信息。"
          ],
          [
            "父先退出",
            "已退出",
            "仍在运行",
            "重新托管给适当进程",
            "这时子进程称为孤儿。"
          ]
        ]
      },
      "68": {
        "kind": "flow",
        "labels": [
          "数据形态",
          "IPC 机制",
          "附带约定"
        ],
        "frames": [
          [
            "连续本机数据",
            "字节流",
            "管道",
            "双方自己定消息边界",
            "少量控制数据也可按协议分帧。"
          ],
          [
            "独立消息",
            "有长度和类型",
            "消息队列",
            "约定优先级和满载",
            "保留消息边界。"
          ],
          [
            "高频大数据",
            "共享缓冲区",
            "共享内存",
            "同步与所有权",
            "进程地址不同，宜在共享区用偏移。"
          ]
        ]
      },
      "69": {
        "kind": "lane",
        "labels": [
          "线程 A",
          "线程 B",
          "依赖"
        ],
        "frames": [
          [
            "开始",
            "拿锁 1",
            "拿锁 2",
            "各持一个",
            "锁获取顺序不同。"
          ],
          [
            "都想继续",
            "等锁 2",
            "等锁 1",
            "形成环",
            "任何一方都不能自己解除依赖。"
          ],
          [
            "统一顺序",
            "先锁 1 后锁 2",
            "也先锁 1",
            "环被破坏",
            "统一顺序比等死锁后超时更直接。"
          ]
        ]
      },
      "70": {
        "kind": "lane",
        "labels": [
          "任务",
          "本地 ISR",
          "锁"
        ],
        "frames": [
          [
            "任务执行",
            "获取锁",
            "尚未发生",
            "已占用",
            "任务需要一小段独占访问。"
          ],
          [
            "中断插入",
            "暂停，无法解锁",
            "自旋等同一把锁",
            "仍由任务持有",
            "本地 ISR 自旋可能使任务永远无法恢复。"
          ],
          [
            "平台保护",
            "按上下文获取锁",
            "相关 IRQ 被合理屏蔽",
            "可正常释放",
            "只屏蔽确实共享该锁的执行路径所需范围。"
          ]
        ]
      },
      "71": {
        "kind": "lane",
        "labels": [
          "时刻",
          "任务",
          "截止时间"
        ],
        "frames": [
          [
            "释放",
            "0 ms",
            "就绪",
            "10 ms 内完成",
            "实时系统要看单次最坏耗时。"
          ],
          [
            "资源被占",
            "0–15 ms",
            "等待长临界区",
            "10 ms 已错过",
            "即使任务自己只运行 1 ms 也会失约。"
          ],
          [
            "最终完成",
            "16 ms",
            "执行 1 ms 后完成",
            "晚了 6 ms",
            "需要分析阻塞时间、执行时间和调度延迟。"
          ]
        ]
      }
    }
  }
};
