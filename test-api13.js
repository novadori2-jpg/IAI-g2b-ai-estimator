const http = require('https');
const API_KEY = "dc4dcd109cd8f3fe15c7b976d4822ceff403390d99801dce9bf43aae7665dcc1";
const url = 'https://apis.data.go.kr/1230000/as/ScsbidInfoService/getScsbidListSttusServc?serviceKey=' + API_KEY + '&numOfRows=1&pageNo=1&inqryDiv=1&inqryBgnDt=202603090000&inqryEndDt=202604092359';

http.get(url, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => console.log(data));
});
