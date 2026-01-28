chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {

    const TIMEOUT = 100000; // 例：100秒

    // タイムアウト用のPromiseを生成
    const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timed out')), TIMEOUT);
    });


    if (request.type === 'fetchSrt') {
        Promise.race([
            //fetch(request.apiUrl)
            fetch(chrome.runtime.getURL('../test/textapi.json'))
                .then(response => response.json()),
            timeoutPromise
        ])
            .then(data => {
                chrome.tabs.sendMessage(request.tabId, { srtContent: data.srtContent, language: data.language, url: data.url, });
            })
            .catch(error => {
                console.error('API request failed:', error);
            });

    }
});