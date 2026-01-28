document.getElementById('translate').addEventListener('click', function () {

    //var apiDomain = "https://www.sample.com"
    var apiDomain = "http://localhost:8000/api/voicecaptioner/"

    // 選択された言語を取得
    var language = document.getElementById('language').value;

    console.log("fetching");
    // アクティブなタブのURLを取得
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        var youtubeUrl = tabs[0].url;

        // API URLの構築
        var apiUrl = apiDomain + "?language=" + language + "&url=" + youtubeUrl;
        var tabId = tabs[0].id;

        chrome.runtime.sendMessage({ type: 'fetchSrt', apiUrl: apiUrl, tabId: tabId });

    });
});
