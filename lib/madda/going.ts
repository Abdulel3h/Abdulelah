const LONGEST = 12_000;

let timer = 0;

/** The reader chose another page: the mark says so until it arrives (app/turn.css). */
export function going() {
  document.documentElement.dataset.going = "";
  window.clearTimeout(timer);
  timer = window.setTimeout(arrived, LONGEST);
}

export function arrived() {
  window.clearTimeout(timer);
  delete document.documentElement.dataset.going;
}
