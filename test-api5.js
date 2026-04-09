const http = require('https');
const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";
const BASE_URL = "https://apis.data.go.kr/1230000/ad/BidPublicInfoService";

async function run() {
    // try omitting dates when querying by bidNtceNo
    let url = BASE_URL + '/getBidPblancListInfoCnstwk?serviceKey=' + API_KEY + '&numOfRows=10&pageNo=1&bidNtceNo=R26BK01442144&inqryDiv=1';
    http.get(url, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => console.log(data));
    });
}
run();
