"use client";


import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Download, Info, RefreshCw } from 'lucide-react';

export default function FinanceCalculator() {
  // 輸入變量
  const [premium, setPremium] = useState<string>('1000000'); // 總保費
  const [loanRatio, setLoanRatio] = useState<string>('80'); // 融資比例 %
  const [interestRate, setInterestRate] = useState<string>('4.5'); // 融資利率 %
  const [term, setTerm] = useState<string>('15'); // 融資年期
  const [cashValue9, setCashValue9] = useState<string>('1150000'); // 第9年現金價值
  const [cashValue12, setCashValue12] = useState<string>('1380000'); // 第12年現金價值
  const [cashValue15, setCashValue15] = useState<string>('1650000'); // 第15年現金價值

  // 計算結果狀態
  const [calculated, setCalculated] = useState<boolean>(false);
  const [results, setResults] = useState<{
    principal: number;
    loanAmount: number;
    totalInterest: number;
    totalCost: number;
    returns: {
      year: number;
      cashValue: number;
      netReturn: number;
      irr: number;
    }[];
  } | null>(null);

  // IRR 計算輔助函數 (二分法)
  const calculateIRR = (cashFlows: number[]): number => {
    let low = -0.99;
    let high = 2.0;
    let guess = 0.1;
    const precision = 0.00001;
    const maxIteration = 100;

    for (let i = 0; i < maxIteration; i++) {
      let npv = 0;
      for (let j = 0; j < cashFlows.length; j++) {
        npv += cashFlows[j] / Math.pow(1 + guess, j);
      }

      if (Math.abs(npv) < precision) {
        return guess * 100;
      }

      if (npv > 0) {
        low = guess;
      } else {
        high = guess;
      }
      guess = (low + high) / 2;
    }
    return guess * 100;
  };

  // 核心計算邏輯
  const handleCalculate = () => {
    const pVal = parseFloat(premium);
    const rVal = parseFloat(loanRatio) / 100;
    const iVal = parseFloat(interestRate) / 100;
    const tVal = parseInt(term, 10);
    const cv9 = parseFloat(cashValue9);
    const cv12 = parseFloat(cashValue12);
    const cv15 = parseFloat(cashValue15);

    if (isNaN(pVal) || isNaN(rVal) || isNaN(iVal) || isNaN(tVal)) {
      toast.error('請填寫所有必要的數值！');
      return;
    }

    const loanAmount = pVal * rVal; // 貸款金額
    const principal = pVal - loanAmount; // 自付本金
    const annualInterest = loanAmount * iVal; // 每年利息
    const totalInterest = annualInterest * tVal; // 總利息支出
    const totalCost = principal + totalInterest; // 總投入成本

    // 計算第9, 12, 15年的淨回報與IRR
    const years = [9, 12, 15];
    const cashValues = [cv9, cv12, cv15];

    const returns = years.map((y, idx) => {
      const cv = cashValues[idx] || 0;
      const netReturn = cv - loanAmount - totalCost; // 淨利潤 = 現金價值 - 還銀行貸款 - 總投入成本
      
      // 構建 IRR 現金流
      // 第 0 年: -自付本金
      // 第 1 至 y 年: -每年利息
      // 第 y 年: + (現金價值 - 銀行貸款)
      const cashFlows = [-principal];
      for (let i = 1; i <= y; i++) {
        if (i === y) {
          cashFlows.push(-annualInterest + (cv - loanAmount));
        } else {
          cashFlows.push(-annualInterest);
        }
      }

      const irr = calculateIRR(cashFlows);

      return {
        year: y,
        cashValue: cv,
        netReturn,
        irr
      };
    });

    setResults({
      principal,
      loanAmount,
      totalInterest,
      totalCost,
      returns
    });
    setCalculated(true);
    toast.success('保費融資方案計算完成！');
  };

  // 匯出 PDF / 報告文字
  const handleExportReport = () => {
    if (!results) return;
    const text = `=========================================
      智享空間 — 保費融資方案分析報告
=========================================
1. 方案基礎數據：
   - 總繳保費: HKD$ ${parseFloat(premium).toLocaleString()}
   - 自付本金: HKD$ ${results.principal.toLocaleString()} (佔 ${(100 - parseFloat(loanRatio)).toFixed(1)}%)
   - 銀行貸款: HKD$ ${results.loanAmount.toLocaleString()} (佔 ${parseFloat(loanRatio).toFixed(1)}%)
   - 融資年利率: ${interestRate}%
   - 每年利息支出: HKD$ ${(results.loanAmount * (parseFloat(interestRate) / 100)).toLocaleString()}
   - ${term}年總利息支出: HKD$ ${results.totalInterest.toLocaleString()}
   - 總投入成本: HKD$ ${results.totalCost.toLocaleString()}

2. 融資回報與內部回報率 (IRR) 預估：
${results.returns.map(r => `   - 第 ${r.year} 年:
     * 預估現金價值: HKD$ ${r.cashValue.toLocaleString()}
     * 償還銀行貸款: HKD$ ${results.loanAmount.toLocaleString()}
     * 淨回報利潤: HKD$ ${r.netReturn.toLocaleString()}
     * 內部回報率 (IRR): ${r.irr.toFixed(2)}%`).join('\n\n')}

3. 專業建議與提醒：
   - 本方案利用了保單的槓桿效益放大回報。
   - 融資利率為浮動利率，若未來加息將會增加利息支出。
   - 建議保留足夠的流動資金應對利息波動。
=========================================`;

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `保費融資方案分析報告_${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('分析報告已成功匯出！');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">🏦 保費融資計算器 (Premium Financing)</h2>
          <p className="text-sm text-slate-500 mt-1">運用銀行低息貸款與保單高保證增長的利差，放大財富傳承與退休金回報。</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 輸入參數 */}
        <Card className="lg:col-span-1 border-slate-200 shadow-sm">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-base font-semibold text-slate-800">融資參數輸入</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="pf-premium">總繳保費 (Premium)</Label>
              <Input
                id="pf-premium"
                type="number"
                value={premium}
                onChange={(e) => setPremium(e.target.value)}
                className="border-slate-200 focus-visible:ring-blue-600"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pf-ratio">銀行貸款比例 (%)</Label>
              <Input
                id="pf-ratio"
                type="number"
                value={loanRatio}
                onChange={(e) => setLoanRatio(e.target.value)}
                className="border-slate-200 focus-visible:ring-blue-600"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pf-rate">融資年利率 (%)</Label>
              <Input
                id="pf-rate"
                type="number"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                className="border-slate-200 focus-visible:ring-blue-600"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pf-term">融資年期 (Years)</Label>
              <Input
                id="pf-term"
                type="number"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                className="border-slate-200 focus-visible:ring-blue-600"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-3">
              <Label className="text-slate-700 font-semibold block">預估保單現金價值 (Cash Value)</Label>
              
              <div className="space-y-2">
                <Label htmlFor="pf-cv9" className="text-xs text-slate-500">第 9 年預估現金價值</Label>
                <Input
                  id="pf-cv9"
                  type="number"
                  value={cashValue9}
                  onChange={(e) => setCashValue9(e.target.value)}
                  className="border-slate-200 focus-visible:ring-blue-600"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pf-cv12" className="text-xs text-slate-500">第 12 年預估現金價值</Label>
                <Input
                  id="pf-cv12"
                  type="number"
                  value={cashValue12}
                  onChange={(e) => setCashValue12(e.target.value)}
                  className="border-slate-200 focus-visible:ring-blue-600"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pf-cv15" className="text-xs text-slate-500">第 15 年預估現金價值</Label>
                <Input
                  id="pf-cv15"
                  type="number"
                  value={cashValue15}
                  onChange={(e) => setCashValue15(e.target.value)}
                  className="border-slate-200 focus-visible:ring-blue-600"
                />
              </div>
            </div>

            <Button onClick={handleCalculate} className="w-full bg-blue-700 hover:bg-blue-800 text-white mt-4 flex items-center justify-center gap-2">
              <RefreshCw className="h-4 w-4" /> 立即計算方案
            </Button>
          </CardContent>
        </Card>

        {/* 計算結果 */}
        <Card className="lg:col-span-2 border-slate-200 shadow-sm">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between py-4">
            <CardTitle className="text-base font-semibold text-slate-800">融資方案回報分析</CardTitle>
            {calculated && (
              <Button size="sm" variant="outline" onClick={handleExportReport} className="border-slate-200 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5">
                <Download className="h-3.5 w-3.5" /> 匯出分析報告
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-6">
            {!calculated ? (
              <div className="h-[400px] flex flex-col items-center justify-center text-slate-400 text-sm space-y-2">
                <Info className="h-8 w-8 text-slate-300" />
                <p>請在左側輸入保費及融資參數，並點擊「立即計算方案」。</p>
              </div>
            ) : (
              results && (
                <div className="space-y-6">
                  {/* 摘要卡片組 - 顏色統一 */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="border-t-4 border-slate-400 bg-slate-50/50 p-4 rounded-lg shadow-sm">
                      <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span> 自付本金 (灰色)
                      </div>
                      <div className="text-lg font-bold text-slate-800 mt-1">
                        HKD$ {results.principal.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        佔總保費 ${(100 - parseFloat(loanRatio)).toFixed(1)}%
                      </div>
                    </div>

                    <div className="border-t-4 border-green-500 bg-green-50/10 p-4 rounded-lg shadow-sm">
                      <div className="text-xs text-green-700 font-medium flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-green-500"></span> 銀行貸款 (綠色)
                      </div>
                      <div className="text-lg font-bold text-green-800 mt-1">
                        HKD$ {results.loanAmount.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-green-500 mt-0.5">
                        佔總保費 ${parseFloat(loanRatio).toFixed(1)}%
                      </div>
                    </div>

                    <div className="border-t-4 border-amber-500 bg-amber-50/10 p-4 rounded-lg shadow-sm">
                      <div className="text-xs text-amber-700 font-medium flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> 總利息支出 (黃色)
                      </div>
                      <div className="text-lg font-bold text-amber-800 mt-1">
                        HKD$ {results.totalInterest.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-amber-500 mt-0.5">
                        每年利息: HKD$ {(results.loanAmount * (parseFloat(interestRate) / 100)).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* 視覺化 Bar 圖 - 完美四色比例 */}
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-slate-700">融資成本與結構佔比圖</Label>
                    <div className="h-8 w-full rounded-lg overflow-hidden flex shadow-inner">
                      {/* 本金 - 灰色 */}
                      <div
                        className="bg-slate-400 h-full flex items-center justify-center text-[10px] font-bold text-white transition-all"
                        style={{ width: `${(results.principal / results.totalCost) * 100}%` }}
                        title={`自付本金: HKD$ ${results.principal.toLocaleString()}`}
                      >
                        本金
                      </div>
                      {/* 貸款 - 綠色 */}
                      <div
                        className="bg-green-500 h-full flex items-center justify-center text-[10px] font-bold text-white transition-all"
                        style={{ width: `${(results.loanAmount / results.totalCost) * 100}%` }}
                        title={`銀行貸款: HKD$ ${results.loanAmount.toLocaleString()}`}
                      >
                        貸款
                      </div>
                      {/* 利息 - 黃色 */}
                      <div
                        className="bg-amber-500 h-full flex items-center justify-center text-[10px] font-bold text-white transition-all"
                        style={{ width: `${(results.totalInterest / results.totalCost) * 100}%` }}
                        title={`總利息支出: HKD$ ${results.totalInterest.toLocaleString()}`}
                      >
                        利息
                      </div>
                    </div>
                    <div className="flex items-center justify-center gap-4 text-xs text-slate-500 mt-1">
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-slate-400"></span> 本金 (灰色)</span>
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-green-500"></span> 貸款 (綠色)</span>
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-amber-500"></span> 利息支出 (黃色)</span>
                      <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-blue-600"></span> 淨回報 (藍色)</span>
                    </div>
                  </div>

                  {/* 回報率表格 */}
                  <div className="space-y-2 pt-2">
                    <Label className="text-sm font-semibold text-slate-700">IRR 內部回報率分析表</Label>
                    <div className="border border-slate-200 rounded-lg overflow-hidden">
                      <Table>
                        <TableHeader className="bg-slate-50">
                          <TableRow>
                            <TableHead className="font-semibold text-slate-700">年度</TableHead>
                            <TableHead className="font-semibold text-slate-700">預估保單現金價值</TableHead>
                            <TableHead className="font-semibold text-slate-700">償還銀行貸款</TableHead>
                            <TableHead className="font-semibold text-slate-700">淨利潤回報 (藍色)</TableHead>
                            <TableHead className="font-semibold text-slate-700 text-right">內部回報率 (IRR)</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {results.returns.map((r) => (
                            <TableRow key={r.year} className="hover:bg-slate-50/50">
                              <TableCell className="font-medium text-slate-800">第 {r.year} 年</TableCell>
                              <TableCell className="text-slate-600">HKD$ {r.cashValue.toLocaleString()}</TableCell>
                              <TableCell className="text-slate-600">HKD$ {results.loanAmount.toLocaleString()}</TableCell>
                              <TableCell className="font-bold text-blue-600">
                                HKD$ {r.netReturn.toLocaleString()}
                              </TableCell>
                              <TableCell className="font-bold text-right text-green-600">
                                {r.irr.toFixed(2)}%
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>

                  {/* 提示訊息 */}
                  <div className="bg-amber-50/50 border border-amber-100 rounded-lg p-4 text-xs text-amber-800 leading-relaxed">
                    <strong className="font-semibold block mb-1">⚠️ 保費融資風險提示：</strong>
                    <p>保費融資方案涉及利率波動風險。若未來加息，銀行貸款利率上升，每年利息支出增加，將可能壓低實際 IRR 回報。請務必向客戶進行加息壓力測試，並保留充足的流動儲備金。</p>
                  </div>
                </div>
              )
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
