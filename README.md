# YouTube Subtitle Extension

YouTube動画にカスタム字幕を表示し、音声読み上げを行うChrome拡張機能。

## 機能

- SRT形式の字幕ファイルをYouTube動画上に表示
- 字幕の自動音声読み上げ（Web Speech API）
- 言語切り替え（英語/日本語）
- YouTube動画ページ・Shortsに対応

## 使い方

1. Chromeで `chrome://extensions` を開き、「パッケージ化されていない拡張機能を読み込む」からこのフォルダを選択
2. YouTubeで動画を開く
3. 拡張機能のポップアップから言語を選択
4. 「翻訳」ボタンをクリック

## 技術スタック

- Chrome Extension Manifest V3
- Web Speech API（音声合成）
- SRT字幕パーサー
