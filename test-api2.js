const http = require('https');
const xml2js = require('xml2js');

const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";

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
    const bases = [
        "https://apis.data.go.kr/1230000/BidPublicInfoService05",
        "https://apis.data.go.kr/1230000/BidPublicInfoService04",
        "https://apis.data.go.kr/1230000/BidPublicInfoService06",
        "https://apis.data.go.kr/1230000/BidPublicInfoService03",
        "https://apis.data.go.kr/1230000/BidPublicInfoService02",
        "https://apis.data.go.kr/1230000/BidPublicInfoService"
    ];
    for (let b of bases) {
        let url = b + '/getBidPblancListInfoThng?serviceKey=' + API_KEY + '&numOfRows=1&pageNo=1&bidNtceNo=R26BK01442144';
        const res = await testFetch(url);
        console.log('--- Status:', res.status);
        if (res.status === 200 || res.status === 500) {
            console.log(res.data.substring(0, 300));
            // try with Thng02
            let url2 = b + '/getBidPblancListInfoThng02?serviceKey=' + API_KEY + '&numOfRows=1&pageNo=1&bidNtceNo=R26BK01442144';
            const res2 = await testFetch(url2);
            console.log('--- Thng02 Status:', res2.status);
            console.log(res2.data.substring(0, 300));
        }
    }
}
run();
