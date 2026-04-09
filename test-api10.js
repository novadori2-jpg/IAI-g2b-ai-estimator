const http = require('https');
const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";

function formatDt(date) {
   const pad = n => n.toString().padStart(2, '0');
   return "" + date.getFullYear() + pad(date.getMonth()+1) + pad(date.getDate()) + pad(date.getHours()) + pad(date.getMinutes());
}

async function run() {
    let currentEnd = new Date();
    // Search up to 12 months back
    for (let i = 0; i < 12; i++) {
        let currentStart = new Date(currentEnd.getTime());
        currentStart.setDate(currentStart.getDate() - 29); 

        const startStr = formatDt(currentStart);
        const endStr = formatDt(currentEnd);
        
        let url = 'https://apis.data.go.kr/1230000/ad/BidPublicInfoService/getBidPblancListInfoServc?serviceKey=' + API_KEY + '&numOfRows=500&pageNo=1&inqryDiv=1&inqryBgnDt=' + startStr + '&inqryEndDt=' + endStr + '&bidNtceNo=R26BK01442144';
        
        console.log('Searching', startStr, '-', endStr);
        await new Promise((resolve) => {
            http.get(url, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    if (data.includes('R26BK01442144')) {
                        console.log('FOUND:', data.substring(0, 500));
                        process.exit(0);
                    }
                    resolve();
                });
            });
        });
        currentEnd.setDate(currentEnd.getDate() - 30);
    }
}
run();
