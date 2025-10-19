// ==UserScript==
// @name         bilibili-zimu-get
// @namespace    https://docs.scriptcat.org/
// @version      0.1.0
// @description  抓取 Bilibili 视频中的字幕内容
// @author       Jiezcode
// @match        https://www.bilibili.com/*
// @icon         https://www.bilibili.com/favicon.ico
// @grant        none
// ==/UserScript==


(function () {

    // ---------- 工具函数 ----------
    function extractBVID(url) {
        // 匹配 /video/ 后面紧跟的 BV号，直到 ? 或 / 结束
        const match = url.match(/\/video\/(BV\w+)(?:[/?]|$)/);
        return match ? match[1] : null;
    }


    // ---------- 配置 ----------
    const DEFAULT_SERVER = 'http://127.0.0.1:3000/subtitles'; // 默认本地测试地址，可修改

    // ---------- 创建可拖动容器 ----------
    const buttonContainer = document.createElement('div');
    buttonContainer.style.position = 'fixed';
    buttonContainer.style.left = '20px'; // 默认左侧 20px
    buttonContainer.style.top = '20px';
    buttonContainer.style.zIndex = '9999';
    buttonContainer.style.backgroundColor = '#2d2d2d';
    buttonContainer.style.borderRadius = '8px';
    buttonContainer.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.3)';
    buttonContainer.style.padding = '10px';
    buttonContainer.style.display = 'flex';
    buttonContainer.style.flexDirection = 'column';
    buttonContainer.style.gap = '8px';
    buttonContainer.style.cursor = 'grab';
    buttonContainer.style.minWidth = '260px';
    document.body.appendChild(buttonContainer);

    // 顶部按钮行
    const topRow = document.createElement('div');
    topRow.style.display = 'flex';
    topRow.style.gap = '8px';
    buttonContainer.appendChild(topRow);

    // 创建显示框（用于显示字幕文本）
    const displayBox = document.createElement('div');
    displayBox.style.width = '300px';
    displayBox.style.maxHeight = '220px';
    displayBox.style.overflowY = 'auto';
    displayBox.style.padding = '8px';
    displayBox.style.backgroundColor = '#1e1e1e';
    displayBox.style.color = '#ffffff';
    displayBox.style.borderRadius = '6px';
    displayBox.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)';
    displayBox.style.display = 'none';
    displayBox.style.whiteSpace = 'pre-wrap';
    buttonContainer.appendChild(displayBox);

    // ---------- 按钮：获取内容 / 显示切换 / 复制 ----------
    const getContentButton = document.createElement('button');
    getContentButton.innerText = '获取内容';
    styleBtn(getContentButton);
    topRow.appendChild(getContentButton);

    const toggleButton = document.createElement('button');
    toggleButton.innerText = '显示/隐藏';
    styleBtn(toggleButton);
    topRow.appendChild(toggleButton);

    const copyButton = document.createElement('button');
    copyButton.innerText = '复制';
    styleBtn(copyButton);
    topRow.appendChild(copyButton);

    // ---------- 网络相关 UI ----------
    const netRow = document.createElement('div');
    netRow.style.display = 'flex';
    netRow.style.gap = '6px';
    netRow.style.alignItems = 'center';
    buttonContainer.appendChild(netRow);

    const serverInput = document.createElement('input');
    serverInput.type = 'text';
    serverInput.value = DEFAULT_SERVER;
    serverInput.style.flex = '1';
    serverInput.style.padding = '6px';
    serverInput.style.borderRadius = '4px';
    serverInput.style.border = '1px solid #3a3a3a';
    serverInput.style.background = '#121212';
    serverInput.style.color = '#fff';
    serverInput.title = '服务器 URL，例如 http://127.0.0.1:3000/subtitles';
    netRow.appendChild(serverInput);

    const sendButton = document.createElement('button');
    sendButton.innerText = '发送到服务器';
    styleBtn(sendButton);
    netRow.appendChild(sendButton);

    // 发送状态行
    const statusLine = document.createElement('div');
    statusLine.style.fontSize = '12px';
    statusLine.style.minHeight = '18px';
    statusLine.style.color = '#cfcfcf';
    buttonContainer.appendChild(statusLine);

    // ---------- 公共变量 ----------
    let lastZimuText = '';
    let currentPlayingTitle = null;
    let currentUrl = null;
    let currentBvId = null;


    // ---------- 页面加载后自动点击 AI 小助手（保留原有逻辑） ----------
    document.addEventListener('DOMContentLoaded', () => {
        const targetElement = document.querySelector('span.video-ai-assistant-info.video-toolbar-item-text');
        if (targetElement) {
            targetElement.click();
            console.log('AI小助手按钮已自动点击。');
        } else {
            console.log('没有找到 AI小助手 按钮。');
        }
    });

    // ---------- 按钮事件实现 ----------
    getContentButton.addEventListener('click', () => {
        // ---------- 视频信息 ----------
        
        // 1. 获取当前页面 URL 的 BV 号
        const url = window.location.href;
        currentUrl = url;

        const bvidMatch = url.match(/BV\w+/);
        if (!bvidMatch) throw new Error("未找到 BV 号");
        currentBvId = bvidMatch[0];

        const playingGifs = document.querySelectorAll('.playing-gif');

        playingGifs.forEach(gif => {
            // 判断是否显示
            const display = window.getComputedStyle(gif).display;
            if (display !== 'none') {
                // 找到同父级下的 title-txt
                const titleDiv = gif.parentElement.querySelector('.title-txt');
                if (titleDiv) {
                    currentPlayingTitle = titleDiv.textContent.trim();
                }
            }
        });

        console.log(currentPlayingTitle);

        const zimu = document.getElementsByClassName("_Parts_1iu0q_16")[0];
        if (!zimu) {
            displayBox.innerText = "没有找到 zimu（._Parts_1iu0q_16）";
            displayBox.style.display = 'block';
            lastZimuText = displayBox.innerText;
            return;
        }
        const zimu_list = zimu.getElementsByClassName("_Part_1iu0q_16");
        if (!zimu_list.length) {
            displayBox.innerText = "没有找到 zimu 列表（._Part_1iu0q_16）";
            displayBox.style.display = 'block';
            lastZimuText = displayBox.innerText;
            return;
        }
        let zimu_text = "";
        for (let i = 0; i < zimu_list.length; i++) {
            const time_ = zimu_list[i].getElementsByClassName("_Time_1iu0q_28");
            if (!time_.length) continue;
            const time = time_[0].innerText.trim();
            const text_span = zimu_list[i].getElementsByClassName("_Content_1iu0q_51");
            const text = text_span && text_span[0] ? text_span[0].innerText.trim() : '';
            zimu_text += time + ": " + text + "\n";
        }
        displayBox.innerText = zimu_text || "没有找到字幕内容";
        displayBox.style.display = 'block';
        lastZimuText = zimu_text;
        statusLine.innerText = `已获取 ${zimu_list.length} 条字幕（${(new Date()).toLocaleTimeString()}）`;
    });

    toggleButton.addEventListener('click', () => {
        displayBox.style.display = (displayBox.style.display === 'none') ? 'block' : 'none';
    });

    copyButton.addEventListener('click', () => {
        const prefix = `你是一个Notion软件使用专家，将下述我需要的内容以Notion笔记的格式输出，方便我拷贝到Notion里面作为笔记记录，要求美观简洁。
标题和列表之类的前面使用这种类似的图标🎮、🏛、🛠️、🔗、⚡、📦、📚、📝、✅ 、⚙️、🏷、🏊、🪂、🤖、👤、❌、🎶、🎇、🎵、🔗（包括但不限于上述图标）
标题之间用---分隔

要求：将视频内容整理成笔记，越详细越好，在不是准确性的同时尽可能通俗易懂，无论演讲内容是什么语言，笔记内容的主题语言一律为中文，除去哪些需要其他语种的词汇来指代某些物体时。
视频主讲人是：

演讲主题是：
演讲内容如下：`
        const fullText = prefix + '\n' + (displayBox.innerText || lastZimuText);
        navigator.clipboard.writeText(fullText)
            .then(() => {
                statusLine.innerText = '已复制到剪贴板';
            })
            .catch(err => {
                console.error('复制失败', err);
                statusLine.innerText = '复制失败：' + (err && err.message ? err.message : err);
            });
    });

    sendButton.addEventListener('click', async () => {
        const url = serverInput.value.trim();
        const payloadText = displayBox.innerText || lastZimuText;
        if (!payloadText) {
            statusLine.innerText = '没有可发送的字幕，请先点击【获取内容】';
            return;
        }
        if (!url) {
            statusLine.innerText = '服务器 URL 为空';
            return;
        }
        statusLine.innerText = '正在发送...';
        try {
            const resp = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    url: currentUrl,
                    bvid: currentBvId,
                    video_title: currentPlayingTitle,
                    subtitles: payloadText
                })
            });
            if (!resp.ok) {
                const txt = await resp.text().catch(() => '');
                statusLine.innerText = `发送失败：${resp.status} ${resp.statusText} ${txt ? ('- ' + txt) : ''}`;
            } else {
                statusLine.innerText = `发送成功：${resp.status} ${resp.statusText}`;
            }
        } catch (err) {
            console.error('发送错误', err);
            // 常见原因：网络错误或 CORS 限制
            statusLine.innerText = `发送错误：${err.message || err}. 若是 CORS，请在服务器端允许跨域。`;
        }
    });

    // 支持按 Enter 快速发送（当焦点在 serverInput 时）
    serverInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            sendButton.click();
        }
    });

    // ---------- 拖动功能（pointer 事件，支持鼠标与触摸） ----------
    let isDragging = false;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

    buttonContainer.addEventListener('pointerdown', (e) => {
        // 仅当点击容器空白或顶栏时触发拖动（避免在输入框或按钮内拖动）
        // 如果点的目标是输入或按钮，则不启动拖动
        const tag = (e.target && e.target.tagName) || '';
        if (['INPUT', 'BUTTON', 'TEXTAREA'].includes(tag)) return;
        isDragging = true;
        buttonContainer.setPointerCapture(e.pointerId);
        const rect = buttonContainer.getBoundingClientRect();
        dragOffsetX = e.clientX - rect.left;
        dragOffsetY = e.clientY - rect.top;
        buttonContainer.style.cursor = 'grabbing';
    });

    window.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        // 计算新的位置并限制在视口内
        const viewportW = window.innerWidth;
        const viewportH = window.innerHeight;
        const elW = buttonContainer.offsetWidth;
        const elH = buttonContainer.offsetHeight;
        let newLeft = e.clientX - dragOffsetX;
        let newTop = e.clientY - dragOffsetY;
        // 边界限制
        newLeft = Math.max(0, Math.min(newLeft, viewportW - elW));
        newTop = Math.max(0, Math.min(newTop, viewportH - elH));
        buttonContainer.style.left = `${newLeft}px`;
        buttonContainer.style.top = `${newTop}px`;
        // 清除 right/top 等与 left 冲突的属性（确保使用 left/top 定位）
        buttonContainer.style.right = 'auto';
    });

    window.addEventListener('pointerup', (e) => {
        if (!isDragging) return;
        isDragging = false;
        try { buttonContainer.releasePointerCapture(e.pointerId); } catch (err) { }
        buttonContainer.style.cursor = 'grab';
    });

    // ---------- 小工具：按钮样式函数 ----------
    function styleBtn(btn) {
        btn.style.padding = '6px 10px';
        btn.style.backgroundColor = '#0079f2';
        btn.style.color = '#ffffff';
        btn.style.border = 'none';
        btn.style.borderRadius = '4px';
        btn.style.cursor = 'pointer';
        btn.style.fontSize = '13px';
    }

    // ---------- 说明（状态提示） ----------
    statusLine.innerText = '就绪。默认服务器：' + DEFAULT_SERVER + '（可编辑）。若本地测试请确保本地服务能接收 POST 并允许 CORS）。';

})();
