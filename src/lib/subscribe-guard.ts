/**
 * Keeps the newsletter e-mail fields out of the lead form's autofill (21.12.2026).
 *
 * Problem: some autofills fill every matching field on the page, not only the form in use,
 * and the keyboard's «next» arrow walks through all fields. The footer subscribe field comes
 * right after the lead form, so filling a lead threw the page down to the newsletter block.
 *
 * Fix: the subscribe field is prerendered closed (`readOnly`, autocomplete off, neutral
 * type / name / id) and opens only when the visitor goes to it: a tap or click on it, Tab,
 * or a refocus that follows an action in its own form (an error after submit). It closes
 * again when the visitor leaves it. Its value is kept and still submits (readonly is not
 * disabled).
 *
 * SUBSCRIBE_GUARD is an inline <head> script (src/routes/__root.tsx), so it works before
 * hydration. It changes DOM properties only; React never re-renders these two props.
 */
export const SUBSCRIBE_FIELD = "data-subscribe-field";

export const SUBSCRIBE_GUARD =
  "(function(d){" +
  `var S="[${SUBSCRIBE_FIELD}]",form=null,tab=false;` +
  "function hit(t){return t&&t.closest?t.closest(S):null}" +
  'function set(el,open){el.readOnly=!open;el.setAttribute("autocomplete",open?"email":"off")}' +
  "function down(e){var t=e.target,el=hit(t);form=t&&t.closest?t.closest('form'):null;" +
  "d.querySelectorAll(S).forEach(function(f){if(f!==el&&f!==d.activeElement)set(f,false)});" +
  "if(el)set(el,true)}" +
  'd.addEventListener("pointerdown",down,true);' +
  'd.addEventListener("touchstart",down,{capture:true,passive:true});' +
  // Screen readers may activate the field with a bare click: reopen it with the keyboard.
  'd.addEventListener("click",function(e){var el=hit(e.target);' +
  "if(el&&el.readOnly&&e.isTrusted){set(el,true);el.blur();el.focus()}},true);" +
  'd.addEventListener("keydown",function(e){var a=d.activeElement;form=a&&a.form||null;' +
  'if(e.key==="Tab"){tab=true;setTimeout(function(){tab=false},0)}},true);' +
  'd.addEventListener("focusin",function(e){var el=hit(e.target);' +
  "if(el&&(tab||el.form===form))set(el,true)});" +
  // Not on a window switch: the field stays the active element then.
  'd.addEventListener("focusout",function(e){var el=hit(e.target);' +
  "if(el)setTimeout(function(){if(d.activeElement!==el)set(el,false)},0)})" +
  "})(document);";
