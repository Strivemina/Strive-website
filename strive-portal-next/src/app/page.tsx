"use client";

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { 
  NAVIGATION_DATA, 
  ONBOARD_TIMELINE, 
  FIRST_MONTH_TASKS, 
  EXAM_GUIDES,
  PRODUCT_DATA,
  CLAIM_PROCESS,
  CLAIM_CASES,
  CLAIM_DOCS,
  ELDERLY_DATA,
  FAQ_DATA,
} from '@/const';
import { 
  Lock, 
  Menu, 
  X, 
  ChevronDown, 
  ChevronRight, 
  Award, 
  Compass, 
  HeartHandshake, 
  Calculator, 
  Cpu, 
  Users, 
  HelpCircle, 
  TrendingUp, 
  Building2,
  CheckCircle2,
  Briefcase
} from 'lucide-react';

// 動態導入客戶端互動組件，並停用 SSR (伺服器端渲染)
const ChequeWizard = dynamic(() => import('@/components/ChequeWizard'), { ssr: false });
const FinanceCalculator = dynamic(() => import('@/components/FinanceCalculator'), { ssr: false });
const AIRolePlay = dynamic(() => import('@/components/AIRolePlay'), { ssr: false });

export default function Home() {
  // 0. 掛載狀態，解決 SSR 與 Prerender 衝突
  const [mounted, setMounted] = useState<boolean>(false);

  // 1. 密碼保護驗證
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  // 2. 導航與分頁狀態
  const [currentSection, setCurrentSection] = useState<string>('sec-home');
  const [activeAnchor, setActiveAnchor] = useState<string>('');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    'sec-onboard': true,
    'sec-product': false,
    'sec-claim': false,
    'sec-calc': true,
    'sec-ai': false,
    'sec-role': true,
    'sec-elderly': false,
    'sec-faq': false,
    'sec-finance': true,
    'sec-cold': false,
    'sec-company': false,
  });

  // 行動裝置側邊欄開關
  const [isMobileOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // 密碼檢查與掛載設定
  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const authState = sessionStorage.getItem('strive_auth_state');
      if (authState === 'true') {
        setIsAuthenticated(true);
      }
    }
  }, []);

  const handleVerifyPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setTimeout(() => {
      if (passwordInput.trim() === 'kickoff') {
        setIsAuthenticated(true);
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('strive_auth_state', 'true');
        }
        toast.success('🔑 歡迎進入 智享空間 — Strive · YFLife 萬通保險！');
      } else {
        toast.error('❌ 密碼錯誤，請重新輸入！');
      }
      setIsVerifying(false);
    }, 800);
  };

  // 切換導航展開狀態
  const toggleCategory = (secId: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [secId]: !prev[secId]
    }));
  };

  // 導航跳轉
  const handleNavigate = (sectionId: string, anchor: string = '') => {
    setCurrentSection(sectionId);
    setActiveAnchor(anchor);
    setIsMobileSidebarOpen(false);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // 渲染圖標
  const getIconComponent = (iconStr: string) => {
    switch (iconStr) {
      case '🎯': return <Award className="h-5 w-5" />;
      case '📋': return <Briefcase className="h-5 w-5" />;
      case '📑': return <HeartHandshake className="h-5 w-5" />;
      case '🧮': return <Calculator className="h-5 w-5" />;
      case '🤖': return <Cpu className="h-5 w-5" />;
      case '👵': return <Users className="h-5 w-5" />;
      case '❓': return <HelpCircle className="h-5 w-5" />;
      case '📈': return <TrendingUp className="h-5 w-5" />;
      case '🏢': return <Building2 className="h-5 w-5" />;
      default: return <Compass className="h-5 w-5" />;
    }
  };

  // 如果尚未掛載（即在伺服器端預渲染 Prerender 階段），只渲染一個乾淨的 Loading 畫面，
  // 這可以 100% 避免任何伺服器端執行與客戶端專用元件的渲染衝突，徹底根治 500 Prerender 錯誤！
  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-amber-500 rounded-2xl flex items-center justify-center shadow-lg mb-4 animate-pulse">
          <Lock className="h-8 w-8 text-white" />
        </div>
        <div className="text-slate-400 text-sm font-medium tracking-widest uppercase animate-pulse">
          STRIVE PORTAL LOADING...
        </div>
      </div>
    );
  }

  // 密碼未驗證時，顯示高質感鎖定介面
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden font-sans">
        {/* 背景裝飾 */}
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-900/30 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-amber-900/20 rounded-full blur-[120px] pointer-events-none" />
        
        <Card className="w-full max-w-md bg-slate-950/80 border-slate-800/80 text-white backdrop-blur-xl shadow-2xl relative z-10 overflow-hidden">
          {/* 頂部裝飾條 */}
          <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-amber-500 to-blue-800" />
          
          <CardHeader className="text-center pt-8 pb-4">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-600 to-amber-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 mb-4 animate-pulse">
              <Lock className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold tracking-wide text-slate-100 font-serif">智享空間</CardTitle>
            <p className="text-xs text-amber-500 font-medium tracking-widest mt-1 uppercase font-mono">Strive · YFLife 萬通保險</p>
            <p className="text-sm text-slate-400 mt-2">請輸入團隊專屬密碼以解鎖培訓與業務工具箱</p>
          </CardHeader>
          
          <CardContent className="px-8 pb-8">
            <form onSubmit={handleVerifyPassword} className="space-y-4">
              <div className="space-y-2">
                <Input
                  type="password"
                  placeholder="請輸入存取密碼"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  disabled={isVerifying}
                  className="bg-slate-900/80 border-slate-800 focus:border-blue-500 text-center text-lg tracking-widest h-12 focus:ring-blue-500/20"
                />
              </div>
              <Button 
                type="submit" 
                disabled={isVerifying}
                className="w-full h-12 bg-gradient-to-r from-blue-700 to-blue-800 hover:from-blue-600 hover:to-blue-700 text-white font-medium rounded-lg shadow-lg shadow-blue-900/30 transition-all active:scale-[0.98]"
              >
                {isVerifying ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    正在驗證安全憑證...
                  </span>
                ) : (
                  '驗證並解鎖平台'
                )}
              </Button>
            </form>
            <div className="mt-6 text-center">
              <p className="text-[10px] text-slate-500 tracking-wider">SECURED BY STRIVE SYSTEM · INTERNAL USE ONLY</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // 密碼驗證通過，渲染高質感主介面
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* 行動裝置頂部導航條 */}
      <header className="lg:hidden bg-slate-900 text-white h-16 px-4 flex items-center justify-between sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-amber-500 rounded-lg flex items-center justify-center">
            <Award className="h-4 w-4 text-white" />
          </div>
          <div>
            <span className="font-bold tracking-wide font-serif text-slate-100">智享空間</span>
            <span className="text-[9px] text-amber-500 block -mt-1 font-mono">STRIVE · YFLIFE</span>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setIsMobileSidebarOpen(true)}
          className="text-white hover:bg-slate-800"
        >
          <Menu className="h-6 w-6" />
        </Button>
      </header>

      <div className="flex flex-1 relative">
        {/* 1. 左側持久側邊欄 (Desktop) */}
        <aside className={`
          fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 text-slate-300 border-r border-slate-800 flex flex-col
          transition-transform duration-300 lg:translate-x-0 lg:static lg:h-auto
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          {/* 側邊欄頂部 Logo 區塊 */}
          <div className="h-20 border-b border-slate-800/80 px-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-amber-500 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/10">
                <Award className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold tracking-wide text-slate-100 text-lg font-serif">智享空間</h1>
                <p className="text-[10px] text-amber-500 font-medium tracking-widest font-mono uppercase -mt-0.5">Strive · YFLife</p>
              </div>
            </div>
            {/* 行動裝置關閉按鈕 */}
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setIsMobileSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* 側邊欄導航選單 */}
          <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-800">
            {NAVIGATION_DATA.map((cat) => {
              const isExpanded = expandedCategories[cat.id];
              return (
                <div key={cat.id} className="space-y-1">
                  {/* 分類標題 (可折疊) */}
                  <button 
                    onClick={() => toggleCategory(cat.id)}
                    className="w-full flex items-center justify-between py-2 px-3 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/40 transition-all text-xs font-bold tracking-wider uppercase font-mono"
                  >
                    <span className="flex items-center gap-2">
                      {getIconComponent(cat.icon)}
                      {cat.title}
                    </span>
                    {isExpanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                  </button>

                  {/* 子選單列表 */}
                  {isExpanded && (
                    <div className="pl-6 space-y-1 mt-1 border-l border-slate-800/60 ml-5">
                      {cat.items.map((item) => {
                        const isActive = currentSection === item.sectionId && activeAnchor === item.anchor;
                        return (
                          <button
                            key={item.anchor ? `${item.sectionId}-${item.anchor}` : item.sectionId}
                            onClick={() => handleNavigate(item.sectionId, item.anchor)}
                            className={`
                              w-full text-left py-2 px-3 rounded-md text-sm font-medium transition-all block truncate
                              ${isActive 
                                ? 'bg-gradient-to-r from-blue-900/60 to-blue-800/30 text-blue-400 border-l-2 border-blue-500 pl-2' 
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/20'
                              }
                            `}
                          >
                            {item.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* 側邊欄底部聲明 */}
          <div className="p-4 border-t border-slate-800/80 bg-slate-950/20 text-center">
            <p className="text-[10px] text-slate-500 font-mono tracking-wider">STRIVE PORTAL v2.1 (NEXT)</p>
            <p className="text-[9px] text-slate-600 mt-0.5">INTERNAL TRAINING ONLY</p>
          </div>
        </aside>

        {/* 點擊行動裝置側邊欄外部的遮罩 */}
        {isMobileOpen && (
          <div 
            onClick={() => setIsMobileSidebarOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}

        {/* 2. 右側主內容區域 */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto max-w-full">
          {/* 主頁 Dashboard */}
          {currentSection === 'sec-home' && (
            <div className="space-y-8 animate-fade-in">
              {/* 頂部 Hero Banner */}
              <div className="relative rounded-2xl overflow-hidden bg-slate-900 text-white p-8 lg:p-12 shadow-xl shadow-slate-200">
                <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[140%] bg-blue-800/20 rounded-full blur-[100px] pointer-events-none" />
                <div className="absolute bottom-[-30%] left-[-10%] w-[50%] h-[140%] bg-amber-800/10 rounded-full blur-[100px] pointer-events-none" />
                
                <div className="relative z-10 max-w-2xl space-y-4">
                  <span className="inline-block px-3 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full text-xs font-bold uppercase tracking-widest font-mono">
                    Strive Team Hub
                  </span>
                  <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight font-serif text-slate-100">
                    萬通保險 · 智享空間
                  </h2>
                  <p className="text-slate-300 text-base leading-relaxed">
                    歡迎來到 Strive 團隊專屬理財與培訓工具箱。這裡融合了最前沿的 AI 實戰模擬、精準的保費融資計算器、以及智享開支票精靈，助您全方位提升業務實力，開創無限機遇。
                  </p>
                  <div className="pt-2 flex flex-wrap gap-4">
                    <Button 
                      onClick={() => handleNavigate('sec-role')} 
                      className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 h-11 rounded-lg shadow-lg shadow-amber-500/10 transition-all active:scale-[0.98]"
                    >
                      立即實戰 AI 演練
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => handleNavigate('sec-finance')} 
                      className="border-slate-700 hover:bg-slate-800 text-slate-200 hover:text-white font-medium px-6 h-11 rounded-lg"
                    >
                      保費融資試算
                    </Button>
                  </div>
                </div>
              </div>

              {/* 大圖標儀表板 Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card className="hover:shadow-lg hover:border-blue-500/20 transition-all cursor-pointer group" onClick={() => handleNavigate('sec-role')}>
                  <CardHeader className="flex flex-row items-center gap-4 pb-2">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                      <Cpu className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold group-hover:text-blue-700 transition-all">AI 雙向角色扮演</CardTitle>
                      <p className="text-xs text-slate-500">新人訓練 · 實戰對話模擬</p>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      支援「我係顧問」與「我係客人」雙向對話模擬。融合四桶金精髓，助您隨時演練與客戶的溝通技巧。
                    </p>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg hover:border-blue-500/20 transition-all cursor-pointer group" onClick={() => handleNavigate('sec-finance')}>
                  <CardHeader className="flex flex-row items-center gap-4 pb-2">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                      <Calculator className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold group-hover:text-blue-700 transition-all">保費融資計算器</CardTitle>
                      <p className="text-xs text-slate-500">精準試算 · 視覺化回報圖表</p>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      一鍵生成自付本金、貸款金額、利息支出與回報的四色Bar圖，精準計算 IRR 回報率，並支援 PDF 報告匯出。
                    </p>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg hover:border-blue-500/20 transition-all cursor-pointer group" onClick={() => handleNavigate('sec-cheque')}>
                  <CardHeader className="flex flex-row items-center gap-4 pb-2">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold group-hover:text-blue-700 transition-all">智享開支票精靈</CardTitle>
                      <p className="text-xs text-slate-500">三語大寫 · 雙幣匯率換算</p>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      支援繁/簡/英三語大寫金額轉換，內建港元/美元換算，自動保存上次輸入匯率，確保支票填寫萬無一失。
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* 開支票精靈 */}
          {currentSection === 'sec-cheque' && <ChequeWizard />}

          {/* 保費融資計算器 */}
          {currentSection === 'sec-finance' && <FinanceCalculator />}

          {/* AI雙向角色扮演 */}
          {currentSection === 'sec-role' && <AIRolePlay />}

          {/* 3. 新人訓練 100 天 (靜態展示) */}
          {currentSection === 'sec-onboard' && (
            <div className="space-y-8 animate-fade-in">
              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-bold text-slate-800 font-serif">新人入職 100 天指引</h2>
                <p className="text-sm text-slate-500 mt-1">Strive 團隊專屬通關秘籍，助您從零快速成長為頂尖理財顧問</p>
              </div>
              <div className="relative border-l border-blue-200 pl-6 ml-4 space-y-8">
                {ONBOARD_TIMELINE.map((item, index) => (
                  <div key={index} className="relative">
                    <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-blue-600 border-4 border-white shadow-sm" />
                    <Card className="hover:shadow-md transition-all">
                      <CardHeader className="pb-2">
                        <span className="text-xs font-bold text-amber-600 font-mono tracking-widest uppercase">{item.phase}</span>
                        <CardTitle className="text-lg font-bold text-slate-800 mt-0.5">{item.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-slate-600 mb-4">{item.desc}</p>
                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">核心通關任務</h4>
                          <ul className="space-y-2">
                            {item.tasks.map((task, tIdx) => (
                              <li key={tIdx} className="flex items-start gap-2.5 text-sm text-slate-700">
                                <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                                <span>{task}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 首月核心通關任務 */}
          {currentSection === 'sec-first-month' && (
            <div className="space-y-8 animate-fade-in">
              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-bold text-slate-800 font-serif">首月核心通關任務</h2>
                <p className="text-sm text-slate-500 mt-1">夯實基本功，邁出專業理財規劃的第一步</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {FIRST_MONTH_TASKS.map((item, index) => (
                  <Card key={index} className="hover:shadow-md transition-all">
                    <CardHeader className="pb-2">
                      <span className="text-xs font-bold text-blue-600 font-mono tracking-wider">任務 {index + 1}</span>
                      <CardTitle className="text-lg font-bold text-slate-800 mt-0.5">{item.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 牌照考試指引 */}
          {currentSection === 'sec-exam' && (
            <div className="space-y-8 animate-fade-in">
              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-bold text-slate-800 font-serif">牌照考試指引 (IIQE)</h2>
                <p className="text-sm text-slate-500 mt-1">保險中介人資格考試通關全攻略</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {EXAM_GUIDES.map((item, index) => (
                  <Card key={index} className="hover:shadow-md transition-all">
                    <CardHeader className="pb-2">
                      <span className="text-xs font-bold text-amber-600 font-mono tracking-wider">{item.paper}</span>
                      <CardTitle className="text-lg font-bold text-slate-800 mt-0.5">{item.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-slate-600">{item.desc}</p>
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 space-y-3">
                        <div>
                          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 font-mono">備考重點</h4>
                          <p className="text-sm text-slate-700 leading-relaxed">{item.focus}</p>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 font-mono">建議學習時數</h4>
                          <p className="text-sm text-slate-700 font-medium font-mono">{item.hours}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 4. 產品與理賠知識 (靜態展示) */}
          {currentSection === 'sec-product-detail' && (
            <div className="space-y-8 animate-fade-in">
              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-bold text-slate-800 font-serif">核心產品與賣點知識</h2>
                <p className="text-sm text-slate-500 mt-1">萬通保險核心競爭力產品與市場痛點解析</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {PRODUCT_DATA.map((item, index) => (
                  <Card key={index} className="hover:shadow-md transition-all">
                    <CardHeader className="pb-2">
                      <span className="text-xs font-bold text-blue-600 font-mono tracking-wider">{item.category}</span>
                      <CardTitle className="text-lg font-bold text-slate-800 mt-0.5">{item.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 space-y-3">
                        <div>
                          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 font-mono">核心獨特賣點 (USP)</h4>
                          <ul className="space-y-1.5">
                            {item.usps.map((usp, uIdx) => (
                              <li key={uIdx} className="flex items-start gap-2 text-sm text-slate-700">
                                <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                                <span>{usp}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 理賠流程與案例 */}
          {currentSection === 'sec-claim-process' && (
            <div className="space-y-8 animate-fade-in">
              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-bold text-slate-800 font-serif">理賠流程與案例分析</h2>
                <p className="text-sm text-slate-500 mt-1">理賠是服務的開始，掌握流程與細節，為客戶提供最有溫度的保障</p>
              </div>

              {/* 理賠步驟 */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg font-bold text-slate-800">標準理賠服務流程</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
                    {CLAIM_PROCESS.map((step, index) => (
                      <div key={index} className="space-y-2 relative">
                        <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-bold font-mono text-sm border border-blue-100 shadow-sm">
                          {step.step}
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm mt-2">{step.title}</h4>
                        <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* 理賠案例 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {CLAIM_CASES.map((item, index) => (
                  <Card key={index} className="hover:shadow-md transition-all">
                    <CardHeader className="pb-2">
                      <span className="text-xs font-bold text-amber-600 font-mono tracking-wider">{item.type}</span>
                      <CardTitle className="text-lg font-bold text-slate-800 mt-0.5">{item.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 space-y-2">
                        <p className="text-xs text-slate-500"><strong className="text-slate-700">理賠關鍵點：</strong>{item.key}</p>
                        <p className="text-xs text-slate-500"><strong className="text-slate-700">所需文件：</strong>{item.docs}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 理賠表格與文件 */}
          {currentSection === 'sec-claim-docs' && (
            <div className="space-y-8 animate-fade-in">
              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-bold text-slate-800 font-serif">理賠表格與文件清單</h2>
                <p className="text-sm text-slate-500 mt-1">整理常用理賠申請書與對應證明文件，確保申請高效通過</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {CLAIM_DOCS.map((item, index) => (
                  <Card key={index} className="hover:shadow-md transition-all">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base font-bold text-slate-800">{item.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">必備證明文件</h4>
                        <ul className="space-y-1.5">
                          {item.docs.map((doc, dIdx) => (
                            <li key={dIdx} className="flex items-start gap-2 text-xs text-slate-600">
                              <CheckCircle2 className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                              <span>{doc}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 5. 銀髮族理財與年金 (靜態展示) */}
          {currentSection === 'sec-elderly-detail' && (
            <div className="space-y-8 animate-fade-in">
              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-bold text-slate-800 font-serif">銀髮族理財與年金市場 analysis</h2>
                <p className="text-sm text-slate-500 mt-1">深挖高齡化社會理財痛點，掌握年金險核心行銷邏輯</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {ELDERLY_DATA.map((item, index) => (
                  <Card key={index} className="hover:shadow-md transition-all">
                    <CardHeader className="pb-2">
                      <span className="text-xs font-bold text-blue-600 font-mono tracking-wider">{item.category}</span>
                      <CardTitle className="text-lg font-bold text-slate-800 mt-0.5">{item.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 font-mono">行銷切入與應對技巧</h4>
                        <p className="text-sm text-slate-700 leading-relaxed">{item.solution}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 6. 常見難題 100 問 (靜態展示) */}
          {currentSection === 'sec-faq-detail' && (
            <div className="space-y-8 animate-fade-in">
              <div className="border-b border-slate-200 pb-4">
                <h2 className="text-2xl font-bold text-slate-800 font-serif">常見難題 100 問</h2>
                <p className="text-sm text-slate-500 mt-1">精選與客戶溝通時最常遇到的高頻疑難雜症，提供標準專業話術</p>
              </div>
              <div className="space-y-4">
                {FAQ_DATA.map((item, index) => (
                  <Card key={index} className="hover:shadow-md transition-all">
                    <CardHeader className="pb-2">
                      <span className="text-xs font-bold text-amber-600 font-mono tracking-wider">問題 {index + 1} · {item.category}</span>
                      <CardTitle className="text-base font-bold text-slate-800 mt-0.5">Q: {item.q}</CardTitle>
                    </CardHeader>
                    <CardContent className="bg-blue-50/30 p-4 rounded-lg border border-blue-50/50 m-6 mt-0">
                      <p className="text-sm text-slate-700 leading-relaxed">
                        <strong className="text-blue-700 block mb-1 font-serif">A (標準專業話術)：</strong>
                        {item.a}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
