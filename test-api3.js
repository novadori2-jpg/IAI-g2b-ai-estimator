const http = require('https');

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
    let url = 'https://apis.data.go.kr/1230000/BidPublicInfoService05/getBidPblancListInfoThng02?serviceKey=' + API_KEY + '&numOfRows=1&pageNo=1&bidNtceNo=R26BK01442144&inqryDiv=1&inqryBgnDt=202401010000&inqryEndDt=202412312359';
    let res = await testFetch(url);
    console.log('--- Status 05:', res.status);
    console.log(res.data);
    
    // Test without version
    url = 'https://apis.data.go.kr/1230000/BidPublicInfoService/getBidPblancListInfoThng?serviceKey=' + API_KEY + '&numOfRows=1&pageNo=1&inqryDiv=1&inqryBgnDt=202401010000&inqryEndDt=202412312359';
    res = await testFetch(url);
    console.log('--- Status Default:', res.status);
    console.log(res.data);
}
run();
