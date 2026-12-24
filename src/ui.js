// The small sign near a place, and the card it opens.
const $ = (id) => document.getElementById(id)
const sign = $('sign'), card = $('card')
export const touch = matchMedia('(pointer: coarse)').matches

// The name on top, letter by letter.
const name = document.querySelector('h1')
name.setAttribute('aria-label', name.textContent)
name.innerHTML = [...name.textContent].map((letter) => `<span aria-hidden="true">${letter}</span>`).join('')

let near = null

export function setNear(place) {
  if (place === near) return
  near = place
  sign.hidden = !place
  if (!place) return
  sign.style.setProperty('--tone', place.color)
  sign.innerHTML = `<b>${place.title}</b><span>${touch ? 'Tap' : '<kbd>E</kbd>'} to ${place.verb ?? 'open'}</span>`
}

// What somebody says, in a bubble with its tip at this spot.
const bubble = $('say')
export function say(text) {
  if (text) bubble.textContent = text
  bubble.hidden = !text
}
export function moveSay(x, y) {
  const w = bubble.offsetWidth / 2 + 10
  bubble.style.transform = `translate(${Math.round(Math.max(w, Math.min(innerWidth - w, x)))}px, ${Math.round(Math.max(bubble.offsetHeight + 70, y))}px) translate(-50%, -100%)`
}

// Puts the tip of the sign at this spot, but keeps the whole sign inside the window. `over`: it hangs over somebody's head.
export function moveSign(x, y, over = false) {
  sign.classList.toggle('over', over)
  const w = sign.offsetWidth / 2 + 10
  const left = Math.max(w, Math.min(innerWidth - w, x))
  const top = over ? Math.max(70, y - sign.offsetHeight - 10) : Math.min(innerHeight - sign.offsetHeight - 24, y + 10)
  sign.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px) translateX(-50%)`
}

export const isOpen = () => card.open

export function open(place = near) {
  if (!place || card.open) return
  if (place.act) return place.act()
  card.style.setProperty('--tone', place.color)
  $('card-title').textContent = place.title
  $('card-body').innerHTML = [
    place.meta && `<p class="meta">${place.meta.split(' · ').map((part) => `<span>${part}</span>`).join(' · ')}</p>`,
    ...place.text.map((t) => `<p>${t}</p>`),
    place.facts && `<ul>${place.facts.map((f) => `<li>${f}</li>`).join('')}</ul>`,
    place.links && `<p class="links">${place.links.map(([label, url]) => `<a href="${url}">${label}</a>`).join('')}</p>`,
  ]
    .filter(Boolean)
    .join('')
  card.showModal()
}

sign.addEventListener('click', () => open())

const hint = $('hint')
hint.textContent = `${touch ? 'Tap a spot to walk there' : 'Walk with WASD, the arrow keys, or a click'}. Every door opens.`
export const hideHint = () => hint.classList.add('gone')
