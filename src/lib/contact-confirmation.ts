// Keep the native dialog and its close control mounted when swapping views.
export function setConfirmation(dialog: HTMLDialogElement, visible: boolean) {
  const entry = dialog.querySelector<HTMLElement>('#contact-entry')!;
  const success = dialog.querySelector<HTMLElement>('#contact-success')!;
  const title = success.querySelector<HTMLElement>('#success-title')!;
  entry.hidden = visible;
  success.hidden = !visible;
  dialog.setAttribute('aria-labelledby', visible ? 'success-title' : 'contact-title');
  dialog.setAttribute('aria-describedby', visible ? 'success-description' : 'contact-intro');
  if (visible) {
    success.scrollTop = 0;
    title.focus({ preventScroll: true });
  }
}
