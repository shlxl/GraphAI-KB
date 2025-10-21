
# GraphAI-KB: 个人知识库系统

GraphAI-KB 是一个轻量级的个人知识库管理工具。它能将你的 Markdown 笔记自动化处理，并以知识图谱的形式进行可视化展示。

## ✨ 功能

- **自动化笔记处理**: 自动从 `notes/` 文件夹读取所有 Markdown 文件。
- **内容提取**: 提取笔记的标题和正文，并进行清洗。
- **向量化存储**: (可选) 将笔记内容转换为向量，并使用 FAISS 进行高效相似度搜索。
- **知识图谱生成**: 提取笔记中的关键实体，并构建它们与笔记之间的关系图谱。
- **可视化**: 使用 D3.js 在网页上动态展示生成的知识图谱。

## 📂 项目结构

```
GraphAI-KB/
├── backend/                # Python 后端处理脚本
│   ├── 01_process_notes.py       # 1. 预处理笔记
│   ├── 02_create_vectorstore.py  # 2. 创建向量数据库
│   └── 03_create_graph.py        # 3. 创建知识图谱
├── frontend/               # 前端展示页面
│   ├── index.html              # 网页结构
│   └── main.js                 # D3.js 可视化脚本
├── notes/                  # 你的 Markdown 笔记存放处
│   └── example.md
├── output/                 # 生成的数据文件
│   ├── processed_notes.json    # 处理后的笔记数据
│   ├── notes.index             # FAISS 向量索引
│   ├── id_to_note.json         # 向量ID到笔记的映射
│   └── knowledge_graph.json    # 知识图谱数据
└── README.md
```

## 🚀 如何使用

### 1. 环境准备

确保你已经安装了 Python 3 和 Node.js (用于简单的本地服务器)。

安装所需的 Python 库：

```bash
# 安装核心库
pip install spacy sentence-transformers faiss-cpu numpy

# 下载 spaCy 的中文模型
python -m spacy download zh_core_web_sm
```

### 2. 添加你的笔记

将你的 Markdown 笔记文件 (`.md`) 放入 `notes/` 文件夹中。你可以参考 `notes/example.md` 的格式。

建议每个笔记文件都以一个一级标题 (`# 标题`) 开始，它将被作为笔记的正式标题。

### 3. 运行后端脚本

按顺序执行 `backend/` 目录下的 Python 脚本来处理数据。

```bash
# 切换到 backend 目录
cd backend

# 1. 处理笔记文件
python 01_process_notes.py

# 2. 创建向量数据库 (如果需要)
python 02_create_vectorstore.py

# 3. 创建知识图谱
python 03_create_graph.py

# 返回项目根目录
cd ..
```

执行完毕后，所有生成的数据文件都会保存在 `output/` 文件夹中。

### 4. 查看知识图谱

为了在本地浏览器中查看 `index.html`，你需要一个简单的本地服务器，因为浏览器有安全限制，不允许直接从本地文件系统加载 JSON 数据 (`fetch` API)。

最简单的方式是使用 Python 内置的 HTTP 服务器。

```bash
# 在项目根目录运行
# Python 3
python -m http.server 8000
```

然后，在你的浏览器中打开 `http://localhost:8000/frontend/`。

你将看到一个可交互的知识图谱，展示了你的笔记和它们包含的关键实体。

## 💡 定制与扩展

- **实体类型**: 你可以在 `03_create_graph.py` 中修改 `spacy` 实体识别的标签 (`ent.label_`) 来提取不同类型的实体。
- **前端样式**: `frontend/main.js` 和 `frontend/index.html` 中的样式和行为可以根据你的喜好进行修改。
- **数据源**: 你可以修改 `01_process_notes.py` 来支持不同的数据源，例如从 Notion 或 Obsidian 中导入。
