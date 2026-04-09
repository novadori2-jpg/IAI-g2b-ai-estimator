const http = require('https');
const xml2js = require('xml2js');

const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";
const BASE_URL = "https://apis.data.go.kr/1230000/ad/BidPublicInfoService";
// In standard G2B, operations are usually getBidPblancListInfoThng, getBidPblancListInfoServc, etc.

async function testFetch(op) {
    const url = BASE_URL + '/' + op + '?serviceKey=' + API_KEY + '&numOfRows=10&pageNo=1&bidNtceNo=R26BK01442144';
    console.log('Testing URL:', url);
    
    return new Promise((resolve) => {
        http.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve({ status: res.statusCode, data }));
        }).on('error', err => {
            resolve({ status: 500, error: err.message });
        });
    });
}

async function run() {
    const ops = [
        '', // maybe base url is exact match
        'getBidPblancListInfoThng',
        'getBidPblancListInfoServc',
        'getBidPblancListInfoCnst',
        'getBidPblancListInfoThng02', // V2
        'getBidPblancListInfoServc02',
        'getBidPblancListInfoCnst02'
    ];
    
    for (let op of ops) {
        const res = await testFetch(op);
        console.log('--- OP:', op, 'Status:', res.status);
        console.log(res.data.substring(0, 300));
    }
}
run();
