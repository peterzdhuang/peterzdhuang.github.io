// The small sign near a place, and the card it opens.
const $ = (id) => document.getElementById(id)
const sign = $('sign'), card = $('card')
export const touch = matchMedia('(pointer: coarse)').matches

let near = null

export function setNear(place) {
  if (place === near) return
  near = place
  sign.hidden = !place
  if (!place) return
  sign.style.setProperty('--tone', place.color)
  sign.innerHTML = `<b>${place.title}</b><span>${touch ? 'Tap to open' : '<kbd>E</kbd> to open'}</span>`
}

// Puts the tip of the sign at this spot, but keeps the whole sign inside the window.
export function moveSign(x, y) {
  const w = sign.offsetWidth / 2 + 10
  const left = Math.max(w, Math.min(innerWidth - w, x))
  const top = Math.min(innerHeight - sign.offsetHeight - 24, y + 10)
  sign.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px) translateX(-50%)`
}

export const isOpen = () => card.open

export function open(place = near) {
  if (!place || card.open) return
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
hint.textContent = touch ? 'Tap a spot to walk there' : 'Walk with WASD, the arrow keys, or a click'
export const hideHint = () => hint.classList.add('gone')
