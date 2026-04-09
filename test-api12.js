const http = require('https');
const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";

function formatDt(date) {
   const pad = n => n.toString().padStart(2, '0');
   return "" + date.getFullYear() + pad(date.getMonth()+1) + pad(date.getDate()) + pad(date.getHours()) + pad(date.getMinutes());
}

async function searchNotice() {
    let currentEnd = new Date();
    // 24°³¿ù (2³â) Å½»ö
    for(let m = 0; m < 24; m++){
        let currentStart = new Date(currentEnd.getTime());
        currentStart.setDate(currentStart.getDate() - 29);
        let dStr1 = formatDt(currentStart);
        let dStr2 = formatDt(currentEnd);
        
        let url = 'https://apis.data.go.kr/1230000/ad/BidPublicInfoService/getBidPblancListInfoServc?serviceKey=' + API_KEY + '&numOfRows=999&pageNo=1&inqryDiv=1&inqryBgnDt=' + dStr1 + '&inqryEndDt=' + dStr2 + '&bidNtceNo=R26BK01442144';
        
        await new Promise(resolve => {
            http.get(url, res => {
                let data = '';
                res.on('data', c => data += c);
                res.on('end', () => {
                   if (data.includes('R26BK01442144')) {
                      console.log('FOUND NOTICE IN:', dStr1, '-', dStr2);
                      process.exit(0);
                   }
                   resolve();
                });
            });
        });
        currentEnd.setDate(currentEnd.getDate() - 30);
    }
}
searchNotice();
