const http = require('https');
const xml2js = require('xml2js');
const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";

async function run() {
    let url = 'https://apis.data.go.kr/1230000/ad/BidPublicInfoService/getBidPblancListInfoServc?serviceKey=' + API_KEY + '&numOfRows=10&pageNo=1&inqryDiv=1&inqryBgnDt=202603090000&inqryEndDt=202604092359&bidNtceNo=R26BK01442144';
    http.get(url, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => console.log('Result length:', data.length, 'Contains R26?', data.includes('R26BK')));
    });
}
run();
