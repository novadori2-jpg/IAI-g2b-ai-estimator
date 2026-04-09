import { NextResponse } from 'next/server';
import { parseStringPromise } from 'xml2js';

const API_KEY = process.env.NEXT_PUBLIC_G2B_PUBLIC_API_KEY;
const API_ENDPOINT = process.env.G2B_API_ENDPOINT;

function formatDt(date) {
   const pad = n => n.toString().padStart(2, '0');
   return "" + date.getFullYear() + pad(date.getMonth()+1) + pad(date.getDate()) + pad(date.getHours()) + pad(date.getMinutes());
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const noticeNoRaw = searchParams.get('noticeNo') || '';
  const paramBaseAmt = searchParams.get('baseAmount');

  let bidNtceNo = noticeNoRaw.trim();
  if (bidNtceNo.includes('-')) {
    const parts = bidNtceNo.split('-');
    bidNtceNo = parts[0].trim();
  }

  try {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 29); // 1개월 이내 준수
    const inqryBgnDt = formatDt(start);
    const inqryEndDt = formatDt(end);

    let basePrice = 100000000;
    let minBidRate = 87.745;
    let found = false;
    let targetNotice = null;

    if (bidNtceNo) {
        const baseOps = [
           '/getBidPblancListInfoCnstwk',
           '/getBidPblancListInfoServc',
           '/getBidPblancListInfoThng'
        ];
        
        const pageNums = Array.from({length: 10}, (_, i) => i + 1);

        for (const op of baseOps) {
            if (found) break;
            const fetchPromises = pageNums.map(async (pNo) => {
                let requestUrl = API_ENDPOINT + op + '?serviceKey=' + API_KEY + '&numOfRows=999&pageNo=' + pNo + '&inqryDiv=1&inqryBgnDt=' + inqryBgnDt + '&inqryEndDt=' + inqryEndDt;
                try {
                    const response = await fetch(requestUrl, { timeout: 10000 });
                    if (response.ok) {
                        const text = await response.text();
                        const result = await parseStringPromise(text, { explicitArray: false });
                        if (result?.response?.body?.items?.item) {
                            let items = result.response.body.items.item;
                            if (!Array.isArray(items)) items = [items];
                            const match = items.find(i => i.bidNtceNo === bidNtceNo);
                            if (match) return match;
                        }
                    }
                } catch (e) {}
                return null;
            });

            const results = await Promise.all(fetchPromises);
            targetNotice = results.find(r => r !== null);
            
            if (targetNotice) {
                if (targetNotice.bscAmt) basePrice = parseFloat(targetNotice.bscAmt);
                else if (targetNotice.presmptPrc) basePrice = parseFloat(targetNotice.presmptPrc);
                if (targetNotice.sucsfBidLwstRate) minBidRate = parseFloat(targetNotice.sucsfBidLwstRate);
                found = true;
                break;
            }
        }
    }

    if (paramBaseAmt) {
        basePrice = parseFloat(paramBaseAmt);
    }

    let dminstNm = targetNotice?.dminstNm || "조달청(기타수요기관)";
    let predictedRatio = 100.02; 
    let historySimulated = true;
    let usedPastCount = 0;
    let chartData = [];
    let sampleData = [];

    const targetCohortAmt = parseFloat(basePrice);
    const minCohortAmt = targetCohortAmt * 0.7; // -30%
    const maxCohortAmt = targetCohortAmt * 1.3; // +30%

    let matchedItems = [];
    
    for (let pNo = 1; pNo <= 5; pNo++) {
         let scsbidUrl = 'https://apis.data.go.kr/1230000/as/ScsbidInfoService/getScsbidListSttusServc?serviceKey=' + API_KEY + '&numOfRows=200&pageNo=' + pNo + '&inqryDiv=1&inqryBgnDt=' + inqryBgnDt + '&inqryEndDt=' + inqryEndDt;
         try {
             const scsbidRes = await fetch(scsbidUrl, { timeout: 7000 });
             if (scsbidRes.ok) {
                 const text = await scsbidRes.text();
                 const result = await parseStringPromise(text, { explicitArray: false });
                 if (result?.response?.body?.items?.item) {
                     let items = result.response.body.items.item;
                     if (!Array.isArray(items)) items = [items];
                     
                     let localFiltered = items.filter(i => {
                         if (!i.sucsfbidAmt) return false;
                         let amt = parseFloat(i.sucsfbidAmt);
                         return amt >= (minCohortAmt * 0.8) && amt <= (maxCohortAmt * 1.5);
                     });
                     matchedItems.push(...localFiltered);
                 }
             }
         } catch (e) {}
    }

    if (found && dminstNm !== "조달청(기타수요기관)") {
        let orgFiltered = matchedItems.filter(i => i.dminsttNm && i.dminsttNm.includes(dminstNm.split(' ')[0]));
        if (orgFiltered.length >= 5) {
            matchedItems = orgFiltered; 
        }
    }

    let values = [];
    matchedItems.forEach(i => {
        if (i.sucsfbidRate && parseFloat(i.sucsfbidRate) > 70) {
            let rate = parseFloat(i.sucsfbidRate);
            let normalizedRatio = (rate / minBidRate) * 100;
            if (normalizedRatio > 97 && normalizedRatio < 103) {
                values.push(normalizedRatio);
            }
        }
    });

    // 샘플 데이터 추출 (최대 5건)
    if (matchedItems.length > 0) {
        sampleData = matchedItems.slice(0, 5).map(i => ({
            noticeName: i.bidNtceNm || '공명 정보 없음',
            dminsttNm: i.dminsttNm || '수요기관 정보 없음',
            sucsfbidAmt: i.sucsfbidAmt || 0,
            sucsfbidRate: i.sucsfbidRate || 0
        }));
    }

    if (values.length > 0) {
        predictedRatio = values.reduce((a,b)=>a+b, 0) / values.length;
        
        let variance = values.reduce((acc, val) => acc + Math.pow(val - predictedRatio, 2), 0) / values.length;
        let sigma = Math.sqrt(variance);
        if (sigma < 0.1) sigma = 0.5; 
        
        for (let x = 97.5; x <= 102.5; x += 0.1) {
            let px = Math.exp(-0.5 * Math.pow((x - predictedRatio)/sigma, 2)) / (sigma * Math.sqrt(2 * Math.PI));
            chartData.push({
                ratio: parseFloat(x.toFixed(1)),
                probability: parseFloat(px.toFixed(4))
            });
        }

        predictedRatio = Math.round(predictedRatio * 10000) / 10000;
        historySimulated = false;
        usedPastCount = values.length;
    } else {
        let sigma = 0.6;
        for (let x = 97.5; x <= 102.5; x += 0.1) {
            let px = Math.exp(-0.5 * Math.pow((x - 100.02)/sigma, 2)) / (sigma * Math.sqrt(2 * Math.PI));
            chartData.push({
                ratio: parseFloat(x.toFixed(1)),
                probability: parseFloat(px.toFixed(4))
            });
        }
    }

    const bidPrice = Math.floor(basePrice * (predictedRatio / 100) * (minBidRate / 100));

    return NextResponse.json({
      noticeNo: noticeNoRaw,
      parsedNoticeNo: bidNtceNo,
      dminstNm,
      basePrice,
      predictedRatio,
      minBidRate,
      bidPrice,
      isMock: bidNtceNo && !found,
      historySimulated,
      usedPastCount,
      chartData,
      sampleData
    });

  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 });
  }
}
