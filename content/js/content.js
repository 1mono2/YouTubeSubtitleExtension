function parseSRT(srtContent) {
    var segments = srtContent.trim().split(/\n\s*\n/);
    var subtitles = segments.map(function (segment) {
        var lines = segment.split('\n');
        var timecodes = lines[1].split(' --> ');
        return {
            startTime: timecodeToSeconds(timecodes[0]),
            endTime: timecodeToSeconds(timecodes[1]),
            text: lines.slice(2).join('<br>')
        };
    });
    return subtitles;
}

function timecodeToSeconds(timecode) {
    var parts = timecode.split(':');
    var hours = parseInt(parts[0], 10);
    var minutes = parseInt(parts[1], 10);
    var seconds = parseFloat(parts[2].replace(',', '.'));
    return (hours * 60 * 60) + (minutes * 60) + seconds;
}

function displaySubtitle(subtitle, fontSize = '24px') {
    var player = document.querySelector('.html5-video-player');
    var subtitleDiv = player.querySelector('.my-subtitle');

    if (!subtitleDiv) {
        subtitleDiv = document.createElement('div');
        subtitleDiv.className = 'my-subtitle';
        subtitleDiv.style.position = 'absolute';
        subtitleDiv.style.bottom = '10%';
        subtitleDiv.style.left = '50%';
        subtitleDiv.style.transform = 'translateX(-50%)';
        subtitleDiv.style.color = 'white';
        subtitleDiv.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        subtitleDiv.style.borderRadius = '5px';
        subtitleDiv.style.textAlign = 'center';
        subtitleDiv.style.fontSize = fontSize;
        subtitleDiv.style.maxWidth = '90%'; // 必要に応じて最大幅を設定
        subtitleDiv.style.zIndex = '1000';
        player.appendChild(subtitleDiv);
    }

    subtitleDiv.style.fontSize = fontSize; // フォントサイズを動的に変更
    subtitleDiv.innerHTML = subtitle.text;
}

function clearSubtitle() {
    var player = document.querySelector('.html5-video-player');
    var subtitleDiv = player.querySelector('.my-subtitle');
    if (subtitleDiv) {
        console.log('remove subtitle');
        subtitleDiv.innerHTML = ''; // 字幕を空にする
    }
}

function handleSubtitleUpdate(video, subtitles, currentIndex) {
    var prevIndex = currentIndex.value;
    // 再生時間が現在の字幕の開始時間より前になった場合、インデックスを戻す
    while (currentIndex.value > 0 && video.currentTime < subtitles[currentIndex.value].startTime) {
        currentIndex.value--;
    }

    // 再生時間が現在の字幕の終了時間より後になった場合、インデックスを進める
    while (currentIndex.value < subtitles.length - 1 && video.currentTime > subtitles[currentIndex.value].endTime) {
        currentIndex.value++;
    }

    var currentSubtitle = subtitles[currentIndex.value];
    if (video.currentTime >= currentSubtitle.startTime && video.currentTime <= currentSubtitle.endTime) {
        if (currentIndex.value !== prevIndex) {
            displaySubtitle(currentSubtitle);
            speechVoice(currentSubtitle.text, language);
            console.log(currentIndex.value)
        }
    } else {
        clearSubtitle();
    }
}

var video = document.querySelector('video');
let boundHandleSubtitleUpdate = null;
let language = null;

chrome.runtime.onMessage.addListener(
    function (request, sender, sendResponse) {
        language = request.language;
        var srtContent = request.srtContent;
        var subtitles = parseSRT(srtContent);
        var currentIndex = { value: 0 };  // オブジェクトでラップして、参照渡しにする

        // 変数を引数として渡す
        boundHandleSubtitleUpdate = handleSubtitleUpdate.bind(null, video, subtitles, currentIndex);
        video.addEventListener('timeupdate', boundHandleSubtitleUpdate);
    }
);

function observeTransitPage() {
    var targetNodes = document.querySelectorAll('video'); // 複数のセレクタを使用

    // コールバック関数
    var callback = function (mutationsList, observer) {
        for (var mutation of mutationsList) {
            if (mutation.type === 'attributes' && mutation.attributeName === 'src') {
                var subtitleDiv = document.querySelector('.my-subtitle');
                if (subtitleDiv) {
                    if (boundHandleSubtitleUpdate) {
                        video.removeEventListener('timeupdate', boundHandleSubtitleUpdate);
                        clearSubtitle();
                    }
                }
            }
        }
    };

    // オプション
    var config = { attributes: true, attributeFilter: ['src'] };

    // 各要素に対してオブザーバを作成し、監視を開始
    targetNodes.forEach(function (targetNode) {
        var observer = new MutationObserver(callback);
        observer.observe(targetNode, config);
    });
}

observeTransitPage();

// DOMが完全にロードされた後に実行
window.addEventListener('load', function () {

    // ページに既にclass = 'ytp-right-controls'があるかどうか確認
    let controlBar = document.querySelector('.ytp-right-controls');

    // もしclass = 'ytp-right-controls'があれば
    if (controlBar) {

        // 新しいボタン要素を作成
        let newButton = document.createElement('button');
        newButton.innerHTML = "";
        newButton.id = "my-button";

        // ボタンにイベントを追加（この場合はクリックイベント）
        newButton.addEventListener("click", function () {
            console.log("clicked")
            speechVoice();
        });


        // 最初の子要素を取得
        let firstChild = controlBar.firstElementChild;

        // 最初の子要素の前に新しいボタンを挿入
        if (firstChild) {
            controlBar.insertBefore(newButton, firstChild);
        } else {
            // 何らかの理由で最初の子要素がない場合、appendChildを使用
            controlBar.appendChild(newButton);
        }
    }
});

function speechVoice(text, lang) {
    speechSynthesis.cancel();
    var speech = new SpeechSynthesisUtterance();
    speech.lang = lang;
    speech.text = text || "";
    speech.volume = 1;
    speech.rate = 1;
    speech.pitch = 1;
    speechSynthesis.speak(speech);
}