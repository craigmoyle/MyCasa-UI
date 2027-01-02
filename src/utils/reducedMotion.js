// For movement started from script; CSS animation is covered by the media query in _others.scss.
export const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
