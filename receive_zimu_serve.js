const http = require('http');
const fs = require('fs');
const path = require('path');
const { parseSubtitleString } = require('./utils');

require('dotenv').config();

// 从环境变量读取，并提供默认值
const DEFAULT_PORT = process.env.DEFAULT_PORT || 3000;
const DEFAULT_SCRIPT_PATH = process.env.DEFAULT_SCRIPT_PATH || './datas/zimu_scripts';
const DEFAULT_SCRIPT_GPT_TXT_PATH = process.env.DEFAULT_SCRIPT_GPT_TXT_PATH || './datas/zimu_gpt_txt';

const server = http.createServer((req, res) => {
    // 允许跨域（仅测试）
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // 预检请求（CORS）
    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    // 处理字幕上传请求
    if (req.method === 'POST' && req.url === '/subtitles') {
        let body = '';

        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                // 尝试解析 JSON
                const data = JSON.parse(body);

                // 生成文件路径（如 subtitles_20251019.json）
                let title = data.video_title || 'untitled';
                title = title.replace(/[\\/:*?"<>|]/g, '_'); // 防止文件名非法


                const filePath = path.join(DEFAULT_SCRIPT_PATH, `subtitles_${title}.json`);

                const gptTextPath = path.join(DEFAULT_SCRIPT_GPT_TXT_PATH, `subtitles_${title}.txt`);

                // 假设 data 是 JSON.parse(body) 结果
                const parsed = parseSubtitleString(data.subtitles || data.subtitlesText || '');
                if (parsed.errors && parsed.errors.length) {
                    console.warn('部分行解析失败：', parsed.errors.slice(0, 5));
                }

                // 将解析结果写入文件
                const saveObj = {
                    url: data.url,
                    bvid: data.bvid,
                    title: data.video_title,
                    lines: parsed.lines
                };
                fs.writeFileSync(filePath, JSON.stringify(saveObj, null, 2), 'utf8');
                fs.writeFileSync(gptTextPath, data.subtitles, 'utf8');

                console.log(`✅ 已保存字幕文件：${filePath}`);

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ ok: true, file: filePath }));
            } catch (err) {
                console.error('❌ JSON 解析或写入失败:', err);
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ ok: false, error: err.message }));
            }
        });
        return;
    }

    // 未匹配的路由
    res.writeHead(404);
    res.end();
});

server.listen(DEFAULT_PORT, () => console.log('🚀 Server listening on http://127.0.0.1:' + DEFAULT_PORT));
