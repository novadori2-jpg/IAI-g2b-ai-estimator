const http = require('https');

const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";
const BASE_URL = "https://apis.data.go.kr/1230000/ad/BidPublicInfoService";

async function testFetch(url) {
    console.log('Testing URL:', url);
    return new Promise((resolve) => {
        http.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, data }));
        }).on('error', err => resolve({ status: 500, error: err.message }));
    });
}

async function run() {
    const ops = [
        '/getBidPblancListInfoCnstwk',
        '/getBidPblancListInfoServc',
        '/getBidPblancListInfoThng'
    ];
    for (const op of ops) {
        let url = BASE_URL + op + '?serviceKey=' + API_KEY + '&numOfRows=10&pageNo=1&inqryDiv=1&inqryBgnDt=202401010000&inqryEndDt=202412312359&bidNtceNo=R26BK01442144';
        let res = await testFetch(url);
        console.log('--- Status for', op, ':', res.status);
        if (res.status === 200 || res.status === 500) {
            console.log(res.data.substring(0, 300));
        } else {
            console.log(res.data);
        }
    }
}
run();
