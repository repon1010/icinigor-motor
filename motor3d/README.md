# İçini Gör 3D motoru (motor3d)

"Parçalara ayrılan nesne" formatında 1080x1920 "X nasıl çalışır" videoları (three.js + headless Chrome).

- `SKILL.md`: format kuralları, adımlar, öğrenilenler (Claude becerisi `icinigor-3d-video`)
- `motor/`: konudan bağımsız motor (engine3d.js, scene3d.html, cap.js, audio3d.py)
- `konular/`: her videonun konu dosyası (konu_<x>.js + konu_<x>_ses.py)

Hızlı başlangıç:
```bash
mkdir is && cp motor/* konular/konu_matkap*.* is/ && cd is && npm i
python3 -m http.server 8765 &
node cap.js prev konu_matkap.js 0 3 9.5        # önizleme kareleri -> prev/
node cap.js full konu_matkap.js video.mp4       # tam render
python3 konu_matkap_ses.py                      # audio.wav
ffmpeg -i video.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy -af "volume=-1.5dB,alimiter=limit=0.8:level=false" -c:a aac -b:a 192k -shortest out.mp4
```
