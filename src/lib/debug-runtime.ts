
/**
 * @fileOverview Runtime Forensics Utility
 * Detects renderer duplication and version mismatches.
 */

export function auditRendererRuntime() {
  if (typeof window === 'undefined') return;

  const forensics = {
    react: (window as any).React?.version || 'Unknown',
    next: (window as any).next?.version || 'Unknown',
    user_agent: navigator.userAgent,
    timestamp: new Date().toISOString(),
  };

  console.group('🔍 Synesthesia OS Runtime Audit');
  console.table(forensics);
  
  // Detect duplicate React instances via global object checks
  const reactInstances = (window as any).__REACT_DEVTOOLS_GLOBAL_HOOK__?.renderers;
  if (reactInstances) {
    console.info('Detected Renderers:', reactInstances);
  }

  console.groupEnd();
}
