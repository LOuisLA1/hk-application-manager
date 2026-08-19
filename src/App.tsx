import React, { useState, useEffect } from 'react';
import { UniversityApplication, TodoMaterial } from './types';
import { 
  getApplications, 
  saveApplication, 
  deleteApplication, 
  toggleMaterial, 
  addMaterial, 
  deleteMaterial,
  exportBackupJSON,
  importBackupJSON 
} from './services/dataSyncService';
import { 
  GraduationCap, 
  Plus, 
  ExternalLink, 
  CheckCircle2, 
  Trash2, 
  Edit3, 
  Calendar, 
  Globe, 
  Download, 
  Upload, 
  Search, 
  X, 
  Check, 
  BookOpen, 
  ChevronDown, 
  ChevronRight, 
  LayoutList, 
  Columns, 
  LayoutGrid 
} from 'lucide-react';

const COMMON_HK_SCHOOLS = [
  '香港大学 (HKU)',
  '香港中文大学 (CUHK)',
  '香港科技大学 (HKUST)',
  '香港理工大学 (PolyU)',
  '香港城市大学 (CityU)',
  '香港浸会大学 (HKBU)',
  '岭南大学 (Lingnan)',
  '香港教育大学 (EdUHK)',
  '香港中文大学（深圳）',
  '香港科技大学（广州）',
  '香港都会大学 (HKMU)'
];

type ViewMode = 'compact' | 'split' | 'cards';

export function App() {
  const [apps, setApps] = useState<UniversityApplication[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // 视图模式：compact (紧凑折叠列表) | split (左右分栏) | cards (卡片视图)
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    return (localStorage.getItem('hk_study_view_mode') as ViewMode) || 'compact';
  });

  // 紧凑模式下已展开的项目 ID 集合
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // 左右分栏模式下当前选中的项目 ID
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

  // 弹窗状态
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<UniversityApplication | null>(null);

  // 表单状态
  const [formSchool, setFormSchool] = useState('');
  const [formMajor, setFormMajor] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [formDeadline, setFormDeadline] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formMaterialsText, setFormMaterialsText] = useState('');

  // 每一个卡片独立的行内材料添加输入状态
  const [inlineNewMaterial, setInlineNewMaterial] = useState<{ [appId: string]: string }>({});

  const reloadData = () => {
    const data = getApplications();
    setApps(data);
    if (data.length > 0 && !selectedAppId) {
      setSelectedAppId(data[0].id);
    }
  };

  useEffect(() => {
    reloadData();

    // 页面活跃心跳 (供桌面启动器检测页面关闭后自动关闭服务)
    const ping = () => { fetch('/api/heartbeat').catch(() => {}); };
    ping();
    const timer = setInterval(ping, 1500);

    return () => clearInterval(timer);
  }, []);

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    localStorage.setItem('hk_study_view_mode', mode);
  };

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleExpandAll = () => {
    if (expandedIds.size === apps.length) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(apps.map(a => a.id)));
    }
  };

  const handleOpenAddModal = () => {
    setEditingApp(null);
    setFormSchool('');
    setFormMajor('');
    setFormUrl('');
    setFormDeadline('');
    setFormNotes('');
    setFormMaterialsText(
      '本科中英文官方成绩单 (教务处盖章)\n在读证明 / 学位证与毕业证\n雅思 / 托福官方成绩单\n个人陈述 (Personal Statement / PS)\n个人英文简历 (CV)\n学术推荐信 2 封\n护照 / 通行证扫描件'
    );
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (app: UniversityApplication) => {
    setEditingApp(app);
    setFormSchool(app.schoolName);
    setFormMajor(app.majorName);
    setFormUrl(app.websiteUrl);
    setFormDeadline(app.deadline || '');
    setFormNotes(app.notes || '');
    setFormMaterialsText('');
    setIsModalOpen(true);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSchool.trim() || !formMajor.trim()) {
      alert('请填写学校名称和专业名称');
      return;
    }

    let initialMaterials: TodoMaterial[] = editingApp ? editingApp.materials : [];

    if (!editingApp && formMaterialsText.trim()) {
      const lines = formMaterialsText
        .split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 0);

      initialMaterials = lines.map(line => ({
        id: `mat_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name: line,
        isDone: false
      }));
    }

    const saved = saveApplication({
      id: editingApp?.id,
      schoolName: formSchool.trim(),
      majorName: formMajor.trim(),
      websiteUrl: formUrl.trim(),
      deadline: formDeadline.trim() || undefined,
      notes: formNotes.trim() || undefined,
      materials: initialMaterials
    });

    setIsModalOpen(false);
    reloadData();
    setSelectedAppId(saved.id);
  };

  const handleDeleteApp = (id: string, name: string) => {
    if (window.confirm(`确定删除「${name}」及其全部材料待办清单？`)) {
      deleteApplication(id);
      const remaining = apps.filter(a => a.id !== id);
      setApps(remaining);
      if (selectedAppId === id) {
        setSelectedAppId(remaining.length > 0 ? remaining[0].id : null);
      }
    }
  };

  const handleToggleDone = (appId: string, matId: string) => {
    toggleMaterial(appId, matId);
    reloadData();
  };

  const handleAddInlineMaterial = (appId: string) => {
    const text = inlineNewMaterial[appId] || '';
    if (!text.trim()) return;

    addMaterial(appId, text.trim());
    setInlineNewMaterial(prev => ({ ...prev, [appId]: '' }));
    reloadData();
  };

  const handleDeleteMat = (appId: string, matId: string) => {
    deleteMaterial(appId, matId);
    reloadData();
  };

  const handleExport = () => {
    const jsonStr = exportBackupJSON();
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `港校申请与材料清单_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content && importBackupJSON(content)) {
        alert('申请与材料清单恢复成功！');
        reloadData();
      } else {
        alert('文件格式错误，导入失败');
      }
    };
    reader.readAsText(file);
  };

  // 全局材料进度统计
  const totalMaterials = apps.reduce((sum, a) => sum + a.materials.length, 0);
  const doneMaterials = apps.reduce((sum, a) => sum + a.materials.filter(m => m.isDone).length, 0);
  const totalPercent = totalMaterials > 0 ? Math.round((doneMaterials / totalMaterials) * 100) : 0;

  // 搜索过滤
  const filteredApps = apps.filter(a => {
    const q = searchQuery.toLowerCase();
    return (
      a.schoolName.toLowerCase().includes(q) ||
      a.majorName.toLowerCase().includes(q) ||
      (a.notes && a.notes.toLowerCase().includes(q)) ||
      a.materials.some(m => m.name.toLowerCase().includes(q))
    );
  });

  // 左右分栏模式下选中的具体项目
  const currentSelectedApp = apps.find(a => a.id === selectedAppId) || filteredApps[0] || null;

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 font-sans pb-16">
      
      {/* 顶部优雅导航栏 */}
      <header className="bg-slate-900 text-white sticky top-0 z-30 shadow-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center text-slate-950 shadow-sm flex-shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-base sm:text-lg font-serif tracking-tight">港校申请与材料管家</span>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.5 rounded-full font-medium">
                  私密个人版
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                轻松记录大学网址与材料打勾待办清单
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleOpenAddModal}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold rounded-xl shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>新增项目</span>
            </button>

            <button
              onClick={handleExport}
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
              title="导出备份 JSON"
            >
              <Download className="w-4 h-4 sm:mr-1 inline" />
              <span className="hidden sm:inline">备份</span>
            </button>

            <label className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer" title="导入备份 JSON">
              <Upload className="w-4 h-4 sm:mr-1 inline" />
              <span className="hidden sm:inline">导入</span>
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </div>

        </div>
      </header>

      {/* 主体区域 */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5">
        
        {/* 工具栏：统计、视图模式切换与搜索 */}
        {apps.length > 0 && (
          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
            
            {/* 左侧：全局进度条 */}
            <div className="w-full md:w-5/12 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>总材料就绪进度</span>
                </span>
                <span className="font-bold text-amber-700 text-[11px]">
                  {doneMaterials}/{totalMaterials} 项已完成 ({totalPercent}%) · 共 {apps.length} 个项目
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300 rounded-full"
                  style={{ width: `${totalPercent}%` }}
                />
              </div>
            </div>

            {/* 右侧：视图模式切换与搜索 */}
            <div className="flex flex-wrap items-center justify-between md:justify-end gap-2 w-full md:w-auto">
              
              {/* 视图模式 Segmented Control */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-xl text-xs font-semibold text-slate-600 border border-slate-200/80">
                <button
                  onClick={() => handleViewModeChange('compact')}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg transition-all ${
                    viewMode === 'compact' ? 'bg-white text-slate-950 font-bold shadow-xs' : 'hover:text-slate-900'
                  }`}
                  title="紧凑折叠列表视图 (一屏尽览全部项目)"
                >
                  <LayoutList className="w-3.5 h-3.5" />
                  <span>列表</span>
                </button>

                <button
                  onClick={() => handleViewModeChange('split')}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg transition-all ${
                    viewMode === 'split' ? 'bg-white text-slate-950 font-bold shadow-xs' : 'hover:text-slate-900'
                  }`}
                  title="左右分栏工作台 (左侧列表，右侧清单)"
                >
                  <Columns className="w-3.5 h-3.5" />
                  <span>分栏</span>
                </button>

                <button
                  onClick={() => handleViewModeChange('cards')}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg transition-all ${
                    viewMode === 'cards' ? 'bg-white text-slate-950 font-bold shadow-xs' : 'hover:text-slate-900'
                  }`}
                  title="全景卡片平铺视图"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>卡片</span>
                </button>
              </div>

              {/* 紧凑列表时的全部展开/收起按钮 */}
              {viewMode === 'compact' && (
                <button
                  onClick={toggleExpandAll}
                  className="px-2 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 text-[11px] font-semibold rounded-lg border border-slate-200 transition-colors"
                >
                  {expandedIds.size === apps.length ? '全部收起' : '全部展开'}
                </button>
              )}

              {/* 搜索框 */}
              <div className="relative w-full sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="搜索大学、专业或材料..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-1 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* 空状态视图 */}
        {/* ========================================================================= */}
        {filteredApps.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-10 sm:p-16 text-center space-y-5 max-w-xl mx-auto mt-6">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-xs">
              <BookOpen className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold font-serif text-slate-900">
                {apps.length === 0 ? '您的申请清单目前是空的' : '未找到匹配的项目'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
                点击下方按钮，开始添加您要申请的香港大学、专业网址和需要准备的材料待办清单。
              </p>
            </div>

            <div>
              <button
                onClick={handleOpenAddModal}
                className="inline-flex items-center space-x-2 px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-2xl shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-5 h-5" />
                <span>添加我的第一个申请项目</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* ========================================================================= */}
            {/* 模式 1：紧凑折叠列表视图 (Compact Accordion List) -- 默认推荐 */}
            {/* ========================================================================= */}
            {viewMode === 'compact' && (
              <div className="space-y-2.5">
                {filteredApps.map((app) => {
                  const isExpanded = expandedIds.has(app.id);
                  const total = app.materials.length;
                  const done = app.materials.filter(m => m.isDone).length;
                  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
                  const inputValue = inlineNewMaterial[app.id] || '';

                  return (
                    <div
                      key={app.id}
                      className="bg-white rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all overflow-hidden"
                    >
                      {/* 单行紧凑栏：点击任意位置展开/折叠 */}
                      <div 
                        onClick={() => toggleExpand(app.id)}
                        className="p-3 sm:px-4 sm:py-3 flex items-center justify-between gap-2.5 cursor-pointer hover:bg-slate-50/70 select-none transition-colors"
                      >
                        {/* 左侧：折叠箭头、学校标签、专业名 */}
                        <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                          <button className="text-slate-400 hover:text-slate-700 p-0.5 flex-shrink-0">
                            {isExpanded ? <ChevronDown className="w-4 h-4 text-amber-600" /> : <ChevronRight className="w-4 h-4" />}
                          </button>

                          <span className="px-2 py-0.5 rounded-md bg-slate-900 text-amber-300 font-bold text-xs font-serif whitespace-nowrap flex-shrink-0">
                            {app.schoolName}
                          </span>

                          <span className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                            {app.majorName}
                          </span>

                          {app.deadline && (
                            <span className="hidden md:inline-flex text-[10px] bg-amber-50 text-amber-900 border border-amber-200 px-1.5 py-0.5 rounded font-semibold whitespace-nowrap">
                              📅 {app.deadline}
                            </span>
                          )}
                        </div>

                        {/* 右侧：官网链接、进度胶囊、操作按钮 */}
                        <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0" onClick={e => e.stopPropagation()}>
                          
                          {/* 官方网址快捷按钮 */}
                          {app.websiteUrl && (
                            <a
                              href={app.websiteUrl.startsWith('http') ? app.websiteUrl : `https://${app.websiteUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800 bg-blue-50/70 hover:bg-blue-100 px-2 py-1 rounded-lg border border-blue-100 transition-colors"
                              title={app.websiteUrl}
                            >
                              <Globe className="w-3 h-3 text-blue-500" />
                              <span className="hidden sm:inline">官网</span>
                              <ExternalLink className="w-2.5 h-2.5 text-blue-400" />
                            </a>
                          )}

                          {/* 进度胶囊 */}
                          <div className="flex items-center space-x-1.5 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200">
                            <div className="w-12 h-1.5 bg-slate-200 rounded-full overflow-hidden hidden sm:block">
                              <div
                                className={`h-full rounded-full transition-all ${percent === 100 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                            <span className={`text-[11px] font-bold font-mono ${percent === 100 ? 'text-emerald-700' : 'text-slate-700'}`}>
                              {done}/{total}
                            </span>
                          </div>

                          {/* 编辑与删除 */}
                          <div className="flex items-center space-x-0.5">
                            <button
                              onClick={() => handleOpenEditModal(app)}
                              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                              title="编辑项目"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteApp(app.id, `${app.schoolName} - ${app.majorName}`)}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                              title="删除此项目"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                        </div>
                      </div>

                      {/* 展开区域：材料待办清单 */}
                      {isExpanded && (
                        <div className="p-3.5 sm:p-4 bg-slate-50/50 border-t border-slate-100 space-y-3 animate-fadeIn">
                          
                          {/* 备忘信息 */}
                          {app.notes && (
                            <div className="text-xs text-slate-500 bg-white p-2 rounded-lg border border-slate-200/60">
                              <span className="font-semibold text-slate-700">💡 备忘提示：</span>
                              {app.notes}
                            </div>
                          )}

                          {/* 材料清单项 */}
                          <div className="space-y-1.5">
                            {app.materials.length === 0 ? (
                              <p className="text-xs text-slate-400 italic py-1">暂无添加材料项，请在下方输入框添加。</p>
                            ) : (
                              app.materials.map((mat) => (
                                <div
                                  key={mat.id}
                                  className={`group flex items-center justify-between p-2 rounded-xl border transition-all ${
                                    mat.isDone 
                                      ? 'bg-emerald-50/40 border-emerald-200/80 text-slate-500' 
                                      : 'bg-white hover:border-slate-300 border-slate-200/80 text-slate-800 shadow-2xs'
                                  }`}
                                >
                                  <label className="flex items-center space-x-2.5 flex-1 cursor-pointer select-none">
                                    <button
                                      type="button"
                                      onClick={() => handleToggleDone(app.id, mat.id)}
                                      className={`w-4 h-4 rounded flex items-center justify-center transition-all ${
                                        mat.isDone
                                          ? 'bg-emerald-600 text-white shadow-xs'
                                          : 'border border-slate-300 bg-white hover:border-amber-500'
                                      }`}
                                    >
                                      {mat.isDone && <Check className="w-3 h-3 stroke-[3]" />}
                                    </button>

                                    <span className={`text-xs font-medium ${mat.isDone ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                                      {mat.name}
                                    </span>
                                  </label>

                                  <div className="flex items-center space-x-2">
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                      mat.isDone 
                                        ? 'bg-emerald-100 text-emerald-800' 
                                        : 'bg-amber-100 text-amber-800'
                                    }`}>
                                      {mat.isDone ? '已准备好' : '待准备'}
                                    </span>

                                    <button
                                      onClick={() => handleDeleteMat(app.id, mat.id)}
                                      className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-300 hover:text-rose-500 transition-all cursor-pointer"
                                      title="删除该项材料"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>

                          {/* 行内添加新材料 */}
                          <form 
                            onSubmit={(e) => {
                              e.preventDefault();
                              handleAddInlineMaterial(app.id);
                            }}
                            className="flex items-center space-x-2 pt-1"
                          >
                            <input
                              type="text"
                              placeholder="➕ 快速添加一项新材料 (如: 实习证明、作品集)... 按回车直接添加"
                              value={inputValue}
                              onChange={e => setInlineNewMaterial(prev => ({ ...prev, [app.id]: e.target.value }))}
                              className="flex-1 px-3 py-1.5 bg-white border border-slate-200 focus:border-amber-500 rounded-xl text-xs outline-none transition-all shadow-2xs"
                            />
                            <button
                              type="submit"
                              disabled={!inputValue.trim()}
                              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex-shrink-0"
                            >
                              添加
                            </button>
                          </form>

                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            )}

            {/* ========================================================================= */}
            {/* 模式 2：左右分栏工作台模式 (Split Master-Detail View) */}
            {/* ========================================================================= */}
            {viewMode === 'split' && currentSelectedApp && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                
                {/* 左侧：项目列表栏 (占 5 列) */}
                <div className="md:col-span-5 space-y-2 max-h-[75vh] overflow-y-auto pr-1">
                  {filteredApps.map((app) => {
                    const isSelected = app.id === currentSelectedApp.id;
                    const total = app.materials.length;
                    const done = app.materials.filter(m => m.isDone).length;
                    const percent = total > 0 ? Math.round((done / total) * 100) : 0;

                    return (
                      <div
                        key={app.id}
                        onClick={() => setSelectedAppId(app.id)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-amber-500/50'
                            : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold font-serif ${
                            isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {app.schoolName}
                          </span>
                          <span className={`text-[10px] font-mono font-bold ${isSelected ? 'text-amber-300' : 'text-slate-500'}`}>
                            {done}/{total} ({percent}%)
                          </span>
                        </div>

                        <h4 className="font-bold text-xs sm:text-sm truncate">
                          {app.majorName}
                        </h4>

                        {app.deadline && (
                          <div className={`text-[10px] mt-1 ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                            截止: {app.deadline}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* 右侧：当前选中项目的完整材料清单 (占 7 列) */}
                <div className="md:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 sticky top-20">
                  
                  {/* 头部信息 */}
                  <div className="border-b border-slate-100 pb-3 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-slate-900 text-amber-300 font-bold text-xs font-serif">
                          {currentSelectedApp.schoolName}
                        </span>
                        {currentSelectedApp.deadline && (
                          <span className="text-[11px] bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md font-semibold">
                            截止: {currentSelectedApp.deadline}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-slate-900">
                        {currentSelectedApp.majorName}
                      </h3>

                      {currentSelectedApp.websiteUrl && (
                        <a
                          href={currentSelectedApp.websiteUrl.startsWith('http') ? currentSelectedApp.websiteUrl : `https://${currentSelectedApp.websiteUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-blue-600 hover:underline bg-blue-50 px-2.5 py-1 rounded-lg"
                        >
                          <Globe className="w-3.5 h-3.5 text-blue-500" />
                          <span className="truncate max-w-sm">{currentSelectedApp.websiteUrl}</span>
                          <ExternalLink className="w-3 h-3 text-blue-400" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleOpenEditModal(currentSelectedApp)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="编辑项目"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteApp(currentSelectedApp.id, `${currentSelectedApp.schoolName} - ${currentSelectedApp.majorName}`)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="删除此项目"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* 材料待办列表 */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                      <span>📋 材料待办清单：</span>
                      <span className="text-amber-800 font-mono">
                        {currentSelectedApp.materials.filter(m => m.isDone).length}/{currentSelectedApp.materials.length} 项就绪
                      </span>
                    </div>

                    <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
                      {currentSelectedApp.materials.map((mat) => (
                        <div
                          key={mat.id}
                          className={`group flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                            mat.isDone ? 'bg-emerald-50/40 border-emerald-200 text-slate-500' : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          <label className="flex items-center space-x-2.5 flex-1 cursor-pointer select-none">
                            <button
                              type="button"
                              onClick={() => handleToggleDone(currentSelectedApp.id, mat.id)}
                              className={`w-4 h-4 rounded flex items-center justify-center transition-all ${
                                mat.isDone ? 'bg-emerald-600 text-white' : 'border border-slate-300 bg-white'
                              }`}
                            >
                              {mat.isDone && <Check className="w-3 h-3 stroke-[3]" />}
                            </button>
                            <span className={`text-xs font-medium ${mat.isDone ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                              {mat.name}
                            </span>
                          </label>

                          <div className="flex items-center space-x-1.5">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                              mat.isDone ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {mat.isDone ? '已准备好' : '待准备'}
                            </span>
                            <button
                              onClick={() => handleDeleteMat(currentSelectedApp.id, mat.id)}
                              className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-300 hover:text-rose-500"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* 行内添加材料 */}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAddInlineMaterial(currentSelectedApp.id);
                      }}
                      className="flex items-center space-x-2 pt-2 border-t"
                    >
                      <input
                        type="text"
                        placeholder="➕ 快速添加一项材料... 按回车添加"
                        value={inlineNewMaterial[currentSelectedApp.id] || ''}
                        onChange={e => setInlineNewMaterial(prev => ({ ...prev, [currentSelectedApp.id]: e.target.value }))}
                        className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-amber-500"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-xl"
                      >
                        添加
                      </button>
                    </form>
                  </div>

                </div>

              </div>
            )}

            {/* ========================================================================= */}
            {/* 模式 3：全景卡片平铺视图 (Full Cards View) */}
            {/* ========================================================================= */}
            {viewMode === 'cards' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {filteredApps.map((app) => {
                  const total = app.materials.length;
                  const done = app.materials.filter(m => m.isDone).length;
                  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
                  const inputValue = inlineNewMaterial[app.id] || '';

                  return (
                    <div
                      key={app.id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-sm transition-all overflow-hidden flex flex-col justify-between"
                    >
                      {/* 卡片头部 */}
                      <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50/70 to-white flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-amber-300 font-bold text-xs font-serif">
                              {app.schoolName}
                            </span>
                            {app.deadline && (
                              <span className="text-[11px] bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md font-semibold">
                                截止: {app.deadline}
                              </span>
                            )}
                          </div>

                          <h3 className="text-base font-bold text-slate-900">
                            {app.majorName}
                          </h3>

                          {app.websiteUrl && (
                            <a
                              href={app.websiteUrl.startsWith('http') ? app.websiteUrl : `https://${app.websiteUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1 text-xs text-blue-600 hover:underline bg-blue-50 px-2 py-0.5 rounded truncate max-w-xs"
                            >
                              <Globe className="w-3 h-3 text-blue-500 flex-shrink-0" />
                              <span className="truncate">{app.websiteUrl}</span>
                              <ExternalLink className="w-2.5 h-2.5 text-blue-400 flex-shrink-0" />
                            </a>
                          )}
                        </div>

                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => handleOpenEditModal(app)}
                            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteApp(app.id, `${app.schoolName} - ${app.majorName}`)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* 卡片主体 */}
                      <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                            <span>📋 材料清单：</span>
                            <span className="text-amber-800 font-mono">{done}/{total} ({percent}%)</span>
                          </div>

                          {app.materials.map((mat) => (
                            <div
                              key={mat.id}
                              className={`group flex items-center justify-between p-2 rounded-xl border text-xs ${
                                mat.isDone ? 'bg-emerald-50/40 border-emerald-200 text-slate-500' : 'bg-slate-50 border-slate-200 text-slate-800'
                              }`}
                            >
                              <label className="flex items-center space-x-2 flex-1 cursor-pointer select-none">
                                <button
                                  type="button"
                                  onClick={() => handleToggleDone(app.id, mat.id)}
                                  className={`w-4 h-4 rounded flex items-center justify-center ${
                                    mat.isDone ? 'bg-emerald-600 text-white' : 'border border-slate-300 bg-white'
                                  }`}
                                >
                                  {mat.isDone && <Check className="w-3 h-3 stroke-[3]" />}
                                </button>
                                <span className={mat.isDone ? 'line-through text-slate-400' : 'text-slate-800'}>
                                  {mat.name}
                                </span>
                              </label>

                              <button
                                onClick={() => handleDeleteMat(app.id, mat.id)}
                                className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-300 hover:text-rose-500"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* 行内添加 */}
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleAddInlineMaterial(app.id);
                          }}
                          className="flex items-center space-x-2 pt-2 border-t"
                        >
                          <input
                            type="text"
                            placeholder="➕ 添加一项材料... 按回车"
                            value={inputValue}
                            onChange={e => setInlineNewMaterial(prev => ({ ...prev, [app.id]: e.target.value }))}
                            className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-amber-500"
                          />
                          <button
                            type="submit"
                            className="px-3 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-xl"
                          >
                            添加
                          </button>
                        </form>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </>
        )}

      </main>

      {/* 新增 / 编辑项目弹窗 */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
            
            {/* 弹窗头部 */}
            <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <GraduationCap className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base font-serif">
                  {editingApp ? '编辑申请项目信息' : '添加新的大学申请项目'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 弹窗表单 */}
            <form onSubmit={handleSaveModal} className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4 text-xs">
              
              {/* 学校名称 */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  学校名称 *
                </label>
                <input
                  type="text"
                  required
                  placeholder="如: 香港大学 (HKU) 或 香港中文大学"
                  value={formSchool}
                  onChange={e => setFormSchool(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-amber-500"
                />
                
                {/* 快捷推荐选择 */}
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {COMMON_HK_SCHOOLS.slice(0, 6).map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setFormSchool(s)}
                      className="text-[10px] bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-600 px-2 py-0.5 rounded-md transition-colors"
                    >
                      {s.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* 专业名称 */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  申请专业名称 *
                </label>
                <input
                  type="text"
                  required
                  placeholder="如: 金融学硕士 (Master of Finance) / 计算机科学 MSc"
                  value={formMajor}
                  onChange={e => setFormMajor(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* 官方项目网址 */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  官方项目网址 / 网申入口链接
                </label>
                <input
                  type="text"
                  placeholder="https://admissions.hku.hk/..."
                  value={formUrl}
                  onChange={e => setFormUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* 申请截止日期 */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  申请截止日期 (可选)
                </label>
                <input
                  type="date"
                  value={formDeadline}
                  onChange={e => setFormDeadline(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* 如果是新建，提供多行初始材料输入 */}
              {!editingApp && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-800">
                      初始材料清单 (每行一项材料，创建后可随时打勾与增删)
                    </label>
                  </div>
                  <textarea
                    rows={5}
                    value={formMaterialsText}
                    onChange={e => setFormMaterialsText(e.target.value)}
                    placeholder="输入您需要准备的材料，一行一项..."
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-amber-500 leading-relaxed font-mono"
                  />
                </div>
              )}

              {/* 备注 */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  备注备忘 (可选，如网申账号/密码提示/先修课要求)
                </label>
                <input
                  type="text"
                  placeholder="如: 账号为个人邮箱，需提前催推荐信..."
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* 底部保存按钮 */}
              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-colors cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  {editingApp ? '保存修改' : '立即创建项目与待办清单'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default App;
