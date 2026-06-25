"use client";


import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Copy, Save } from 'lucide-react';

export default function ChequeWizard() {
  const [lang, setLang] = useState<'trad' | 'simp' | 'eng'>('trad');
  const [currency, setCurrency] = useState<'HKD' | 'USD'>('HKD');
  const [amount, setAmount] = useState<string>('');
  const [rate, setRate] = useState<string>('7.8');
  const [chequeDate, setChequeDate] = useState<string>('');

  // 初始化日期為今天
  useEffect(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    setChequeDate(`${yyyy}-${mm}-${dd}`);

    // 讀取上次保存的匯率
    const savedRate = localStorage.getItem('strive_cheque_rate');
    if (savedRate) {
      setRate(savedRate);
    }
  }, []);

  // 保存匯率到 localStorage
  const handleSaveRate = () => {
    localStorage.setItem('strive_cheque_rate', rate);
    toast.success(`匯率 ${rate} 已成功保存！下次將自動載入。`);
  };

  // 數字轉繁體中文大寫
  const numToChineseTrad = (numStr: string): string => {
    const num = parseFloat(numStr);
    if (isNaN(num) || num < 0) return '';
    if (num === 0) return '零元整';

    const cnNums = ['零', '壹', '貳', '參', '肆', '伍', '陸', '柒', '捌', '玖'];
    const cnIntRadice = ['', '拾', '佰', '仟'];
    const cnIntUnits = ['', '萬', '億', '兆'];
    const cnDecUnits = ['角', '分'];
    const cnInteger = '元';
    const cnWhole = '整';

    let parts = numStr.split('.');
    let integerPart = parts[0];
    let decimalPart = parts[1] ? parts[1].substr(0, 2) : '';

    // 補齊小數點後兩位
    while (decimalPart.length < 2) {
      decimalPart += '0';
    }

    let chineseStr = '';

    // 處理整數部分
    if (parseInt(integerPart, 10) > 0) {
      let zeroCount = 0;
      let IntLen = integerPart.length;
      for (let i = 0; i < IntLen; i++) {
        let n = integerPart.substr(i, 1);
        let p = IntLen - i - 1;
        let q = p / 4;
        let m = p % 4;
        if (n === '0') {
          zeroCount++;
        } else {
          if (zeroCount > 0) {
            chineseStr += cnNums[0];
          }
          zeroCount = 0;
          chineseStr += cnNums[parseInt(n, 10)] + cnIntRadice[m];
        }
        if (m === 0 && zeroCount < 4) {
          chineseStr += cnIntUnits[Math.floor(q)];
        }
      }
      chineseStr += cnInteger;
    }

    // 處理小數部分
    let decimalVal = parseInt(decimalPart, 10);
    if (decimalVal > 0) {
      let d1 = decimalPart.substr(0, 1);
      let d2 = decimalPart.substr(1, 1);
      if (d1 !== '0') {
        chineseStr += cnNums[parseInt(d1, 10)] + cnDecUnits[0];
      } else if (integerPart !== '0') {
        chineseStr += cnNums[0];
      }
      if (d2 !== '0') {
        chineseStr += cnNums[parseInt(d2, 10)] + cnDecUnits[1];
      }
    } else {
      chineseStr += cnWhole;
    }

    return chineseStr;
  };

  // 數字轉簡體中文大寫
  const numToChineseSimp = (numStr: string): string => {
    const num = parseFloat(numStr);
    if (isNaN(num) || num < 0) return '';
    if (num === 0) return '零元整';

    const cnNums = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
    const cnIntRadice = ['', '拾', '佰', '仟'];
    const cnIntUnits = ['', '万', '亿', '兆'];
    const cnDecUnits = ['角', '分'];
    const cnInteger = '元';
    const cnWhole = '整';

    let parts = numStr.split('.');
    let integerPart = parts[0];
    let decimalPart = parts[1] ? parts[1].substr(0, 2) : '';

    while (decimalPart.length < 2) {
      decimalPart += '0';
    }

    let chineseStr = '';

    if (parseInt(integerPart, 10) > 0) {
      let zeroCount = 0;
      let IntLen = integerPart.length;
      for (let i = 0; i < IntLen; i++) {
        let n = integerPart.substr(i, 1);
        let p = IntLen - i - 1;
        let q = p / 4;
        let m = p % 4;
        if (n === '0') {
          zeroCount++;
        } else {
          if (zeroCount > 0) {
            chineseStr += cnNums[0];
          }
          zeroCount = 0;
          chineseStr += cnNums[parseInt(n, 10)] + cnIntRadice[m];
        }
        if (m === 0 && zeroCount < 4) {
          chineseStr += cnIntUnits[Math.floor(q)];
        }
      }
      chineseStr += cnInteger;
    }

    let decimalVal = parseInt(decimalPart, 10);
    if (decimalVal > 0) {
      let d1 = decimalPart.substr(0, 1);
      let d2 = decimalPart.substr(1, 1);
      if (d1 !== '0') {
        chineseStr += cnNums[parseInt(d1, 10)] + cnDecUnits[0];
      } else if (integerPart !== '0') {
        chineseStr += cnNums[0];
      }
      if (d2 !== '0') {
        chineseStr += cnNums[parseInt(d2, 10)] + cnDecUnits[1];
      }
    } else {
      chineseStr += cnWhole;
    }

    return chineseStr;
  };

  // 數字轉英文大寫
  const numToEnglish = (numStr: string): string => {
    const num = parseFloat(numStr);
    if (isNaN(num) || num < 0) return '';
    if (num === 0) return 'Zero Dollars Only';

    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const groups = ['', 'Thousand', 'Million', 'Billion'];

    const helper = (n: number): string => {
      if (n === 0) return '';
      if (n < 20) return ones[n] + ' ';
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? '-' + ones[n % 10] : '') + ' ';
      return ones[Math.floor(n / 100)] + ' Hundred ' + (n % 100 !== 0 ? 'and ' + helper(n % 100) : '');
    };

    let parts = numStr.split('.');
    let integerPart = parseInt(parts[0], 10);
    let decimalPartStr = parts[1] ? parts[1].substr(0, 2) : '';
    while (decimalPartStr.length < 2) {
      decimalPartStr += '0';
    }
    let decimalPart = parseInt(decimalPartStr, 10);

    let englishStr = '';

    if (integerPart === 0) {
      englishStr = 'Zero ';
    } else {
      let groupIdx = 0;
      while (integerPart > 0) {
        let chunk = integerPart % 1000;
        if (chunk > 0) {
          englishStr = helper(chunk) + groups[groupIdx] + ' ' + englishStr;
        }
        integerPart = Math.floor(integerPart / 1000);
        groupIdx++;
      }
    }

    englishStr = englishStr.trim() + (integerPart === 1 ? ' Dollar' : ' Dollars');

    if (decimalPart > 0) {
      englishStr += ' and ' + helper(decimalPart).trim() + (decimalPart === 1 ? ' Cent' : ' Cents');
    }

    return englishStr + ' Only';
  };

  // 獲取大寫金額
  const getWordsAmount = (): string => {
    if (!amount) return '';
    // 格式化為兩位小數的字串，便於大寫轉換
    const formattedAmount = parseFloat(amount).toFixed(2);
    if (lang === 'trad') {
      return numToChineseTrad(formattedAmount);
    } else if (lang === 'simp') {
      return numToChineseSimp(formattedAmount);
    } else {
      return numToEnglish(formattedAmount);
    }
  };

  // 獲取受款人名稱
  const getPayeeName = (): string => {
    if (lang === 'eng') {
      return 'YF Life Insurance International LTD';
    } else {
      return '萬通保險國際有限公司';
    }
  };

  // 複製支票資訊
  const handleCopyCheque = () => {
    const text = `日期: ${chequeDate}
受款人: ${getPayeeName()}
金額大寫: ${getWordsAmount()}
金額數字: ${currency === 'HKD' ? 'HKD$' : 'USD$'} ${amount ? parseFloat(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}`;
    navigator.clipboard.writeText(text);
    toast.success('支票資訊已成功複製到剪貼簿！');
  };

  // 計算換算後的港元/美元
  const getConvertedAmount = (): string => {
    const amtVal = parseFloat(amount);
    const rateVal = parseFloat(rate);
    if (isNaN(amtVal) || isNaN(rateVal)) return '';
    if (currency === 'HKD') {
      const usdVal = amtVal / rateVal;
      return `約合 USD$ ${usdVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else {
      const hkdVal = amtVal * rateVal;
      return `約合 HKD$ ${hkdVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">✍️ 智享開支票精靈</h2>
          <p className="text-sm text-slate-500 mt-1">快速、精確地填寫萬通保險支票，避免因字體或格式錯誤導致退票。</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 控制面板 */}
        <Card className="lg:col-span-1 border-slate-200 shadow-sm">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100">
            <CardTitle className="text-base font-semibold text-slate-800">參數設定</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {/* 語言選擇 */}
            <div className="space-y-2">
              <Label className="text-slate-700 font-medium">1. 選擇支票語言</Label>
              <RadioGroup value={lang} onValueChange={(val: any) => setLang(val)} className="grid grid-cols-3 gap-2">
                <div>
                  <RadioGroupItem value="trad" id="l-trad" className="peer sr-only" />
                  <Label htmlFor="l-trad" className="flex items-center justify-center py-2 px-3 border border-slate-200 rounded-lg text-sm font-medium peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-50/50 peer-data-[state=checked]:text-blue-700 cursor-pointer transition-all">
                    繁體中文
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="simp" id="l-simp" className="peer sr-only" />
                  <Label htmlFor="l-simp" className="flex items-center justify-center py-2 px-3 border border-slate-200 rounded-lg text-sm font-medium peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-50/50 peer-data-[state=checked]:text-blue-700 cursor-pointer transition-all">
                    簡體中文
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="eng" id="l-eng" className="peer sr-only" />
                  <Label htmlFor="l-eng" className="flex items-center justify-center py-2 px-3 border border-slate-200 rounded-lg text-sm font-medium peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-50/50 peer-data-[state=checked]:text-blue-700 cursor-pointer transition-all">
                    English
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* 貨幣選擇 */}
            <div className="space-y-2">
              <Label className="text-slate-700 font-medium">2. 選擇支票貨幣</Label>
              <RadioGroup value={currency} onValueChange={(val: any) => setCurrency(val)} className="grid grid-cols-2 gap-2">
                <div>
                  <RadioGroupItem value="HKD" id="c-hkd" className="peer sr-only" />
                  <Label htmlFor="c-hkd" className="flex items-center justify-center py-2 px-3 border border-slate-200 rounded-lg text-sm font-medium peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-50/50 peer-data-[state=checked]:text-blue-700 cursor-pointer transition-all">
                    港元 HKD$
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="USD" id="c-usd" className="peer sr-only" />
                  <Label htmlFor="c-usd" className="flex items-center justify-center py-2 px-3 border border-slate-200 rounded-lg text-sm font-medium peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-50/50 peer-data-[state=checked]:text-blue-700 cursor-pointer transition-all">
                    美元 USD$
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* 輸入金額 */}
            <div className="space-y-2">
              <Label htmlFor="cheque-amount" className="text-slate-700 font-medium">3. 輸入支票金額</Label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-slate-400 font-medium text-sm">{currency === 'HKD' ? 'HKD$' : 'USD$'}</span>
                <Input
                  id="cheque-amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-14 text-lg font-semibold text-slate-800 border-slate-200 focus-visible:ring-blue-600"
                />
              </div>
            </div>

            {/* 匯率與保存 */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <Label htmlFor="cheque-rate" className="text-slate-700 font-medium flex items-center justify-between">
                <span>USD/HKD 參考匯率</span>
                {amount && <span className="text-xs text-blue-600 font-normal">{getConvertedAmount()}</span>}
              </Label>
              <div className="flex gap-2">
                <Input
                  id="cheque-rate"
                  type="number"
                  step="0.0001"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  className="text-sm border-slate-200 focus-visible:ring-blue-600"
                />
                <Button variant="outline" size="icon" onClick={handleSaveRate} title="保存此匯率" className="border-slate-200 hover:bg-slate-50">
                  <Save className="h-4 w-4 text-slate-500" />
                </Button>
              </div>
            </div>

            {/* 日期選擇 */}
            <div className="space-y-2">
              <Label htmlFor="cheque-date" className="text-slate-700 font-medium">4. 支票日期</Label>
              <Input
                id="cheque-date"
                type="date"
                value={chequeDate}
                onChange={(e) => setChequeDate(e.target.value)}
                className="border-slate-200 focus-visible:ring-blue-600"
              />
            </div>
          </CardContent>
        </Card>

        {/* 支票預覽 */}
        <Card className="lg:col-span-2 border-slate-200 shadow-sm flex flex-col justify-between">
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between py-4">
            <CardTitle className="text-base font-semibold text-slate-800">支票預覽 (Cheque Preview)</CardTitle>
            <Button size="sm" onClick={handleCopyCheque} className="bg-blue-700 hover:bg-blue-800 text-white flex items-center gap-1.5">
              <Copy className="h-3.5 w-3.5" /> 複製支票資訊
            </Button>
          </CardHeader>
          <CardContent className="p-6 flex-1 flex flex-col justify-center">
            {/* 支票擬真卡片 */}
            <div className="w-full max-w-2xl mx-auto border-2 border-slate-300 rounded-xl p-6 bg-amber-50/30 shadow-inner relative overflow-hidden" style={{ minHeight: '260px' }}>
              {/* 背景水印效果 */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
                <span className="text-6xl font-bold uppercase tracking-widest text-slate-800">YF LIFE INSURANCE</span>
              </div>

              {/* 頂部：銀行與日期 */}
              <div className="flex justify-between items-start gap-4">
                <div className="text-left">
                  <div className="text-sm font-bold tracking-wider text-slate-700">STRIVE TRUST BANK</div>
                  <div className="text-[10px] text-slate-400">Hong Kong Branch</div>
                </div>
                <div className="text-right flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-500">Date</span>
                  <div className="border-b-2 border-dashed border-slate-400 px-4 py-1 text-sm font-mono font-bold tracking-widest text-slate-800 min-w-[120px] text-center">
                    {chequeDate ? chequeDate.replace(/-/g, ' / ') : 'YYYY / MM / DD'}
                  </div>
                </div>
              </div>

              {/* 中間第一行：受款人 */}
              <div className="mt-6 flex items-center gap-3">
                <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Pay</span>
                <div className="flex-1 border-b-2 border-dashed border-slate-400 pb-1 text-base font-bold text-slate-800">
                  {getPayeeName()}
                </div>
                <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">or Bearer</span>
              </div>

              {/* 中間第二行：金額大寫與數字 */}
              <div className="mt-4 flex items-start gap-4">
                <div className="flex-1 flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Amount in Words</span>
                  <div className="flex-1 border-b-2 border-dashed border-slate-400 pb-1 text-sm font-bold text-slate-800 min-h-[28px] leading-relaxed">
                    {getWordsAmount() || <span className="text-slate-300 font-normal">請輸入金額 (Please enter amount)</span>}
                  </div>
                </div>
                <div className="w-[180px] border-2 border-slate-400 bg-white px-3 py-2 rounded flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500">{currency === 'HKD' ? 'HKD$' : 'USD$'}</span>
                  <span className="text-base font-mono font-bold text-slate-800">
                    {amount ? parseFloat(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
                  </span>
                </div>
              </div>

              {/* 底部：簽名與帳號 */}
              <div className="mt-8 flex justify-between items-end">
                <div className="text-left">
                  <div className="text-[10px] font-mono text-slate-400">
                    ⑈ 001234 ⑈ 012 ⑉ 345678901 ⑈ 23
                  </div>
                </div>
                <div className="text-right min-w-[180px]">
                  <div className="border-b-2 border-slate-400 h-[40px] w-full"></div>
                  <div className="text-[10px] font-semibold text-slate-500 mt-1">Authorized Signature</div>
                </div>
              </div>
            </div>

            {/* 溫馨提示 */}
            <div className="mt-6 bg-blue-50/50 border border-blue-100 rounded-lg p-4 text-xs text-blue-800 leading-relaxed max-w-2xl mx-auto">
              <strong className="font-semibold block mb-1">💡 萬通保險支票填寫守則：</strong>
              <ul className="list-disc pl-4 space-y-1">
                <li>支票抬頭中文必須為<strong>「萬通保險國際有限公司」</strong>，英文必須為<strong>「YF Life Insurance International LTD」</strong>。</li>
                <li>支票大寫金額尾部應加上「整」或「Only」字樣。</li>
                <li>支票不可有任何塗改，否則銀行將予以退票。</li>
                <li>若以美元支票繳付港元保單，請使用上方匯率換算功能核對金額。</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
