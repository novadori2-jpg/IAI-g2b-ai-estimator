const http = require('https');
const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";

async function testFetch(url) {
    return new Promise((resolve) => {
        http.get(url, (res) => {
           resolve({ status: res.statusCode });
        }).on('error', err => resolve({ status: 500 }));
    });
}

async function run() {
    const urls = [
        'https://apis.data.go.kr/1230000/ad/BidPublicInfoService/getOpengResultListInfoServc?serviceKey=' + API_KEY,
        'https://apis.data.go.kr/1230000/ad/HrcspSsstndrdInfoService/getOpengResultListInfoServc?serviceKey=' + API_KEY,
        'https://apis.data.go.kr/1230000/ad/ScssBidrListInfoService/getOpengResultListInfoServc?serviceKey=' + API_KEY,
    ];
    for (let u of urls) {
        let r = await testFetch(u);
        console.log(u.split('/ad/')[1], r.status);
    }
}
run();
