# Vercel Payment Template

토스 결제 + Gemini API + 분석도구 템플릿

## Setup

```bash
# 1. Vercel 연결
vercel link

# 2. Shared Variables 링크 (대시보드에서)
# 3. 프로젝트별 환경 변수 추가
# 4. 환경 변수 내려받기
vercel env pull .env.development.local

# 5. 실행
npm run dev
```

## 환경 변수

### Shared Variables (Team에서 링크)

| 변수 | 설명 |
|------|------|
| `GEMINI_API_KEY` | Gemini API 키 |
| `TOSS_SECRET_KEY` | 토스 서버 시크릿 키 |
| `NEXT_PUBLIC_TOSS_CLIENT_KEY` | 토스 클라이언트 키 |
| `NEXT_PUBLIC_AMPLITUDE_API_KEY` | Amplitude API 키 |

### 프로젝트별 (직접 추가)

| 변수 | 설명 |
|------|------|
| `KV_REST_API_URL` | Upstash Redis URL |
| `KV_REST_API_TOKEN` | Upstash Redis Token |
| `NEXT_PUBLIC_FACEBOOK_PIXEL_ID` | Facebook Pixel ID (선택) |
| `NEXT_PUBLIC_GOOGLE_ADS_ID` | Google Ads ID (선택) |

## 테스트

- `/` - 결제 테스트 (100원), Gemini API 테스트
