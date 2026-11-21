# PAPER

브랜딩, 디지털, 그래픽, 실험 작업을 모은 디자인 포트폴리오입니다. Next.js App Router를 정적 HTML로 내보내고, 작업 편집은 브라우저에서 처리합니다.

## 개발

Node.js 22.12 이상의 22.x 버전과 pnpm 10.34.9를 사용합니다.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

```sh
pnpm lint
pnpm typecheck
pnpm format:check
pnpm test
pnpm build
```

Next.js가 사이트를 빌드하고, Vite는 Vitest 테스트 환경에서 사용합니다. 빌드 결과는 `out/`에 생성됩니다.

## 작업 추가 및 공개

1. 사이트에서 **작업 추가**를 눌러 정보를 입력하고 이미지를 파일 또는 HTTPS 주소로 지정합니다. 추가한 작업은 해당 브라우저에 저장되며 카드 상세 화면에서 수정하거나 삭제할 수 있습니다.
2. 공개할 작업을 준비한 뒤 **공개 목록 JSON 받기**로 내려받습니다. 다운로드 파일에는 브라우저에 추가한 작업과 현재 배포에 포함된 공개 작업이 들어 있습니다. 공개 전에 목록을 검토하세요.
3. 내려받은 파일을 `app/lib/public-projects.json`에 반영해 GitHub에 올리면 기존 Vercel 연결을 통해 제작 사이트에 반영됩니다. 첫 작업을 공개하면 샘플 작업이 사라집니다. 공개 작업을 수정하거나 내릴 때는 저장소의 JSON을 수정합니다.
4. 저장소에서 이미지를 직접 관리할 때는 파일을 `public/projects/`에 두고 `cover` 값을 `/projects/파일명.webp` 형태로 지정합니다.

## 배포

GitHub의 `im-paper/paper` 저장소에 연결된 기존 Vercel 프로젝트를 사용합니다. `vercel.json`은 pnpm 설치와 Next.js 빌드를 지정합니다. Vercel은 Next.js의 정적 출력 경로를 자동으로 감지합니다. GitHub 운영 브랜치의 변경 사항으로 운영 배포를 실행합니다.
