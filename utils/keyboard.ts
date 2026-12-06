/** True when a key event comes from a text field, so editor shortcuts must not fire. */
export const isTypingTarget = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
};

/** True for focused controls that Space or Enter activates (buttons, links), so those keys must keep working. */
export const isActivatableTarget = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  if (!el || !el.tagName) return false;
  const role = el.getAttribute?.('role');
  return el.tagName === 'BUTTON' || el.tagName === 'A' || el.tagName === 'SUMMARY' || role === 'button' || role === 'tab';
};
