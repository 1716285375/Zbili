# bilibili字幕下载器

## 介绍
这是一个用于辅助Bilibili网页版的AI小助手的字幕下载工具

![字幕下载插件](./docs/1.png)

## 功能
1. 获取AI小助手识别的视频字幕
2. 可以将字幕保存到本地文件

## 使用
### 环境需求
- 下载浏览器`脚本猫`(ScriptCat)插件, 请自行导航到**官网**[下载](https://docs.scriptcat.org/)
- 安装`Node.js`环境, 请自行搜索相关教程[下载](https://nodejs.org/zh-cn)
### 安装脚本
将上述环境依赖配置好之后，即可安装字幕下载器脚本
1. 打开`ScriptCat`插件, 点击`新建脚本` [+] 按钮
2. 粘贴`get_zimu_script_Script_Cat.js`中的代码到编辑器中
3. 按住 `Ctrl + S` 保存脚本
4. 打开你想观看的视频, 如[GDC24|中配|一个案例：什么时候你应该自研游戏引擎？——A Case for Making Your Own Engine](bilibili.com/video/BV1ad4bzQEGi/?spm_id_from=333.1007.tianma.8-2-24.click)
5. 点击AI小助手, 等待，直至其字幕生成完毕
6. 点击按钮`获取内容`, 此时即可获取字幕内容
7. 保存字幕文件到本地(可选)
```bash
# 克隆项目到本地
git clone https://github.com/yuanshen5/bilibili-zimu-downloader.git
# 进入项目目录
cd zimu-downloader

# 安装依赖
npm install
# 运行服务端脚本
node receive_zimu_serve.js
```