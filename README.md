# 바람상점

## 소개

바람상점은 상품 목록, 검색, 장바구니를 연습하는 교육용 쇼핑몰입니다. 실제 결제는 없고 개인정보를 저장하지 않습니다.

## 파일 역할

| 파일 | 역할 |
|---|---|
| `.env.example` | 비밀값 설정 예시이며, 실제 키 값은 비워 둡니다. |
| `.gitignore` | Git에서 `node_modules/`와 `.env`를 제외합니다. |
| `README.md` | 프로젝트 소개와 실행 방법을 안내합니다. |
| `app.js` | 상품 화면, 검색, 장바구니 동작을 연결합니다. |
| `cart.js` | 장바구니 수량과 금액, 배송비를 계산합니다. |
| `index.html` | 쇼핑몰 화면의 HTML 구조입니다. |
| `package.json` | 프로젝트 정보와 `start`, `test` 명령을 담고 있습니다. |
| `products.json` | 상품 정보를 JSON 형식으로 담고 있습니다. |
| `search.js` | 상품 검색어 정리와 검색을 처리합니다. |
| `storage.js` | 전달받은 저장소를 사용해 장바구니를 저장하고 복원합니다. |
| `style.css` | 쇼핑몰 화면의 디자인을 정합니다. |
| `.github/copilot-instructions.md` | Copilot이 작업할 때 참고할 프로젝트 규칙입니다. |
| `.github/workflows/ci.yml` | 테스트를 실행하고 성공하면 GitHub Pages에 배포합니다. |
| `docs/비밀값_점검표.md` | 비밀값 점검 결과를 기록합니다. |
| `docs/장애보고서_v2.md` | v2 수량 입력 장애와 조치 내용을 기록합니다. |
| `images/curation-1.png` | 첫 번째 큐레이션 배경 이미지입니다. |
| `images/curation-2.png` | 두 번째 큐레이션 배경 이미지입니다. |
| `images/curation-3.png` | 세 번째 큐레이션 배경 이미지입니다. |
| `images/mug_photo.png` | 머그컵 상품 이미지입니다. |
| `images/note_photo.png` | 노트 상품 이미지입니다. |
| `images/pouch_photo.png` | 파우치 상품 이미지입니다. |
| `tests/cart.test.js` | 장바구니와 금액 계산을 확인하는 테스트입니다. |
| `tests/search.test.mjs` | 상품 검색을 확인하는 테스트입니다. |
| `tests/storage.test.mjs` | 장바구니 저장과 복원을 확인하는 테스트입니다. |

## 준비

- Windows
- VS Code
- Node.js 22 이상
- Git

## 실행

VS Code Copilot에게 다음과 같이 요청할 수 있습니다.

> 이 쇼핑몰을 내 컴퓨터에서 볼 수 있게 띄워 줘

또는 PowerShell 터미널에서 다음 명령을 실행하고, 터미널에 표시된 로컬 서버 주소를 여세요.

```powershell
npm start
```

`index.html`을 더블클릭해서 열지 마세요. 로컬 웹 서버를 통해 실행해야 합니다.

## 테스트

PowerShell에서 다음 명령으로 테스트를 실행합니다.

```powershell
npm test
```

PowerShell에서 `npm` 실행이 막히면 다음 명령을 사용하세요.

```powershell
npm.cmd test
```

현재 테스트는 23개입니다.

## 배포

배포 주소: [https://haha0503.github.io/shop/](https://haha0503.github.io/shop/)

현재 `.github/workflows/ci.yml`은 테스트가 성공하면 GitHub Pages에 배포합니다. 이 파일에는 Azure Static Web Apps 설정이 없습니다. 따라서 Azure 설정값은 다음과 같이 확인이 필요합니다.

| Azure 설정 | 값 |
|---|---|
| `app_location` | 확인 필요 (Azure 설정 파일 없음) |
| `output_location` | 확인 필요 (Azure 설정 파일 없음) |
| `skip_app_build` | 확인 필요 (Azure 설정 파일 없음) |

현재 GitHub Pages 배포 파일에서 배포 자료 경로는 `.`(저장소 맨 위 폴더)입니다.

## 장애 사례

[docs/장애보고서_v2.md](docs/장애보고서_v2.md)

## 한계

실제 결제, 회원 기능, 주문 접수 기능은 없습니다. 브라우저에서 보여 주는 합계는 화면 표시용입니다. 실제 서비스에서는 서버에서 금액을 다시 계산해야 합니다.
