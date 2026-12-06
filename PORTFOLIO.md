# Portfolio / GitHub Pages

## 배포

1. 저장소의 Settings → Pages에서 Build and deployment의 Source를 **Deploy from a branch**로 지정합니다.
2. Branch는 **main**, 폴더는 **/docs**를 선택하고 Save 합니다.
3. 배포가 성공하면 https://tharu8813.github.io/tharu8813/ 에서 접속할 수 있습니다.

이 저장소는 사용자 이름과 같은 프로필 README 저장소이므로 별도 프로젝트 Pages 주소를 사용합니다. 기존 다른 Pages 프로젝트 경로는 변경하지 않습니다.

## 관리

- `docs/index.html`: 문서 구조, 프로필과 내비게이션
- `docs/assets/style.css`: 우주 배경, 레이아웃, 반응형 및 모션
- `docs/assets/catalog.js`: 공개 프로젝트 정보, 원본 아이콘 경로 및 대체 SVG 아이콘 심볼
- `docs/assets/app.js`: 해시 라우팅, 검색, 분류, View Transition
- `docs/.nojekyll`: Jekyll 없이 정적 파일 배포

프로젝트 목록은 2026-12-06에 확인한 공개 비포크 저장소의 스냅샷입니다. 신규 저장소는 catalog.js에 추가하고, 홈에 표시하려면 featured 값을 true로 설정합니다. 홈은 대표 6개를 기준으로 디자인되어 있습니다. 비공개 저장소는 넣지 않습니다. Playlist Canvas는 이전 프로젝트로 분리합니다.

프로젝트 원본 아이콘은 `docs/assets/project-icons/`에 로컬 복사하여 사용합니다. `catalog.js`의 `iconSource`에 원본 저장소, 파일 경로와 Git blob SHA를 기록합니다. 원본을 찾지 못했거나 이미지 로드가 실패한 프로젝트는 기존 대체 SVG를 표시합니다. ClassTime은 홈에서 Student 아이콘을 사용하고 상세에서 Student 및 Editor 아이콘을 모두 표시합니다. 프로젝트 그래픽은 포트폴리오용 디자인입니다. 실제 앱 화면은 별도로 명시합니다. ClassTime 스크린샷 및 GitHub 아바타는 원본 저장소와 GitHub의 공개 이미지를 참조합니다.

## 로컬 확인

```sh
python -m http.server 8000 --directory docs
```

http://localhost:8000 에서 홈, 전체 보기, 검색/분류, 상세, 뒤로가기, 모바일 화면 및 OS의 모션 감소 설정을 확인합니다. 별도 빌드나 의존성 설치가 필요하지 않습니다.
