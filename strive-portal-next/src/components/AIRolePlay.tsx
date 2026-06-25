"use client";


import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { WR_SCENARIOS, WR_CLIENT_HINTS } from '@/const';
import { Bot, User, Send, RefreshCw, Star, ArrowLeft, CheckCircle2, ChevronRight, HelpCircle } from 'lucide-react';

interface Message {
  id: string;
  sender: 'ai' | 'user' | 'system';
  text: string;
  timestamp: Date;
}

export default function AIRolePlay() {
  // 模式選擇: 'mode-select' | 'scenario-select' | 'chat' | 'score'
  const [stage, setStage] = useState<'mode-select' | 'scenario-select' | 'chat' | 'score'>('mode-select');
  const [roleMode, setRoleRoleMode] = useState<'advisor' | 'client' | null>(null); // 'advisor' (我係顧問) | 'client' (我係客人)
  const [selectedScenario, setSelectedScenario] = useState<any>(null);
  
  // 對話相關狀態
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [chatStartTime, setChatStartTime] = useState<Date | null>(null);

  // 四支柱 (四桶金) 進度追蹤 (僅在「我係顧問」模式下使用)
  const [pillars, setPillars] = useState({
    p1: false, // 保障桶
    p2: false, // 穩健桶
    p3: false, // 增長桶
    p4: false  // 傳承桶
  });

  // 評分報告狀態
  const [scoreReport, setScoreReport] = useState<{
    score: number;
    summary: string;
    details: { title: string; score: number; feedback: string }[];
  } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 自動滾動到對話底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // 選擇角色模式
  const handleSelectMode = (mode: 'advisor' | 'client') => {
    setRoleRoleMode(mode);
    setStage('scenario-select');
  };

  // 選擇場景並開始對話
  const handleSelectScenario = (scenarioId: string) => {
    const scenario = WR_SCENARIOS.find(s => s.id === scenarioId);
    if (!scenario) return;

    setSelectedScenario(scenario);
    setStage('chat');
    setChatStartTime(new Date());
    setMessages([]);
    setPillars({ p1: false, p2: false, p3: false, p4: false });

    // 初始化對話
    setIsTyping(true);
    setTimeout(() => {
      let initialText = '';
      if (roleMode === 'advisor') {
        // 我係顧問模式下，AI 扮演「客人」，所以由 AI (客人) 先開口提出疑問
        initialText = `你好，我最近對理財有啲興趣，但又唔知點樣入手。我聽人講起「四桶金」呢個概念，其實係咪真係有用㗎？你可唔可以同我解釋下？`;
      } else {
        // 我係客人模式下，AI 扮演「顧問」，主動向用戶 (客人) 進行財富管理密碼介紹
        initialText = `你好！我係萬通保險嘅理財顧問。今日好高興有機會同你分享一個非常強大嘅家庭財富管理密碼——「四桶金」防護與配置框架。
呢個框架可以幫你將資產合理分配，做到既有保障、又能穩健增值、仲可以靈活防守。
想請教下你，你目前最關心或者最想解決嘅理財問題係邊方面呢？（例如：儲蓄、保障、定係未來退休規劃？）`;
      }

      setMessages([
        {
          id: 'init',
          sender: 'ai',
          text: initialText,
          timestamp: new Date()
        }
      ]);
      setIsTyping(false);
    }, 1200);
  };

  // 自動檢測四桶金關鍵字 (僅在「我係顧問」模式下)
  const detectPillars = (text: string) => {
    if (roleMode !== 'advisor') return;

    const lowerText = text.toLowerCase();
    const updatedPillars = { ...pillars };
    let foundNew = false;

    if (!pillars.p1 && (lowerText.includes('保障') || lowerText.includes('危疾') || lowerText.includes('醫療') || lowerText.includes('人壽') || lowerText.includes('第一桶'))) {
      updatedPillars.p1 = true;
      foundNew = true;
    }
    if (!pillars.p2 && (lowerText.includes('穩健') || lowerText.includes('儲蓄') || lowerText.includes('年金') || lowerText.includes('第二桶'))) {
      updatedPillars.p2 = true;
      foundNew = true;
    }
    if (!pillars.p3 && (lowerText.includes('增長') || lowerText.includes('投資') || lowerText.includes('基金') || lowerText.includes('第三桶') || lowerText.includes('保費融資') || lowerText.includes('融資'))) {
      updatedPillars.p3 = true;
      foundNew = true;
    }
    if (!pillars.p4 && (lowerText.includes('傳承') || lowerText.includes('信託') || lowerText.includes('資產傳承') || lowerText.includes('第四桶'))) {
      updatedPillars.p4 = true;
      foundNew = true;
    }

    if (foundNew) {
      setPillars(updatedPillars);
      toast.success('🎉 恭喜！你成功引導並向客戶解鎖了一個新的「財富桶」觀念！', { duration: 3000 });
    }
  };

  // 發送訊息
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsgText = input.trim();
    setInput('');

    // 新增用戶訊息
    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: userMsgText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    detectPillars(userMsgText);

    // 啟動 AI 回覆
    setIsTyping(true);

    // 模擬 AI 動態回覆
    setTimeout(() => {
      let aiReply = '';
      if (roleMode === 'advisor') {
        // AI 扮演「客人」的回覆邏輯
        const lowerText = userMsgText.toLowerCase();
        if (lowerText.includes('保障') || lowerText.includes('第一')) {
          aiReply = `原來第一桶金係「保障桶」？聽你講每日一杯咖啡錢就可以買到幾百萬危疾同醫療，好似幾划算喎。但我本身公司已經有團體醫療，係咪真係有需要自己再買多份啊？`;
        } else if (lowerText.includes('穩健') || lowerText.includes('儲蓄') || lowerText.includes('第二')) {
          aiReply = `「穩健桶」即係強迫儲蓄？我平時真係存唔到錢，每個月出糧好快就用晒。你講嘅萬通儲蓄或者年金計劃，係點樣幫我強迫儲蓄，同埋回報大約有幾多？`;
        } else if (lowerText.includes('投資') || lowerText.includes('融資') || lowerText.includes('第三')) {
          aiReply = `「增長桶」聽落好似可以賺多啲。你頭先提到嘅「保費融資」係咩原理？我聽講可以借銀行錢買保險放大回報，好似好高深，生意人好似好鍾意，具體點操作㗎？`;
        } else if (lowerText.includes('傳承') || lowerText.includes('第四')) {
          aiReply = `「傳承桶」好似好遙遠，我仲後生/我啲仔女仲細。保險點樣做到富足三代嘅資產傳承？係咪可以隨時改受保人㗎？`;
        } else {
          aiReply = `聽完你講，我對「四桶金」財富配置有咗新嘅認識。不過如果我真係想開始規劃，你覺得我應該先放幾多預算入去呢？同埋點樣分配比較好？`;
        }
      } else {
        // AI 扮演「顧問」的回覆邏輯
        const lowerText = userMsgText.toLowerCase();
        if (lowerText.includes('沒錢') || lowerText.includes('沒預算') || lowerText.includes('月光')) {
          aiReply = `我完全明白！好多新入職嘅朋友一開始都有呢個顧慮。
其實「四桶金」正正係為左解決呢個問題而設。我地唔需要一開始就投入好大筆錢。
例如「第一桶金：保障桶」，每天可能只需一杯咖啡錢（約 $15-$20），就可以為你鎖定幾百萬嘅高端醫療或者危疾保障。
而「第二桶金：穩健桶」就可以透過月繳型儲蓄，幫你改掉月光習慣，強迫自己積少成多。
你覺得如果每日幫自己儲幾十蚊，對你目前嘅生活會唔會造成好大負擔呢？`;
        } else if (lowerText.includes('加息') || lowerText.includes('保費融資') || lowerText.includes('融資') || lowerText.includes('槓桿')) {
          aiReply = `你非常精明，一眼就睇到保費融資（金融樓）嘅核心關鍵！
保費融資確實存在「利差」波動風險。當銀行加息時，借貸成本會上升，這就是為什麼我們 Strive 團隊在為客戶做規劃時，會嚴格執行以下三點：
1. **壓力測試**：預先模擬加息 1.5% - 2% 對回報的影響，確保方案在加息環境下依然穩健。
2. **靈活套現**：萬通保險的方案在第 9 年和第 12 年具有極高且保證的現金價值，客戶可以選擇在合適的利率窗口期退保還貸、套現利潤。
3. **安全邊際**：本金（灰色）由您自付，貸款（綠色）由銀行提供，利息（黃色）按月支付。我們一定會建議您保留充足的利息儲備金。
您對這套「金融樓」的安全防禦機制有甚麼看法？`;
        } else if (lowerText.includes('股票') || lowerText.includes('投資') || lowerText.includes('買樓')) {
          aiReply = `自己做投資（買股票、買磚頭）絕對係非常棒嘅「攻守兼備」手段，這屬於我們「第三桶金：增長桶」。
不過，作為專業嘅理財專家，我會建議您思考一個問題：
如果股市大跌，或者樓市面臨調整時，您急需一筆應急資金，這時割肉套現會唔會好心痛？
這就是為什麼我們必須先建好「第一桶金（保障桶）」和「第二桶金（穩健桶）」。
保障桶確保您在生病時不需動用投資資產；穩健桶（如萬通年金）提供與天齊壽、保證增長且零風險的現金流。
有了這兩桶金做「防守」，您在第三桶金「進攻」時，心態就會更加從容、回報也會更理想。您同意這個「先防守、後進攻」的邏輯嗎？`;
        } else {
          aiReply = `非常感謝您嘅分享。根據您剛剛提到嘅情況，您已經具備了很好嘅理財意識。
如果我們現在要為您和家人構建專屬的「四桶金」財富密碼，我會建議我們先從最核心的「保障桶」和「穩健桶」開始：
1. **保障桶**：配置萬通自願醫保及多重危疾，解決生病時的後顧之憂。
2. **穩健桶**：配置萬通終身年金計劃，鎖定未來的退休現金流。
您覺得每個月撥出大約 $2,000 還是 $3,000 預算來啟動這個完美的財富防護盾，會比較符合您目前的預算呢？`;
        }
      }

      setMessages(prev => [...prev, {
        id: `msg-${Date.now()}`,
        sender: 'ai',
        text: aiReply,
        timestamp: new Date()
      }]);
      setIsTyping(false);
    }, 1500);
  };

  // 結束演練並生成評分
  const handleEndChat = () => {
    setIsTyping(true);
    toast.loading('AI 導師正在深度分析您的對話內容，生成專業評分報告...', { id: 'scoring' });

    setTimeout(() => {
      // 根據對話長度、四桶金解鎖進度及模式生成模擬評分
      let score = 85;
      let summary = '';
      let details: any[] = [];

      const msgCount = messages.length;

      if (roleMode === 'advisor') {
        const unlockedCount = Object.values(pillars).filter(Boolean).length;
        score = 60 + (unlockedCount * 8) + (msgCount > 6 ? 8 : 4);
        if (score > 98) score = 98;

        summary = `在本次「我係顧問」演練中，您扮演顧問，面對扮演客戶的 AI。您表現出優秀的同理心與引導技巧，成功解鎖了 ${unlockedCount} 個財富桶觀念！`;
        
        details = [
          {
            title: "觀念引導與切入技巧",
            score: 75 + (unlockedCount * 5),
            feedback: unlockedCount >= 3 ? "非常好！您能靈活運用四桶金概念，深入淺出地向客戶解釋資產配置的必要性，說服力極強。" : "建議在對話中更主動地運用「四桶金」的比喻，先幫客戶建立框架，再切入具體產品。"
          },
          {
            title: "異議處理與同理心",
            score: 80 + (msgCount > 6 ? 10 : 5),
            feedback: "您在面對客戶的猶豫時展現了良好的同理心，能先認同客戶感受再做專業解釋，這是非常高明的銷售手法。"
          },
          {
            title: "四桶金專業度",
            score: 70 + (unlockedCount * 6),
            feedback: `您成功提及了 ${unlockedCount}/4 個核心桶。對於未提及的部分（如傳承桶或穩健年金），建議在未來實戰中也適時帶出，讓規劃更完整。`
          }
        ];
      } else {
        // 客人模式評分
        score = 75 + (msgCount > 6 ? 15 : 5);
        if (score > 96) score = 96;

        summary = `在本次「我係客人」演練中，您扮演客戶，面對扮演專業顧問的 AI。您能提出關鍵且深刻的理財疑問（如加息風險、股票回報對比），這極大地鍛煉了應對真實客戶挑戰的能力！`;

        details = [
          {
            title: "問題深度與真實度",
            score: 80 + (msgCount > 6 ? 12 : 6),
            feedback: "您提出的問題非常切中要害，尤其是關於加息對保費融資的影響、以及股票投資與保險的對比，這能逼出顧問最深層的專業解答。"
          },
          {
            title: "互動積極度",
            score: 75 + (msgCount * 3),
            feedback: "您與 AI 顧問進行了多輪深度互動。建議在未來演練中，可以嘗試扮演更加刁鑽、抗拒的客戶，以測試 AI 顧問的極限應變能力。"
          }
        ];
      }

      setScoreReport({ score, summary, details });
      setStage('score');
      toast.dismiss('scoring');
      toast.success('🎉 評分報告生成成功！');
    }, 2500);
  };

  // 重置演練
  const handleReset = () => {
    setStage('mode-select');
    setRoleRoleMode(null);
    setSelectedScenario(null);
    setMessages([]);
    setScoreReport(null);
    setShowHint(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">🎯 家庭財富管理密碼 AI 實戰演練</h2>
          <p className="text-sm text-slate-500 mt-1">Strive 團隊專屬 AI 培訓系統，透過顧問/客人雙向角色扮演，完美掌握「四桶金」財富密碼精髓。</p>
        </div>
        {stage !== 'mode-select' && (
          <Button variant="outline" size="sm" onClick={handleReset} className="border-slate-200 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5">
            <ArrowLeft className="h-4 w-4" /> 返回主選單
          </Button>
        )}
      </div>

      {/* 階段 1：選擇角色模式 */}
      {stage === 'mode-select' && (
        <div className="max-w-4xl mx-auto space-y-8 py-8">
          <div className="text-center space-y-2">
            <h3 className="text-xl font-bold text-slate-800">請選擇您的實戰角色</h3>
            <p className="text-sm text-slate-500">不論是扮演專業顧問啟發客戶，還是扮演客戶挑戰AI，都能全方位提升您的銷售內功。</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 模式一：我係顧問 */}
            <Card onClick={() => handleSelectMode('advisor')} className="border-2 border-slate-200 hover:border-blue-600 hover:shadow-md cursor-pointer transition-all p-6 space-y-4 flex flex-col justify-between group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  👔
                </div>
                <h4 className="text-lg font-bold text-slate-800 group-hover:text-blue-700 transition-colors">我係顧問 (扮演銷售精英)</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  您將扮演萬通保險的理財顧問，AI 將扮演具有不同背景、抗拒心或理財困惑的「客戶」。
                  您的目標是運用「四桶金」財富密碼，成功引導、教育並說服客戶投保。
                </p>
              </div>
              <div className="flex items-center text-sm font-semibold text-blue-600 pt-4">
                立即開始顧問演練 <ChevronRight className="h-4 w-4 ml-1" />
              </div>
            </Card>

            {/* 模式二：我係客人 */}
            <Card onClick={() => handleSelectMode('client')} className="border-2 border-slate-200 hover:border-blue-600 hover:shadow-md cursor-pointer transition-all p-6 space-y-4 flex flex-col justify-between group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">
                  🧑‍💻
                </div>
                <h4 className="text-lg font-bold text-slate-800 group-hover:text-blue-700 transition-colors">我係客人 (扮演刁鑽客戶)</h4>
                <p className="text-sm text-slate-500 leading-relaxed">
                  您將扮演具有特定背景的「客戶」，AI 將扮演極具說服力、掌握四桶金最強精髓的「萬通保險專家」。
                  您可以盡情提出您的疑慮、挑戰，觀摩學習 AI 專家是如何進行完美切入與異議處理。
                </p>
              </div>
              <div className="flex items-center text-sm font-semibold text-blue-600 pt-4">
                立即開始客戶體驗 <ChevronRight className="h-4 w-4 ml-1" />
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* 階段 2：選擇演練場景 */}
      {stage === 'scenario-select' && (
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="text-center space-y-1">
            <h3 className="text-lg font-bold text-slate-800">
              {roleMode === 'advisor' ? '👔 請選擇您想挑戰的客戶背景' : '🧑‍💻 請選擇您想體驗的客戶身份'}
            </h3>
            <p className="text-xs text-slate-500">每個場景都針對不同的家庭財務痛點，完美融合四桶金與保費融資精髓。</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {WR_SCENARIOS.map((sc) => (
              <Card key={sc.id} onClick={() => handleSelectScenario(sc.id)} className="border border-slate-200 hover:border-blue-600 hover:shadow-sm cursor-pointer transition-all p-5 flex gap-4 items-start">
                <div className="text-3xl p-3 bg-slate-50 rounded-xl">{sc.avatar}</div>
                <div className="space-y-1.5 flex-1">
                  <h4 className="font-bold text-slate-800 text-base flex items-center gap-2">
                    {sc.name}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{sc.desc}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 階段 3：對話實戰 */}
      {stage === 'chat' && selectedScenario && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* 左側對話框 */}
          <div className="lg:col-span-3 flex flex-col h-[600px] border border-slate-200 rounded-xl bg-white overflow-hidden shadow-sm">
            {/* 對話框頂部 */}
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl p-2 bg-white rounded-lg shadow-sm">{selectedScenario.avatar}</span>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">
                    {roleMode === 'advisor' ? `正在與「${selectedScenario.name}」對話中` : `正在向「萬通專家」諮詢中 (${selectedScenario.name})`}
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">角色演練系統 · 實時 AI 反饋</p>
                </div>
              </div>
              <Button size="sm" variant="destructive" onClick={handleEndChat} className="text-xs font-semibold">
                結束演練並評分
              </Button>
            </div>

            {/* 對話訊息流 */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/30">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  {msg.sender !== 'user' && (
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm shadow-sm">
                      {roleMode === 'advisor' ? selectedScenario.avatar : <Bot className="h-4 w-4 text-blue-700" />}
                    </div>
                  )}
                  <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-sm leading-relaxed ${
                    msg.sender === 'user' 
                      ? 'bg-blue-700 text-white rounded-tr-none' 
                      : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                  }`}>
                    {msg.text.split('\n').map((line, idx) => (
                      <p key={idx} className={idx > 0 ? 'mt-1.5' : ''}>{line}</p>
                    ))}
                  </div>
                  {msg.sender === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-sm shadow-sm">
                      <User className="h-4 w-4 text-slate-600" />
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm shadow-sm">
                    {roleMode === 'advisor' ? selectedScenario.avatar : <Bot className="h-4 w-4 text-blue-700" />}
                  </div>
                  <div className="bg-white text-slate-800 rounded-2xl rounded-tl-none px-4 py-3 border border-slate-100 shadow-sm flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* 輸入欄 */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 bg-white flex gap-3">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={roleMode === 'advisor' ? "請輸入您對客戶的引導話術..." : "請輸入您對顧問的提問或疑慮..."}
                disabled={isTyping}
                className="flex-1 border-slate-200 focus-visible:ring-blue-600"
              />
              <Button type="submit" disabled={isTyping || !input.trim()} className="bg-blue-700 hover:bg-blue-800 text-white">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>

          {/* 右側提示與進度面板 */}
          <div className="lg:col-span-1 space-y-4">
            {/* 1. 任務進度 (僅在「我係顧問」模式顯示) */}
            {roleMode === 'advisor' && (
              <Card className="border-slate-200 shadow-sm">
                <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3">
                  <CardTitle className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    🎯 財富桶引導進度
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs border-b border-slate-100 pb-2">
                    <span className="text-slate-500">已解鎖觀念</span>
                    <span className="font-bold text-blue-700">
                      {Object.values(pillars).filter(Boolean).length} / 4
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs">
                      <CheckCircle2 className={`h-4 w-4 ${pillars.p1 ? 'text-green-500' : 'text-slate-300'}`} />
                      <span className={pillars.p1 ? 'text-slate-800 font-medium' : 'text-slate-400'}>第一桶：保障桶 (危疾/醫療)</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <CheckCircle2 className={`h-4 w-4 ${pillars.p2 ? 'text-green-500' : 'text-slate-300'}`} />
                      <span className={pillars.p2 ? 'text-slate-800 font-medium' : 'text-slate-400'}>第二桶：穩健桶 (儲蓄/年金)</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <CheckCircle2 className={`h-4 w-4 ${pillars.p3 ? 'text-green-500' : 'text-slate-300'}`} />
                      <span className={pillars.p3 ? 'text-slate-800 font-medium' : 'text-slate-400'}>第三桶：增長桶 (投資/融資)</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <CheckCircle2 className={`h-4 w-4 ${pillars.p4 ? 'text-green-500' : 'text-slate-300'}`} />
                      <span className={pillars.p4 ? 'text-slate-800 font-medium' : 'text-slate-400'}>第四桶：傳承桶 (財富傳承)</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* 2. 實戰話術小貼士 */}
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-3 flex flex-row items-center justify-between">
                <CardTitle className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <HelpCircle className="h-3.5 w-3.5 text-blue-700" /> 
                  {roleMode === 'advisor' ? '四桶金應對技巧' : '體驗引導提示'}
                </CardTitle>
                <Button size="sm" variant="ghost" onClick={() => setShowHint(!showHint)} className="text-[10px] text-blue-600 h-6 px-2">
                  {showHint ? '隱藏' : '顯示'}
                </Button>
              </CardHeader>
              <CardContent className="p-4">
                {showHint ? (
                  <div className="space-y-3">
                    {(WR_CLIENT_HINTS as any)[selectedScenario.id]?.map((hint: string, idx: number) => (
                      <p key={idx} className="text-[11px] text-slate-600 leading-relaxed border-b border-dashed border-slate-100 pb-2 last:border-0 last:pb-0">
                        {hint}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 text-center py-4">點擊「顯示」獲取導師提示</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* 階段 4：評分報告 */}
      {stage === 'score' && scoreReport && (
        <Card className="max-w-3xl mx-auto border-slate-200 shadow-md overflow-hidden">
          <div className="bg-blue-700 p-8 text-white text-center space-y-4">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
              <Star className="h-10 w-10 text-amber-300 fill-amber-300" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-bold">演練評分報告</h3>
              <p className="text-sm text-blue-100">AI 導師深度評估回饋</p>
            </div>
            <div className="text-6xl font-extrabold font-mono tracking-tight text-amber-300">
              {scoreReport.score}<span className="text-2xl font-normal text-white/80">分</span>
            </div>
          </div>

          <CardContent className="p-6 space-y-6">
            <div className="space-y-2">
              <h4 className="font-bold text-slate-800 text-sm">📊 綜合表現評價</h4>
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-100">
                {scoreReport.summary}
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold text-slate-800 text-sm">🔍 細項評估指標</h4>
              <div className="space-y-3">
                {scoreReport.details.map((item, idx) => (
                  <div key={idx} className="border border-slate-100 rounded-lg p-4 space-y-2 hover:bg-slate-50/30 transition-colors">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-slate-800 text-xs">{item.title}</span>
                      <span className="font-bold text-blue-700 text-sm">{item.score}分</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{item.feedback}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button onClick={handleReset} className="flex-1 bg-blue-700 hover:bg-blue-800 text-white">
                <RefreshCw className="h-4 w-4 mr-1.5" /> 重新選擇場景演練
              </Button>
              {selectedScenario && (
                <Button variant="outline" onClick={() => handleSelectScenario(selectedScenario.id)} className="flex-1 border-slate-200 hover:bg-slate-50 text-slate-700">
                  同一場景重練
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
