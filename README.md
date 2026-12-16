# UX UI Hao

Starter template tối giản cho **Antigravity MCP App Plugin**, học theo kiến trúc zero-runtime của `qiaomu-ui-learn-agy`.

## Phát triển & Kiểm tra

```bash
npm install
npm run check
agy plugin validate . --strict
```

## Cài đặt cục bộ vào Antigravity

```bash
cp -r . ~/.gemini/config/plugins/ux-ui-hao
```
(Hoặc đẩy lên GitHub và cài bằng `agy plugin install <repo-url>` — không cần `npm install` nhờ đã commit sẵn `dist/`.)
