/** Cards shine once per page load. Coming back to a page inside the app does not play it again. */
export function shineOnce() {
  const done = (e: AnimationEvent) => {
    if (e.animationName !== 'shine') return
    document.removeEventListener('animationend', done)
    // Leaves time for the cards that start a little later.
    setTimeout(() => (document.documentElement.dataset.shone = ''), 2000)
  }
  document.addEventListener('animationend', done)
}
