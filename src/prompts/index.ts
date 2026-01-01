/**
 * 단순화된 프롬프트 시스템
 * Simplified prompt system
 * 복잡한 템플릿 시스템 제거됨 - Trello 스타일 단순함을 위해
 * Complex template system removed - for Trello-style simplicity
 */

// 핵심 로더 도구들만 유지 (환경 변수 커스터마이징용)
// Keep only core loader tools (for environment variable customization)
export { loadPrompt, generatePrompt } from "./loader.js";

// 복잡한 프롬프트 생성기들 제거됨
// Complex prompt generators removed
// - getPlanTaskPrompt, getAnalyzeTaskPrompt, getReflectTaskPrompt 등
// - 모든 도구가 직접적이고 간단한 출력 생성으로 변경됨
