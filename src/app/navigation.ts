import { Braces, Boxes, Briefcase, FolderGit2, Newspaper, NotebookPen, Route, Workflow } from 'lucide-react'

export const NAV_ITEMS = [
  { label: '面试沉淀', hash: '#interview', icon: Briefcase },
  { label: '复习笔记', hash: '#review', icon: NotebookPen },
  { label: '学习路线', hash: '#roadmap', icon: Route },
  { label: '技术栈', hash: '#technologies', icon: Boxes },
  { label: '框架 API', hash: '#apis', icon: Braces },
  { label: '项目证据', hash: '#projects', icon: FolderGit2 },
  { label: '工程模式', hash: '#patterns', icon: Workflow },
  { label: '技术新闻', hash: '#news', icon: Newspaper },
]
