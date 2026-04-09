'use client';

import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function Home() {
  const [noticeNo, setNoticeNo] = useState('');
  const [manualPrice, setManualPrice] = useState('');
  const [manualMinBidRate, setManualMinBidRate] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!noticeNo) return;
    
    setLoading(true);
    setResult(null);
    setError('');

    try {
      const res = await fetch('/api/analyze?noticeNo=' + encodeURIComponent(noticeNo));
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || 'API 연동 중 오류가 발생했습니다.');
      
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReAnalyze = async () => {
    if (!manualPrice) {
        setError('배정예산(기초금액)을 입력한 후 재분석을 눌러주세요.');
        return;
    }
    setLoading(true);
    setError('');
    
    try {
      const res = await fetch('/api/analyze?noticeNo=' + encodeURIComponent(noticeNo) + '&baseAmount=' + encodeURIComponent(manualPrice));
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || '수기 금액 기준 API 연동 중 오류가 발생했습니다.');
      
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isMissingBasePrice = result?.basePrice === 100000000;
  const showManualInput = result?.isMock || isMissingBasePrice;
  const displayBasePrice = showManualInput && manualPrice ? Number(manualPrice) : (result?.basePrice || 0);
  const displayMinBidRate = showManualInput && manualMinBidRate ? Number(manualMinBidRate) : (result?.minBidRate || 87.745);
  const finalBidPrice = result ? Math.floor(displayBasePrice * (result.predictedRatio / 100) * (displayMinBidRate / 100)) : 0;

  return (
    <main style={{ minHeight: '100vh', padding: '4rem 2rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      
      <div style={{ maxWidth: '800px', width: '100%', textAlign: 'center', marginBottom: '3rem' }} className="animate-slide-up">
        <h1 style={{ fontSize: '2.4rem', fontWeight: 700, marginBottom: '1rem', background: 'linear-gradient(to right, #60a5fa, #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          국제분석연구원 나라장터 입찰가 AI 예측 프로그램
        </h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>동급 금액대의 코호트 데이터 기반 대수의 법칙 추천 시스템</p>
      </div>

      <form onSubmit={handleAnalyze} className="glass-panel animate-slide-up" style={{ width: '100%', maxWidth: '600px', animationDelay: '0.1s' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>공고 및 참조 번호 (예: R26BK01446179)</label>
          <input 
            type="text" 
            className="input-field"
            placeholder="공고번호를 입력하세요..."
            value={noticeNo}
            onChange={(e) => setNoticeNo(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? '데이터 스캔 중...' : '적정 입찰가 통계 분석 시작'}
        </button>
        {error && (
          <div style={{ marginTop: '1rem', color: '#ef4444', textAlign: 'center', fontSize: '0.9rem' }}>
            {error}
          </div>
        )}
      </form>

      {result && (
        <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '800px', marginTop: '3rem', animationDelay: '0.2s', borderTop: '4px solid var(--accent-color)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>동적 분석 결과</h2>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
                <span style={{ background: 'rgba(59, 130, 246, 0.2)', color: 'var(--accent-color)', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem' }}>
                  입력: {result.noticeNo}
                </span>
                <span style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#c084fc', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.85rem' }}>
                  파싱: {result.parsedNoticeNo}
                </span>
            </div>
          </div>

          {!result.isMock ? (
             <div style={{ padding: '0.75rem', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', marginBottom: '1rem', color: '#34d399', fontSize: '0.9rem' }}>
               ✓ 조달청 API에서 원본 접속이 확인되었습니다. (수요기관: {result.dminstNm})
               {!result.historySimulated && result.usedPastCount > 0 && (
                  <span style={{ display: 'block', marginTop: '0.3rem', color: '#60a5fa' }}>
                     ✓ 정밀 코호트 모드: 유사 금액대({result.usedPastCount}건 데이터)를 바탕으로 체급별 사정률을 추출했습니다.
                  </span>
               )}
             </div>
          ) : null}

          {showManualInput && (
             <div style={{ padding: '1.5rem', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.3)', borderRadius: '12px', marginBottom: '2rem', color: '#fcd34d', fontSize: '0.9rem' }}>
               <p style={{ marginBottom: '0.5rem', fontWeight: 700, fontSize: '1.05rem', color: '#fbbf24' }}>⚠ 코호트 분석을 위한 조건 입력(필수)</p>
               <p style={{ marginBottom: '1.2rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                 조달청 API에서 외부 출력이 제약된 특수 공고(수의/제한)로 분류되었습니다. <br/>
                 AI가 도출한 <b>유사 금액대 통계 사정률(현재 {result.usedPastCount || 0}건 매칭)</b>을 바탕으로, 정확한 투찰가를 계산하기 위해 아래에 <b>직접 확인하신 배정예산(기초금액) 및 하한율</b>을 입력해 주세요.<br/>
                 <span style={{ color: '#60a5fa' }}>금액 입력 후 [체급별 통계 재분석]을 클릭하면 해당 금액대(±30%) 공고들만을 타겟팅하여 정규분포 곡선이 완전히 새롭게 그려집니다.</span>
               </p>
               <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.5rem', alignItems: 'flex-end' }}>
                 <div style={{ flex: 2 }}>
                   <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontWeight: 600 }}>배정예산 (기초금액)</label>
                   <div style={{ display: 'flex', gap: '0.5rem' }}>
                       <input 
                         type="number"
                         className="input-field"
                         placeholder="원 단위 입력 (예: 40384000)"
                         value={manualPrice}
                         onChange={(e) => setManualPrice(e.target.value)}
                         style={{ width: '100%', border: '1px solid #f59e0b', background: 'rgba(15, 23, 42, 0.8)' }}
                       />
                       <button type="button" onClick={handleReAnalyze} className="btn-primary" style={{ padding: '0 1.2rem', whiteSpace: 'nowrap', fontSize: '0.85rem', background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                         {loading ? '탐색중...' : '체급별 통계 재분석'}
                       </button>
                   </div>
                 </div>
                 <div style={{ flex: 1 }}>
                   <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.4rem', fontWeight: 600 }}>낙찰 하한율 (%)</label>
                   <input 
                     type="number"
                     step="0.001"
                     className="input-field"
                     placeholder="예: 88"
                     value={manualMinBidRate}
                     onChange={(e) => setManualMinBidRate(e.target.value)}
                     style={{ width: '100%', border: '1px solid #f59e0b', background: 'rgba(15, 23, 42, 0.8)' }}
                   />
                 </div>
               </div>
             </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '1.5rem', borderRadius: '12px', border: showManualInput && manualPrice ? '1px solid #3b82f6' : 'none' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>배정예산 (기초금액)</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 600 }}>{displayBasePrice?.toLocaleString() || 0} 원</p>
            </div>
            <div style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '1.5rem', borderRadius: '12px' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>조준 타겟 (대수의 법칙 사정율)</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 600, color: result.historySimulated ? 'var(--text-secondary)' : '#34d399' }}>{result.predictedRatio}%</p>
            </div>
            <div style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '1.5rem', borderRadius: '12px', border: showManualInput && manualMinBidRate ? '1px solid #3b82f6' : 'none' }}>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>적용 낙찰 하한율</p>
              <p style={{ fontSize: '1.25rem', fontWeight: 600 }}>{displayMinBidRate}%</p>
            </div>
          </div>

          {result?.chartData && result.chartData.length > 0 && (
            <div style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '2rem', borderRadius: '12px', marginBottom: '2rem' }}>
              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#e2e8f0' }}>📊 동급 체급 공고({result.usedPastCount || 0}건) 기반 AI 분포 예측도</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem', lineHeight: '1.4' }}>
                  현재 배정예산을 기준으로 <b>±30% 이내의 유사 사이즈 공고들</b>의 과거 낙찰 데이터를 통계화한 것입니다.<br/>
                  중앙의 타겟선은 해당 금액대에서 입찰자들이 가장 많이 공격하는 수렴 타점을 나타냅니다.
                </p>
              </div>
              <div style={{ height: '300px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={result.chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorProb" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="ratio" 
                      stroke="#475569" 
                      tick={{ fill: '#94a3b8', fontSize: 12 }} 
                      tickFormatter={(val) => `${val}%`}
                      domain={['dataMin', 'dataMax']}
                      type="number"
                    />
                    <YAxis hide={true} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid #334155', borderRadius: '8px' }}
                      itemStyle={{ color: '#e2e8f0' }}
                      formatter={(value, name, props) => [`확률 밀도: ${(value*100).toFixed(2)}%`, '']}
                      labelFormatter={(label) => `시뮬레이션 사정율: ${label}%`}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="probability" 
                      stroke="#8b5cf6" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorProb)" 
                      animationDuration={1500}
                    />
                    <ReferenceLine 
                      x={result.predictedRatio} 
                      stroke="#34d399" 
                      strokeDasharray="3 3"
                      strokeWidth={2}
                      label={{ position: 'top', value: '타겟 예측점', fill: '#34d399', fontSize: 12, fontWeight: 600 }} 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {result?.sampleData && result.sampleData.length > 0 && (
            <div style={{ background: 'rgba(15, 23, 42, 0.5)', padding: '2rem', borderRadius: '12px', marginBottom: '2rem' }}>
              <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#e2e8f0' }}>📋 표본 낙찰 데이터 (최근 동급 체급 사례)</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  현재 AI 통계 분석 및 정규분포 작성에 실시간으로 스캔되어 적용된 실제 조달청 낙찰 이력의 일부입니다.
                </p>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(51, 65, 85, 0.5)', color: '#94a3b8' }}>
                      <th style={{ padding: '0.75rem', fontWeight: 500 }}>공고명</th>
                      <th style={{ padding: '0.75rem', fontWeight: 500 }}>수요기관</th>
                      <th style={{ padding: '0.75rem', fontWeight: 500 }}>낙찰금액</th>
                      <th style={{ padding: '0.75rem', fontWeight: 500 }}>최종 낙찰율</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.sampleData.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid rgba(51, 65, 85, 0.3)', color: '#e2e8f0', transition: 'background-color 0.2s' }} className="hover:bg-slate-800">
                        <td style={{ padding: '0.75rem', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.noticeName}</td>
                        <td style={{ padding: '0.75rem', maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.dminsttNm}</td>
                        <td style={{ padding: '0.75rem', color: '#60a5fa' }}>{Number(item.sucsfbidAmt).toLocaleString()} 원</td>
                        <td style={{ padding: '0.75rem', color: '#34d399', fontWeight: 600 }}>{item.sucsfbidRate}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(139, 92, 246, 0.2))', padding: '2rem', borderRadius: '12px', textAlign: 'center' }}>
            <p style={{ color: '#e2e8f0', marginBottom: '0.5rem' }}>🔥 AI 추천 최종 투찰가</p>
            <p style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--text-primary)', textShadow: '0 0 20px rgba(59, 130, 246, 0.5)' }}>
              {finalBidPrice.toLocaleString()} 원
            </p>
          </div>

        </div>
      )}
      
      <div style={{ position: 'fixed', top: '10%', left: '5%', width: '300px', height: '300px', background: 'rgba(59, 130, 246, 0.1)', filter: 'blur(100px)', borderRadius: '50%', zIndex: -1 }}></div>
      <div style={{ position: 'fixed', bottom: '10%', right: '5%', width: '350px', height: '350px', background: 'rgba(139, 92, 246, 0.1)', filter: 'blur(100px)', borderRadius: '50%', zIndex: -1 }}></div>
    </main>
  );
}


