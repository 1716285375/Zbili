function pad2(n) { return String(n).padStart(2, '0'); }

function normalizeToHHMMSS(parts) {
    // parts: {h,m,s} 或 {m,s}
    if (parts.h !== undefined) {
        return `${pad2(parts.h)}:${pad2(parts.m)}:${pad2(parts.s)}`;
    } else {
        return `00:${pad2(parts.m)}:${pad2(parts.s)}`;
    }
}

/**
 * 将原始字幕文本解析为 { lines: [{time, text}, ...], errors: [...] }
 * @param {string} raw - 原始多行字幕文本
 */
function parseSubtitleString(raw) {
    const lines = raw.split(/\r?\n/);
    const out = [];
    const errors = [];

    // 支持三种时间格式：
    // 1) HH:MM:SS 例如 00:01:30
    // 2) MM:SS    例如 01:30
    // 3) M:SS 或 0:05
    // 行通常形如 "00:05: 文本" 或 "01:30 文本" 等
    const re_hms = /^\s*(\d{1,2}):(\d{2}):(\d{2})\s*[:\-\s]*\s*(.*)$/; // hh:mm:ss ...
    const re_ms = /^\s*(\d{1,2}):(\d{2})\s*[:\-\s]*\s*(.*)$/;       // mm:ss ...
    for (let i = 0; i < lines.length; i++) {
        const rawLine = lines[i].trim();
        if (!rawLine) continue; // skip empty
        let m;
        if (m = rawLine.match(re_hms)) {
            const h = parseInt(m[1], 10);
            const mm = parseInt(m[2], 10);
            const ss = parseInt(m[3], 10);
            const text = m[4] || '';
            out.push({ time: normalizeToHHMMSS({ h, m: mm, s: ss }), text: text.trim() });
        } else if (m = rawLine.match(re_ms)) {
            const mm = parseInt(m[1], 10);
            const ss = parseInt(m[2], 10);
            const text = m[3] || '';
            // 转为 HH:MM:SS（小时置为 00）
            out.push({ time: normalizeToHHMMSS({ m: mm, s: ss }), text: text.trim() });
        } else {
            // 如果整行以时间后面没有冒号但时间和文本中间用空格分隔，也可能匹配不到
            // 记录错误以便人工检查
            errors.push({ index: i, line: rawLine });
        }
    }

    return { lines: out, errors };
}

export { parseSubtitleString };