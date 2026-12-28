/** Copies text, with the older path for browsers that refuse the clipboard API. */
export async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);

      return true;
    }
  } catch {
    // Fall through to the selection-based copy.
  }

  const field = document.createElement("textarea");

  field.value = value;
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;top:0;inset-inline-start:-9999px";
  document.body.append(field);
  field.select();

  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
  }
}
