const http = require('https');
const xml2js = require('xml2js');
const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";
const BASE_URL = "https://apis.data.go.kr/1230000/ad/BidPublicInfoService";

function formatDt(date) {
   const pad = n => n.toString().padStart(2, '0');
   return "" + date.getFullYear() + pad(date.getMonth()+1) + pad(date.getDate()) + pad(date.getHours()) + pad(date.getMinutes());
}

async function testFetch(url) {
    return new Promise((resolve) => {
        http.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, data }));
        }).on('error', err => resolve({ status: 500, error: err.message }));
    });
}

async function run() {
    let currentEnd = new Date();
    // Search up to 6 months back
    for (let i = 0; i < 6; i++) {
        let currentStart = new Date(currentEnd.getTime());
        currentStart.setDate(currentStart.getDate() - 29); // 29 days

        const startStr = formatDt(currentStart);
        const endStr = formatDt(currentEnd);
        
        let url = BASE_URL + '/getBidPblancListInfoServc?serviceKey=' + API_KEY + '&numOfRows=10&pageNo=1&inqryDiv=1&inqryBgnDt=' + startStr + '&inqryEndDt=' + endStr + '&bidNtceNo=R26BK01442144';
        
        console.log('Searching range:', startStr, '~', endStr);
        let res = await testFetch(url);
        if (res.data.includes('<item>')) {
           console.log('FOUND IT!');
           console.log(res.data.substring(0, 500));
           break;
        } else if (res.data.includes('03')) {
           // No data
        } else {
           console.log('Unexpected response:', res.data.substring(0, 100));
        }
        
        // Move currentEnd back 30 days
        currentEnd.setDate(currentEnd.getDate() - 30);
    }
}
run();
