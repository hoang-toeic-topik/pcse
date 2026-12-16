# PCSE Exam Trainer (offline)
Luyện thi Google Cloud Professional Cloud Security Engineer — một file `index.html`, chạy offline (double-click) hoặc online qua GitHub Pages.
- Rubric domain × độ khó → làm câu ngay, xem đáp án + lời giải tiếng Việt + sơ đồ luồng, làm lại.
- Mock exam 50 câu/120 phút, practice, sổ câu sai, bookmark, dashboard; tiến độ lưu trong localStorage (Export/Import JSON).
- Build: `python3 build.py`. Lời giải: `data/vi/<id>.json`, kiểm tra: `python3 pipeline/validate_vi.py --all`.

Nguồn câu hỏi: [Pirate-960/Cloud-Study-PCSE](https://github.com/Pirate-960/Cloud-Study-PCSE), MIT License © 2026 Abdelrahman Zahran (xem `LICENSE-SOURCE`). Mục tiêu 80% chỉ là mục tiêu cá nhân, không phải ngưỡng đỗ chính thức.
