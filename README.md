# 🎓 香港高校申请与材料清单管家 (HK Application & Document Manager)

> 专为申请香港各大学（港前三、港前五及港八校）硕士/本科的同学们设计的**极简、轻量、高颜值、纯本地私密**申请项目与材料打勾待办清单管理工具。

![React](https://img.shields.io/badge/React-18-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-5.2-646CFF?logo=vite)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwind-css)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ 核心特性

- 🎯 **纯粹聚焦个人申请**：拒绝繁琐冗余，快速自主录入目标大学（HKU、CUHK、HKUST 等）、专业名称、官方项目网址与网申截止日期。
- ✅ **智能材料待办清单 (Todo Checklist)**：每个申请项目配有独立的材料打勾清单（成绩单、PS、CV、推荐信、作品集等），一键勾选完成与未完成，实时统计材料就绪百分比。
- ⚡ **秒级行内材料添加**：在卡片内直接输入材料名称并按 `Enter (回车)`，即可瞬间追加所需材料。
- 📑 **3 种视图模式自由切换**：
  - **紧凑折叠列表（默认）**：单行极简展示，一屏尽览 15+ 个项目，支持单项折叠展开与一键全部展开；
  - **左右分栏工作台**：左侧项目导航，右侧专注材料清单，联动高效；
  - **全景卡片平铺**：经典大卡片排版。
- 🔒 **100% 本地隐私存储**：所有数据自动持久化保存在浏览器本地存储（LocalStorage），无需联网数据库，数据完全归您所有。
- 💾 **一键 JSON 备份与恢复**：支持一键导出备份文件和随时导入，换电脑也能轻松恢复。
- 🖥️ **Windows 桌面快捷启动支持**：支持以独立 App 窗口模式运行（无地址栏干扰），并在关闭窗口时自动退出后台服务。

---

## 🚀 快速开始

### 1. 克隆或下载本项目
```bash
git clone https://github.com/your-username/hk-application-manager.git
cd hk-application-manager
```

### 2. 安装依赖
```bash
npm install
# 或使用 pnpm / yarn
```

### 3. 本地启动开发环境
```bash
npm run dev
```
打开浏览器访问: `http://localhost:3000/`

---

## 📦 构建与部署

### 构建静态生产文件
```bash
npm run build
```
构建产物将输出在 `dist/` 文件夹中，体积轻量（仅 ~200KB），可直接部署到任何静态托管平台：
- **GitHub Pages**
- **Vercel / Netlify / Cloudflare Pages**
- **个人轻量云服务器 Nginx**

### 本地独立桌面模式运行 (Windows)
```bash
npm run start
# 或直接双击 start-app.bat / start-app.vbs
```

---

## 📁 目录结构

```text
hk-application-manager/
├── index.html                   # HTML 入口
├── package.json                 # 依赖与脚本
├── vite.config.ts               # Vite 构建配置 (相对路径适配)
├── tsconfig.json                # TypeScript 配置
├── tailwind.config.js           # TailwindCSS 样式配置
├── postcss.config.js            # PostCSS 配置
├── .gitignore                   # Git 忽略文件规则
├── README.md                    # 项目说明文档
├── LICENSE                      # MIT 开源协议
├── scripts/
│   └── desktop-launcher.js      # 桌面独立窗口启动器 (带心跳自动退出看门狗)
├── start-app.bat                # Windows 批处理启动脚本
├── start-app.vbs                # Windows 无黑窗静默启动脚本
└── src/
    ├── main.tsx                 # React 应用主入口
    ├── App.tsx                  # 核心应用视图 (列表/分栏/卡片三视图 + 材料清单)
    ├── index.css                # 全局样式与动画
    ├── types/
    │   └── index.ts             # TypeScript 类型定义
    └── services/
        └── dataSyncService.ts   # 本地 LocalStorage CRUD 与备份服务
```

---

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源。欢迎 Star、Fork 与提 Issue 建议！
