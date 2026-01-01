📋 **대시보드 프로젝트 목록**

현재 등록된 프로젝트: **{{{projectCount}}}개**

{{#if projects}}
**프로젝트 상세 정보:**
```json
{{{projects}}}
```
{{else}}
**현재 등록된 프로젝트가 없습니다.**

새 프로젝트를 추가하려면 다음 도구를 사용하세요:
- 프로젝트 추가: `add_dashboard_project`
{{/if}}

**대시보드 접속:**
- URL: http://127.0.0.1:9998
- 웹 인터페이스에서 프로젝트별 작업 관리 가능

**유용한 명령어:**
- 프로젝트 추가: `add_dashboard_project`
- 대시보드 서버 상태: `status_dashboard`