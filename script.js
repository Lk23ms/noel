let stage = 'pass'
const $ = s => document.querySelector(s)
scene($('.back'), 'back'); scene($('.snow'), 'snow')

function show(name) {
  stage = name
  for (const el of document.querySelectorAll('[data-stage]')) el.hidden = el.dataset.stage !== name
  if (name === 'card') type()
}

// password
let pin = ''
const n = config.password.length
$('.pass h1').textContent = config.passwordTitle
const dots = () => $('.pins').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join('')
function press(d) {
  if (stage !== 'pass' || pin.length >= n) return
  pin += d; dots()
  if (pin.length === n) setTimeout(() => { if (pin === config.password) show('tree'); else { pin = ''; dots() } }, 500)
}
const erase = () => { if (pin.length < n) { pin = pin.slice(0, -1); dots() } }
for (const d of '1234567890') {
  const b = document.createElement('button'); b.textContent = d
  if (d === '0') b.className = 'zero'
  b.onclick = () => press(d); $('.keys').append(b)
}
const x = document.createElement('button'); x.textContent = '❌'; x.ariaLabel = 'Xoá'; x.onclick = erase; $('.keys').append(x)
dots()

// tree and card
$('.hint').textContent = config.treeHint
$('.tree').ariaLabel = config.treeHint
$('.tree').onclick = () => show('card')
$('.card h2').textContent = config.cardTitle
$('.card button').textContent = config.button
$('.card button').onclick = () => show('heart')
function type() {
  let i = 0
  const id = setInterval(() => {
    $('.text').textContent = config.message.slice(0, ++i)
    if (i >= config.message.length) { clearInterval(id); $('.card button').style.visibility = 'visible' }
  }, config.typeMs)
}

addEventListener('keydown', e => {
  if (/^\d$/.test(e.key)) press(e.key)
  else if (e.key === 'Backspace' && stage === 'pass') erase()
})

// music
const audio = new Audio(config.music); audio.loop = true
const label = t => $('.music').textContent = '❤️ ' + t
$('.music').onclick = () => {
  if (audio.paused) audio.play().then(() => label('Pause Music'), () => label('Thiếu music.mp3'))
  else { audio.pause(); label('Play Music') }
}
