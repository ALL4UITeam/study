# 공통 레이아웃 조각 (개발자 인수인계용)

강사·퍼블이 **그대로 복사해 JSP/타임리프 등에 붙일 수 있는** 정적 HTML입니다.  
교육용 레포 안에서는 여전히 `layout.js`로 같은 내용을 주입할 수 있지만, **실제 프로젝트로 넘길 때는 이 파일들을 기준**으로 삼으면 됩니다.

## 파일

| 파일 | 설명 |
|------|------|
| `header.html` | 상단 헤더 + GNB (메뉴는 기본 **전부 비활성** 스타일) |
| `footer.html` | 하단 푸터 |
| `header-active-classes.txt` | 현재 메뉴만 강조할 때 쓰는 **클래스 치트시트** |

## 사용 방법

### 1) JSP

- 조각을 `WEB-INF/views/common/header.jsp`, `footer.jsp` 등으로 복사
- 각 페이지에서:

```jsp
<%@ include file="/WEB-INF/views/common/header.jspf" %>
<main>...</main>
<%@ include file="/WEB-INF/views/common/footer.jspf" %>
```

- 링크 URL은 `${pageContext.request.contextPath}/path` 형태로 변경
- **현재 메뉴 강조**: `header-active-classes.txt` 참고해 해당 `<a>`만 클래스 교체, 또는 JSTL `c:if`로 분기

### 2) HTML만 쓰는 경우

- `header.html` / `footer.html` 내용을 각 페이지에 붙여넣기
  (또는 빌드 도구·템플릿 엔진으로 조합)

### 3) 이 레포의 `layout.js`와의 관계

- 마크업·클래스는 **동일 계열**입니다.
- `layout.js`는 `data-nav`만으로 활성 메뉴를 자동 처리합니다.
- **인수인계 시** 개발자에게는 **`partials/*.html` + README**를 주고, “프로젝트에서는 include로 옮긴다”고 안내하면 됩니다.

## 필수 연동

- **Material Symbols**: 페이지 `<head>`에 아이콘 CSS 필요  
  `../assets/css/icons.css` (배치에 맞게 경로 수정)
- **Tailwind**: 기존과 동일하게 CDN 또는 빌드 산출물 사용

## 본문 레이아웃 팁

- `body`에 `flex min-h-screen flex-col` + 메인에 `flex-1` 을 쓰면 푸터가 화면 하단에 붙기 쉽습니다. (현재 교육용 HTML과 동일 패턴)
